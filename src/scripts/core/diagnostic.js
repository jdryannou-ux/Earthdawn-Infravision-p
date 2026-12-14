import { MODULE_ID, MODE_ID } from "./constants.js";
import { checkVersion, listDetectionModes } from "../compat/foundry-api.js";
import { getFeatureStatus } from "./registry.js";

/** Construit un rapport de diagnostic sans modifier l'état de Foundry. */
export function buildReport() {
  const version = checkVersion();
  let moduleVersion = null;

  try {
    const candidate = globalThis.game?.modules?.get?.(MODULE_ID)?.version;
    if (typeof candidate === "string" && candidate.length > 0) moduleVersion = candidate;
  } catch {
    // Le rapport reste exploitable même si le registre des modules est inaccessible.
  }

  const detectionModes = listDetectionModes();
  return {
    moduleVersion,
    foundryVersion: version.version,
    versionStatus: version.status,
    detectionModes,
    thermalMode: getFeatureStatus("thermal-detection"),
    modeRegistered: detectionModes === null ? null : detectionModes.includes(MODE_ID)
  };
}

/** Affiche et renvoie le rapport de diagnostic en lecture seule. */
export function runDiagnostic() {
  const report = buildReport();
  let title = "EDINFRA.Diagnostic.Title";

  try {
    const localize = globalThis.game?.i18n?.localize;
    if (typeof localize === "function") {
      title = localize.call(globalThis.game.i18n, "EDINFRA.Diagnostic.Title") || title;
    }
  } catch {
    // La clé brute est le repli prévu si l'internationalisation n'est pas disponible.
  }

  console.info(`${MODULE_ID} | ${title}`, report);
  return report;
}
