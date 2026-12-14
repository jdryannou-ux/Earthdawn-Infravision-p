import { DEFAULT_HEAT_LEVEL } from "../../core/constants.js";
import { normalizeHeatLevel } from "./palette.js";

/**
 * Cache paresseux des six filtres dédiés.
 * Le niveau 3 est réservé au filtre partagé de la V1 et n'est jamais fabriqué ici.
 */
export function createHeatFilterCache(makeFilter, palette) {
  const filters = new Map();
  const owned = new WeakSet();

  function get(level) {
    const normalized = normalizeHeatLevel(level);
    if (normalized === DEFAULT_HEAT_LEVEL) return null;
    if (filters.has(normalized)) return filters.get(normalized);
    if (typeof makeFilter !== "function") throw new TypeError("Fabrique de filtre thermique indisponible.");
    const filter = makeFilter([...palette[normalized]]);
    if ((typeof filter !== "object" && typeof filter !== "function") || filter === null) {
      throw new TypeError("La fabrique thermique n'a pas retourné un filtre valide.");
    }
    filters.set(normalized, filter);
    owned.add(filter);
    return filter;
  }

  return Object.freeze({
    get,
    owns: filter => (typeof filter === "object" && filter !== null) || typeof filter === "function"
      ? owned.has(filter)
      : false,
    get size() { return filters.size; },
    levels: () => Object.freeze([...filters.keys()].sort((a, b) => a - b))
  });
}
