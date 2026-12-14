/**
 * Identifiant stable du module.
 *
 * Il sert de namespace aux futures données propres au module.
 * Ne pas le modifier sans prévoir une migration des données existantes.
 */
export const MODULE_ID = "earthdawn-infravision";

// Cible de compatibilité : génération 14, build 371 (environnement utilisateur).
export const MIN_FOUNDRY_GENERATION = 14;
export const VERIFIED_FOUNDRY = Object.freeze({ generation: 14, build: 371 });

// Identifiants du mode et du flag validés pour M3 (ACC-M3-U01).
export const MODE_ID = "edInfravision";
export const DEFAULT_INFRAVISION_RANGE = 60;
export const HEAT_FLAG = "heatSource";
export const HEAT_LEVEL_FLAG = "heatLevel";

// Valeur de référence de la chaleur humaine moyenne (3/6) dans l’interface.
// Affichée par défaut, elle n’est pas persistée sans modification explicite.
export const DEFAULT_HEAT_LEVEL = 3;
export const MIN_HEAT_LEVEL = 0;
export const MAX_HEAT_LEVEL = 6;
