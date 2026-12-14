import { MODULE_ID, HEAT_FLAG } from "../../core/constants.js";
import { areTokenHeatSourcesEnabled } from "../thermal-settings.js";

/**
 * Indique si une cible Token est une source de chaleur.
 *
 * Tous les Tokens émettent par défaut. Seule la valeur booléenne false
 * constitue une exclusion explicite décidée par le MJ.
 * L'interrupteur global Token (EX-GS) est consulté avant le flag.
 */
export function isHeatSource(target) {
  try {
    if (target?.document?.documentName !== "Token") return false;
    if (!areTokenHeatSourcesEnabled()) return false;
    const value = target.document.flags?.[MODULE_ID]?.[HEAT_FLAG];
    return value !== false;
  } catch {
    return false;
  }
}
