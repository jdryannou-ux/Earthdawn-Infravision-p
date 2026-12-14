import {
  MODULE_ID,
  HEAT_FLAG,
  HEAT_LEVEL_FLAG,
  DEFAULT_HEAT_LEVEL,
  MIN_HEAT_LEVEL,
  MAX_HEAT_LEVEL
} from "../core/constants.js";
import { logError } from "../core/log.js";
import { areAmbientLightHeatSourcesEnabled } from "./thermal-settings.js";

const invalidLevelWarnings = new WeakSet();

/**
 * Accepte un AmbientLight de scène (placeable) ou son AmbientLightDocument.
 * Le moteur du canvas transmet les placeables ; leurs flags sont portés par
 * la propriété document. Les appels document-directs restent compatibles.
 */
function getAmbientLightDocument(light) {
  try {
    const doc = light?.document ?? light;
    return doc?.documentName === "AmbientLight" ? doc : null;
  } catch {
    return null;
  }
}

/**
 * Indique si une AmbientLight émet de la chaleur.
 *
 * Le flag doit être strictement true. Une clé absente, false, une chaîne
 * "true" ou toute autre valeur n'active jamais l'émission thermique.
 * Accepte le placeable AmbientLight ou son document.
 * L'interrupteur global AmbientLight (EX-GS) est consulté avant le flag ;
 * le niveau (getAmbientHeatLevel) reste lisible quel que soit l'interrupteur.
 */
export function isAmbientHeatSource(light) {
  const doc = getAmbientLightDocument(light);
  try {
    if (!doc || !areAmbientLightHeatSourcesEnabled()) return false;
    return doc?.flags?.[MODULE_ID]?.[HEAT_FLAG] === true;
  } catch {
    return false;
  }
}

/**
 * Retourne le niveau thermique d'une AmbientLight.
 *
 * Clé absente : DEFAULT_HEAT_LEVEL (3).
 * Entier compris entre 0 et 6 : valeur stockée.
 * Toute valeur présente invalide, y compris null : défaut 3 + avertissement
 * journalisé une seule fois par document.
 *
 * Accepte le placeable AmbientLight ou son document. Cette fonction est
 * volontairement indépendante du rendu et n'est pas enregistrée comme
 * feature Foundry à ce stade.
 */
export function getAmbientHeatLevel(light) {
  const doc = getAmbientLightDocument(light);
  let flags;
  try {
    flags = doc?.flags?.[MODULE_ID];
  } catch {
    flags = undefined;
  }

  if (!flags || !Object.hasOwn(flags, HEAT_LEVEL_FLAG)) {
    return DEFAULT_HEAT_LEVEL;
  }

  const storedLevel = flags[HEAT_LEVEL_FLAG];
  if (
    Number.isInteger(storedLevel) &&
    storedLevel >= MIN_HEAT_LEVEL &&
    storedLevel <= MAX_HEAT_LEVEL
  ) {
    return storedLevel;
  }

  if (doc && (typeof doc === "object" || typeof doc === "function")) {
    if (!invalidLevelWarnings.has(doc)) {
      invalidLevelWarnings.add(doc);
      logError(
        `Earthdawn Infravision | niveau thermique AmbientLight invalide pour ${doc.name ?? doc.id ?? "document inconnu"} : ${String(storedLevel)} ; repli sur le niveau ${DEFAULT_HEAT_LEVEL}`
      );
    }
  } else {
    logError(
      `Earthdawn Infravision | niveau thermique AmbientLight invalide : ${String(storedLevel)} ; repli sur le niveau ${DEFAULT_HEAT_LEVEL}`
    );
  }

  return DEFAULT_HEAT_LEVEL;
}
