import { DEFAULT_HEAT_LEVEL, MAX_HEAT_LEVEL, MIN_HEAT_LEVEL } from "../../core/constants.js";
import { THERMAL_GLOW_COLOR } from "../thermal-detection/thermal-mode.js";

const HEX_COLORS = Object.freeze([
  "#FFE866",
  "#FFC93C",
  "#FFA726",
  "#FF8000",
  "#F2601A",
  "#E03A1A",
  "#B71C1C"
]);

function hexToRgba(hex) {
  const value = Number.parseInt(hex.slice(1), 16);
  return Object.freeze([(value >> 16 & 255) / 255, (value >> 8 & 255) / 255, (value & 255) / 255, 1]);
}

export const HEAT_LEVEL_PALETTE = Object.freeze(HEX_COLORS.map((hex, level) =>
  level === DEFAULT_HEAT_LEVEL ? Object.freeze([...THERMAL_GLOW_COLOR]) : hexToRgba(hex)
));

/** Accepte uniquement un entier numérique strict compris entre 0 et 6. */
export function normalizeHeatLevel(value) {
  return Number.isInteger(value) && value >= MIN_HEAT_LEVEL && value <= MAX_HEAT_LEVEL
    ? value
    : DEFAULT_HEAT_LEVEL;
}

export function getHeatLevelColor(level) {
  return HEAT_LEVEL_PALETTE[normalizeHeatLevel(level)];
}
