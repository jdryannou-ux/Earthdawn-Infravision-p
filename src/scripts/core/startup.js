import { MODULE_ID, MIN_FOUNDRY_GENERATION, VERIFIED_FOUNDRY } from "./constants.js";
import { checkVersion } from "../compat/foundry-api.js";
import { runDiagnostic } from "./diagnostic.js";

function warnSafely(message, error = undefined) {
  try {
    if (error === undefined) console.warn(message);
    else console.warn(message, error);
  } catch {
    // Une console indisponible ne doit jamais interrompre le démarrage de Foundry.
  }
}

function getVersionWarning(status, version) {
  const keys = {
    newer: "EDINFRA.Version.Newer",
    older: "EDINFRA.Version.Older",
    unknown: "EDINFRA.Version.Unknown"
  };
  const key = keys[status];
  const data = {
    version: version ?? "inconnue",
    verified: `${VERIFIED_FOUNDRY.generation}.${VERIFIED_FOUNDRY.build}`,
    minimum: String(MIN_FOUNDRY_GENERATION)
  };

  try {
    const i18n = globalThis.game?.i18n;
    if (typeof i18n?.format === "function") return i18n.format(key, data);
  } catch {
    // Repli sur la clé brute ; la pose du diagnostic reste indépendante.
  }
  return key;
}

/** Orchestre l'avertissement de compatibilité et l'exposition temporaire du diagnostic. */
export function startCore() {
  // Partie 1 : avertissement de compatibilité. Son échec ne bloque pas la partie 2.
  try {
    const { status, version } = checkVersion();
    if (status !== "ok") {
      const message = getVersionWarning(status, version);
      warnSafely(message);

      if (status === "newer" && globalThis.game?.user?.isGM) {
        try {
          const notify = globalThis.ui?.notifications?.warn;
          if (typeof notify === "function") notify.call(globalThis.ui.notifications, message);
        } catch {
          // Une notification absente ou défaillante ne bloque pas le noyau.
        }
      }
    }
  } catch (error) {
    warnSafely(`${MODULE_ID} | impossible de vérifier la compatibilité`, error);
  }

  // Partie 2 : propriété temporaire en mémoire, non persistante et non publique.
  try {
    const module = globalThis.game?.modules?.get?.(MODULE_ID);
    if (!module) {
      warnSafely(`${MODULE_ID} | objet Module introuvable ; diagnostic non exposé`);
      return;
    }
    module.diagnostic = runDiagnostic;
  } catch (error) {
    warnSafely(`${MODULE_ID} | impossible d'exposer le diagnostic`, error);
  }
}
