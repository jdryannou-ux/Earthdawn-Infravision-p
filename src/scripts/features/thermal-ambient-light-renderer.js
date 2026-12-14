import { MODE_ID } from "../core/constants.js";
import { logError } from "../core/log.js";
import { getCanvasRuntime, getHooksRuntime, getPixiRuntime } from "../compat/foundry-api.js";
import { getAmbientHeatLevel, isAmbientHeatSource } from "./thermal-ambient-light-reader.js";
import { getHeatLevelColor } from "./thermal-gradient/palette.js";

/**
 * Rendu thermique minimal des AmbientLights (J7, D-V2-16/17/18).
 *
 * Un disque par lumière chaude détectée, dans canvas.interface (couche visible
 * dans le noir, validée en J1). Cette couche n'est pas masquée par la vision :
 * la sélection applique elle-même la portée Infravision de l'observateur et la
 * ligne de vue. Aucun document n'est écrit ; le rendu natif des lumières n'est
 * pas touché ; le mode de détection V1 n'est pas appelé (son _canDetect porte
 * l'état du gradient des Tokens).
 */
const HALO_RADIUS_IN_GRID = 0.5;
const HALO_ALPHA = 0.6;
const REFRESH_HOOKS = Object.freeze(["canvasReady", "sightRefresh", "createAmbientLight", "updateAmbientLight", "deleteAmbientLight"]);

/** Pixels par unité de scène ; null si la scène ne permet pas la conversion. */
export function getSceneDistancePixels(dimensions) {
  const direct = dimensions?.distancePixels;
  if (Number.isFinite(direct) && direct > 0) return direct;
  const perUnit = dimensions?.size / dimensions?.distance;
  return Number.isFinite(perUnit) && perUnit > 0 ? perUnit : null;
}

/** Convertit une couleur RGBA (0..1) de la palette V1 en entier 0xRRGGBB pour PIXI. */
export function colorToHex([red, green, blue]) {
  const channel = value => Math.round(Math.min(Math.max(value, 0), 1) * 255);
  return (channel(red) << 16) | (channel(green) << 8) | channel(blue);
}

/**
 * Rayon de détection en pixels. Infinity = portée illimitée (Foundry convertit une
 * portée null en Infinity à la préparation du document). Sinon Token#getLightRadius,
 * qui mesure depuis le bord du Token comme la vision native, puis repli centre à centre.
 */
function detectionRadius(token, range, distancePixels) {
  if (range === Infinity) return Infinity;
  try {
    const radius = token.getLightRadius?.(range);
    if (Number.isFinite(radius) && radius >= 0) return radius;
  } catch {
    // Fallback below.
  }
  return Number.isFinite(distancePixels) && distancePixels > 0 ? range * distancePixels : null;
}

/**
 * Observateur = source de vision active d'un Token dont le mode Infravision est
 * activé avec une portée valide (D-V2-17 : les sources actives sont celles que
 * Foundry retient pour la vision de ce client).
 */
function toObserver(source, distancePixels) {
  try {
    if (source?.active !== true) return null;
    const token = source.object;
    const document = token?.document;
    if (document?.documentName !== "Token") return null;
    const mode = document.detectionModes?.[MODE_ID];
    const range = mode?.range;
    if (mode?.enabled !== true || typeof range !== "number" || Number.isNaN(range) || range < 0) return null;
    if (typeof source.los?.contains !== "function") return null;
    if (!Number.isFinite(source.x) || !Number.isFinite(source.y)) return null;
    const radius = detectionRadius(token, range, distancePixels);
    if (radius === null) return null;
    return { x: source.x, y: source.y, radius, los: source.los };
  } catch {
    return null;
  }
}

/** Même règle que la détection native : dans la portée et dans le polygone de vue (D-V2-18 : centre). */
function canSee(observer, center) {
  const distance = Math.hypot(center.x - observer.x, center.y - observer.y);
  return distance <= observer.radius && observer.los.contains(center.x, center.y);
}

/**
 * Sélection pure des lumières à dessiner pour ce client.
 * Une lumière est retenue si au moins un observateur la voit ; elle n'apparaît qu'une fois.
 */
export function selectVisibleHeatLights({ visionSources, lights, distancePixels }) {
  const sources = typeof visionSources?.values === "function" ? [...visionSources.values()] : [];
  const observers = sources.map(source => toObserver(source, distancePixels)).filter(Boolean);
  if (observers.length === 0) return [];
  const selected = [];
  for (const light of lights ?? []) {
    try {
      if (!isAmbientHeatSource(light)) continue;
      if (light.document?.hidden === true) continue;
      const center = light.center;
      if (!Number.isFinite(center?.x) || !Number.isFinite(center?.y)) continue;
      if (!observers.some(observer => canSee(observer, center))) continue;
      selected.push({
        light,
        center: { x: center.x, y: center.y },
        color: colorToHex(getHeatLevelColor(getAmbientHeatLevel(light)))
      });
    } catch {
      // A malformed light never breaks the rendering of the others.
    }
  }
  return selected;
}

export function createThermalAmbientLightRendererFeature({
  hooks = getHooksRuntime(),
  getCanvas = getCanvasRuntime,
  getPixi = getPixiRuntime
} = {}) {
  let registered = false;
  let container = null;
  let graphics = null;

  const tearDown = () => {
    try {
      if (container && !container.destroyed) container.destroy({ children: true });
    } catch (error) {
      logError("Earthdawn Infravision | nettoyage du rendu thermique AmbientLight impossible", error);
    }
    container = null;
    graphics = null;
  };

  // One container and one Graphics per scene, cleared and redrawn on every refresh.
  const ensureGraphics = board => {
    const PIXI = getPixi();
    if (!board?.interface || typeof board.interface.addChild !== "function" || !PIXI) return null;
    if (container && !container.destroyed && container.parent === board.interface) return graphics;
    tearDown();
    container = new PIXI.Container();
    // Display only: the layer never takes pointer events from objects below it.
    container.eventMode = "none";
    container.interactiveChildren = false;
    graphics = container.addChild(new PIXI.Graphics());
    board.interface.addChild(container);
    return graphics;
  };

  const refresh = () => {
    try {
      const board = getCanvas();
      const target = ensureGraphics(board);
      if (!target) return;
      target.clear();
      const selected = selectVisibleHeatLights({
        visionSources: board.effects?.visionSources,
        lights: board.lighting?.placeables,
        distancePixels: getSceneDistancePixels(board.dimensions)
      });
      const radius = (Number.isFinite(board.dimensions?.size) ? board.dimensions.size : 100) * HALO_RADIUS_IN_GRID;
      for (const { center, color } of selected) {
        target.beginFill(color, HALO_ALPHA);
        target.drawCircle(center.x, center.y, radius);
        target.endFill();
      }
    } catch (error) {
      logError("Earthdawn Infravision | rendu thermique AmbientLight impossible", error);
    }
  };

  return {
    id: "thermal-ambient-light-renderer",
    init() {
      if (registered) return { status: "already-registered" };
      if (typeof hooks?.on !== "function") return { status: "unavailable", detail: "Hooks.on indisponible" };
      for (const name of REFRESH_HOOKS) hooks.on(name, refresh);
      hooks.on("canvasTearDown", tearDown);
      registered = true;
      return { status: "registered" };
    }
  };
}

export const thermalAmbientLightRenderer = createThermalAmbientLightRendererFeature();
