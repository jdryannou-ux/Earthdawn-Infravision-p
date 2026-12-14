import { MIN_FOUNDRY_GENERATION, VERIFIED_FOUNDRY } from "../core/constants.js";

/** Lit game.version sans laisser une API Foundry indisponible interrompre le module. */
export function getFoundryVersion() {
  try {
    const version = globalThis.game?.version;
    return typeof version === "string" && version.length > 0 ? version : null;
  } catch {
    return null;
  }
}

/** Compare strictement la génération et la build de Foundry à la compatibilité annoncée. */
export function checkVersion() {
  const version = getFoundryVersion();
  if (version === null) return { status: "unknown", version: null };

  // Aucun drapeau : le format doit couvrir la chaîne entière, sans segment ni suffixe.
  const match = /^[0-9]+\.[0-9]+$/.exec(version);
  if (!match) return { status: "unknown", version };

  const [generationText, buildText] = version.split(".");
  const generation = Number(generationText);
  const build = Number(buildText);
  if (!Number.isSafeInteger(generation) || !Number.isSafeInteger(build)) {
    return { status: "unknown", version };
  }

  if (generation < MIN_FOUNDRY_GENERATION) return { status: "older", version };
  if (
    generation > VERIFIED_FOUNDRY.generation ||
    (generation === VERIFIED_FOUNDRY.generation && build > VERIFIED_FOUNDRY.build)
  ) {
    return { status: "newer", version };
  }

  return { status: "ok", version };
}

/** Liste les modes de détection enregistrés, sans modifier le registre Foundry. */
export function listDetectionModes() {
  try {
    const modes = globalThis.CONFIG?.Canvas?.detectionModes;
    if (!modes || (typeof modes !== "object" && typeof modes !== "function")) return null;
    return Object.keys(modes).sort();
  } catch {
    return null;
  }
}

/** Retourne la classe TokenConfig V14 sans exposer l'accès global ailleurs. */
export function getTokenConfigClass() {
  try {
    const TokenConfig = globalThis.foundry?.applications?.sheets?.TokenConfig;
    return typeof TokenConfig === "function" ? TokenConfig : null;
  } catch {
    return null;
  }
}

/** Retourne la classe AmbientLightConfig V14 sans exposer l'accès global ailleurs. */
export function getAmbientLightConfigClass() {
  try {
    const AmbientLightConfig = globalThis.foundry?.applications?.sheets?.AmbientLightConfig;
    return typeof AmbientLightConfig === "function" ? AmbientLightConfig : null;
  } catch {
    return null;
  }
}

/** Retourne la classe DetectionMode sans laisser une API indisponible interrompre init. */
export function getDetectionModeBase() {
  try {
    const Base = globalThis.foundry?.canvas?.perception?.DetectionMode;
    return typeof Base === "function" ? Base : null;
  } catch {
    return null;
  }
}

/** Retourne un fabricant de filtre GlowOverlayFilter, ou null si l'API est absente. */
export function getGlowFilterFactory() {
  try {
    const glowOverlayFilter = globalThis.foundry?.canvas?.rendering?.filters?.GlowOverlayFilter;
    if (typeof glowOverlayFilter?.create !== "function") return null;
    return (color) => glowOverlayFilter.create({ glowColor: color });
  } catch {
    return null;
  }
}

/** Retourne le registre natif des modes, sans le modifier. */
export function getDetectionModeRegistry() {
  try {
    const registry = globalThis.CONFIG?.Canvas?.detectionModes;
    return registry !== null && typeof registry === "object" ? registry : null;
  } catch {
    return null;
  }
}

/** Retourne Hooks à l'exécution, sans accès global au chargement du module. */
export function getHooksRuntime() {
  try {
    const hooks = globalThis.Hooks;
    return hooks && typeof hooks.on === "function" ? hooks : null;
  } catch {
    return null;
  }
}

/** Enregistre un mode sans jamais écraser une clé existante. */
export function registerDetectionMode(id, instance) {
  try {
    const registry = getDetectionModeRegistry();
    if (!registry) return { status: "unavailable" };
    if (id in registry) return { status: "exists", existing: registry[id] };
    registry[id] = instance;
    return { status: "registered" };
  } catch (error) {
    return { status: "failed", error };
  }
}
/** Retourne le runtime Canvas sans exposer l'accès global hors de cette couche. */
export function getCanvasRuntime() {
  try {
    // Foundry expose l'instance Canvas comme propriété globale ; l'accès reste isolé ici.
    return Reflect.get(globalThis, "canvas") ?? null;
  } catch {
    return null;
  }
}

/** Retourne PIXI (Container et Graphics) à l'exécution, ou null s'il est indisponible. */
export function getPixiRuntime() {
  try {
    const pixi = Reflect.get(globalThis, "PIXI");
    return typeof pixi?.Container === "function" && typeof pixi?.Graphics === "function" ? pixi : null;
  } catch {
    return null;
  }
}
