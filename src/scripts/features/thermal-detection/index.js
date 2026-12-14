import { MODULE_ID, MODE_ID } from "../../core/constants.js";
import { logError, logInfo } from "../../core/log.js";
import { createThermalMode } from "./thermal-mode.js";
// Indispensable : sans ce sélecteur, toutes les sources reprennent le filtre orange V1.
import { createHeatFilterSelector } from "../thermal-gradient/selector.js";
import {
  getDetectionModeBase,
  getGlowFilterFactory,
  getDetectionModeRegistry,
  registerDetectionMode
} from "../../compat/foundry-api.js";

let registeredThermalMode = null;

function result(status, detail, error = undefined) {
  return error === undefined
    ? { status, detail }
    : { status, detail, error };
}

/**
 * Retourne uniquement l'instance enregistrée par cette instance du module.
 * Le marqueur de classe seul ne suffit pas à prouver la propriété du mode.
 */
export function getRegisteredThermalMode() {
  try {
    const registry = getDetectionModeRegistry();
    return registeredThermalMode && registry?.[MODE_ID] === registeredThermalMode
      ? registeredThermalMode
      : null;
  } catch {
    return null;
  }
}

export const thermalDetection = {
  id: "thermal-detection",

  init() {
    const base = getDetectionModeBase();
    const makeFilter = getGlowFilterFactory();
    const registry = getDetectionModeRegistry();
    let sight;
    let sightError;

    if (base) {
      try {
        sight = base.DETECTION_TYPES?.SIGHT;
      } catch (error) {
        sightError = error;
      }
    }
    const sightValid = !sightError && Number.isFinite(sight);
    const detail = {
      base: Boolean(base),
      filter: Boolean(makeFilter),
      registry: Boolean(registry),
      sight: sightValid
    };

    logInfo(
      `${MODULE_ID} | disponibilité edInfravision : classe de base ${detail.base ? "présente" : "absente"}, filtre ${detail.filter ? "présent" : "absent"}, registre ${detail.registry ? "présent" : "absent"}, DETECTION_TYPES.SIGHT ${detail.sight ? "valide" : "invalide"}`
    );

    if (sightError) {
      logError(`${MODULE_ID} | edInfravision : lecture de DETECTION_TYPES.SIGHT impossible`, sightError);
      return result("error", detail, sightError);
    }
    if (!base || !makeFilter || !registry || !sightValid) {
      const missing = [
        !base && "classe DetectionMode",
        !makeFilter && "GlowOverlayFilter.create",
        !registry && "CONFIG.Canvas.detectionModes",
        !sightValid && "DETECTION_TYPES.SIGHT"
      ].filter(Boolean).join(", ");
      logError(`${MODULE_ID} | edInfravision indisponible : ${missing}`);
      return result("unavailable", detail);
    }

    if (registeredThermalMode && registry[MODE_ID] === registeredThermalMode) {
      return result("already-registered", detail);
    }

    // Le sélecteur associe le filtre à la cible testée et à son heatLevel.
    // Ne pas remplacer cet appel par createThermalMode(base, makeFilter) :
    // cela désactiverait le gradient sans empêcher la détection thermique.
    const ThermalMode = createThermalMode(base, makeFilter, createHeatFilterSelector(makeFilter));
    const instance = new ThermalMode({
      id: MODE_ID,
      label: "EDINFRA.Mode.Label",
      type: sight,
      walls: true
    });
    const registration = registerDetectionMode(MODE_ID, instance);

    if (registration.status === "registered") {
      registeredThermalMode = instance;
      logInfo(`${MODULE_ID} | mode edInfravision enregistré`);
      return result("registered", detail);
    }
    if (registration.status === "exists") {
      // La classe peut être recréée lors d'une réinitialisation ou d'un second chargement.
      // Le marqueur statique est la convention M3 pour reconnaître notre mode existant.
      // On ne remplace jamais l'instance présente : on la laisse en place.
      if (registration.existing?.constructor?.EDINFRA_THERMAL === true) {
        return result("already-registered", detail);
      }
      logError(`${MODULE_ID} | conflit : edInfravision existe déjà ; aucun écrasement effectué`);
      return result("conflict", detail);
    }
    if (registration.status === "unavailable") {
      logError(`${MODULE_ID} | edInfravision indisponible : registre de détection absent`);
      return result("unavailable", detail);
    }

    logError(`${MODULE_ID} | erreur pendant l'enregistrement de edInfravision`, registration.error);
    return result("error", detail, registration.error);
  }
};
