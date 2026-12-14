import { MODULE_ID, HEAT_LEVEL_FLAG, DEFAULT_HEAT_LEVEL } from "../../core/constants.js";
import { createHeatFilterCache } from "./filter-cache.js";
import { HEAT_LEVEL_PALETTE, normalizeHeatLevel } from "./palette.js";

/**
 * Sélecteur de filtre par niveau de chaleur, passé au mode thermique.
 * Niveau 3 (ou absent/invalide) : null, donc filtre orange partagé de la V1.
 * Les six autres filtres sont créés paresseusement, une fois par niveau.
 */
export function createHeatFilterSelector(makeFilter) {
  const cache = createHeatFilterCache(makeFilter, HEAT_LEVEL_PALETTE);
  return target => {
    const level = normalizeHeatLevel(target?.document?.flags?.[MODULE_ID]?.[HEAT_LEVEL_FLAG]);
    return level === DEFAULT_HEAT_LEVEL ? null : cache.get(level);
  };
}
