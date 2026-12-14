import { MODULE_ID } from "../core/constants.js";

/**
 * Réglages globaux EX-GS : activation des sources thermiques par famille.
 *
 * Deux interrupteurs indépendants, portée monde, activés par défaut
 * (D-V2-14). Ils s'ajoutent aux flags individuels sans jamais les modifier :
 * les lecteurs consultent l'interrupteur avant le flag.
 */
export const TOKEN_HEAT_SOURCES_SETTING = "tokenHeatSources";
export const AMBIENT_LIGHT_HEAT_SOURCES_SETTING = "ambientLightHeatSources";

const SETTINGS = Object.freeze([
  [TOKEN_HEAT_SOURCES_SETTING, "Tokens"],
  [AMBIENT_LIGHT_HEAT_SOURCES_SETTING, "AmbientLights"]
]);

// requiresReload: a value only changes after a reload, so each setting is read
// once and kept. Only successful reads are kept; a failed read falls back to the
// default and is retried on the next call.
const cache = new Map();

function getSettingsRuntime() {
  try {
    return globalThis.game?.settings ?? null;
  } catch {
    return null;
  }
}

function isEnabled(key) {
  if (cache.has(key)) return cache.get(key);
  try {
    const value = getSettingsRuntime()?.get?.(MODULE_ID, key);
    if (typeof value === "boolean") {
      cache.set(key, value);
      return value;
    }
  } catch {
    // Unreadable setting: documented default (enabled), never an exception in detection.
  }
  return true;
}

/** Interrupteur global des sources thermiques Token (défaut : activé, comportement V1). */
export function areTokenHeatSourcesEnabled() {
  return isEnabled(TOKEN_HEAT_SOURCES_SETTING);
}

/** Interrupteur global des sources thermiques AmbientLight (défaut : activé, D-V2-14). */
export function areAmbientLightHeatSourcesEnabled() {
  return isEnabled(AMBIENT_LIGHT_HEAT_SOURCES_SETTING);
}

/** Vide les valeurs mémorisées (tests et diagnostic). */
export function resetHeatSettingsCache() {
  cache.clear();
}

export const thermalSettings = Object.freeze({
  id: "thermal-settings",
  init() {
    const settings = getSettingsRuntime();
    if (typeof settings?.register !== "function") {
      return { status: "unavailable", detail: "game.settings indisponible" };
    }
    for (const [key, label] of SETTINGS) {
      settings.register(MODULE_ID, key, {
        name: `EDINFRA.Settings.${label}.Name`,
        hint: `EDINFRA.Settings.${label}.Hint`,
        scope: "world",
        config: true,
        type: Boolean,
        default: true,
        requiresReload: true
      });
    }
    return { status: "registered" };
  }
});
