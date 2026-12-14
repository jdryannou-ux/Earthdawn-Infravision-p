import { logError } from "./log.js";

const featureStatuses = new Map();

/** Initialise chaque fonctionnalité isolément et mémorise son statut. */
export function initFeatures(list) {
  const results = [];
  for (const feature of list) {
    let result;
    try {
      result = feature.init();
      if (!result || typeof result.status !== "string") {
        throw new TypeError(`La fonctionnalité ${feature.id} n'a pas retourné de statut valide.`);
      }
      result = { ...result, id: feature.id };
    } catch (error) {
      result = { id: feature.id, status: "error", error };
      logError(`Earthdawn Infravision | erreur pendant l'initialisation de ${feature.id}`, error);
    }
    featureStatuses.set(feature.id, result.status);
    results.push(result);
  }
  return results;
}

/** Retourne le dernier statut mémorisé ou not-started. */
export function getFeatureStatus(id) {
  return featureStatuses.get(id) ?? "not-started";
}
