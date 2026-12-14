import {
  MODULE_ID,
  HEAT_FLAG,
  HEAT_LEVEL_FLAG,
  DEFAULT_HEAT_LEVEL,
  MIN_HEAT_LEVEL,
  MAX_HEAT_LEVEL
} from "../core/constants.js";
import { logError, logInfo } from "../core/log.js";
import {
  getAmbientLightConfigClass,
  getHooksRuntime
} from "../compat/foundry-api.js";
import { areAmbientLightHeatSourcesEnabled } from "./thermal-settings.js";

const ROOT_CLASS = "edinfra-thermal-ambient-light-config";
const SECTION_ID = "edinfra-thermal-ambient-light-config-section";
const SOURCE_FIELD = `flags.${MODULE_ID}.${HEAT_FLAG}`;
const LEVEL_FIELD = `flags.${MODULE_ID}.${HEAT_LEVEL_FLAG}`;
const SUBMIT_BOUND = "edinfraThermalAmbientLightSubmitBound";

/**
 * Ajoute les réglages thermiques dans la fenêtre native AmbientLightConfig V14.
 *
 * Une AmbientLight est froide par défaut : seule la valeur stricte true active
 * l'émission. Les champs sont soumis par le formulaire natif Foundry et ne
 * portent un name que lorsqu'une valeur a réellement changé.
 */
export function createThermalAmbientLightConfigFeature({
  hooks = getHooksRuntime(),
  getUser = () => globalThis.game?.user,
  getAmbientLightConfigClass: getAmbientLightConfigClassOverride = getAmbientLightConfigClass,
  localize = key => globalThis.game?.i18n?.localize?.(key) ?? key,
  isGloballyEnabled = areAmbientLightHeatSourcesEnabled
} = {}) {
  let classWarningLogged = false;
  let hookRegistered = false;
  const invalidLevelWarnings = new WeakSet();

  const onRenderAmbientLightConfig = app => {
    try {
      const AmbientLightConfigClass = getAmbientLightConfigClassOverride();
      if (typeof AmbientLightConfigClass !== "function") {
        if (!classWarningLogged) {
          classWarningLogged = true;
          logError("Earthdawn Infravision | classe AmbientLightConfig V14 introuvable ; interface thermique indisponible");
        }
        return;
      }
      if (!(app instanceof AmbientLightConfigClass)) return;
      if (!getUser()?.isGM) return;

      const document = app.document;
      if (document?.documentName !== "AmbientLight") return;

      const element = app.element;
      if (!element || typeof element.querySelector !== "function") return;
      const form = typeof element.matches === "function" && element.matches("form")
        ? element
        : element.querySelector("form");
      if (!form) {
        logError("Earthdawn Infravision | formulaire introuvable dans AmbientLightConfig ; interface non ajoutée");
        return;
      }
      if (form.querySelector(`#${SECTION_ID}`)) return;

      // L'onglet basic est le point d'insertion vérifié pendant E2-B2.
      const panel = form.querySelector('.tab[data-tab="basic"]');
      if (!panel || !form.contains(panel)) {
        logError("Earthdawn Infravision | onglet basic introuvable dans AmbientLightConfig ; interface non ajoutée");
        return;
      }

      const flags = document.flags?.[MODULE_ID] ?? {};
      const storedSource = flags[HEAT_FLAG];
      const initialSource = storedSource === true;
      const storedLevel = flags[HEAT_LEVEL_FLAG];
      const levelIsAbsent = storedLevel === undefined;
      const levelIsValid = Number.isInteger(storedLevel)
        && storedLevel >= MIN_HEAT_LEVEL
        && storedLevel <= MAX_HEAT_LEVEL;
      const initialLevelValue = levelIsValid
        ? String(storedLevel)
        : levelIsAbsent
          ? String(DEFAULT_HEAT_LEVEL)
          : "__edinfra_invalid__";

      const section = globalThis.document.createElement("fieldset");
      section.id = SECTION_ID;
      section.className = ROOT_CLASS;

      const legend = globalThis.document.createElement("legend");
      legend.textContent = localize("EDINFRA.ThermalAmbientLightConfig.Title");
      section.append(legend);
      if (!isGloballyEnabled()) {
        // EX-GS : la section reste disponible pour préparer les sources ; seule une mention s'ajoute.
        const disabledNotice = globalThis.document.createElement("p");
        disabledNotice.className = "hint edinfra-globally-disabled";
        disabledNotice.textContent = localize("EDINFRA.Settings.AmbientLightsDisabledNotice");
        section.append(disabledNotice);
      }

      const sourceGroup = globalThis.document.createElement("div");
      sourceGroup.className = "form-group";

      const sourceLabel = globalThis.document.createElement("label");
      sourceLabel.textContent = localize("EDINFRA.ThermalAmbientLightConfig.Emission");

      const sourceFields = globalThis.document.createElement("div");
      sourceFields.className = "form-fields";

      const sourceCheckbox = globalThis.document.createElement("input");
      sourceCheckbox.id = `${SECTION_ID}-${app.id ?? document.id}-source`;
      sourceLabel.htmlFor = sourceCheckbox.id;
      sourceCheckbox.type = "checkbox";
      sourceCheckbox.value = "true";
      sourceCheckbox.checked = initialSource;
      sourceCheckbox.dataset.dtype = "Boolean";
      sourceCheckbox.dataset.edinfraInitialSource = String(initialSource);
      sourceCheckbox.dataset.edinfraField = "heat-source";

      // Le champ caché ne rejoint FormDataExtended qu'après un changement réel.
      const sourceValue = globalThis.document.createElement("input");
      sourceValue.type = "hidden";
      sourceValue.dataset.dtype = "Boolean";
      sourceValue.dataset.edinfraField = "heat-source-value";

      const syncSourceValue = () => {
        const changed = sourceCheckbox.checked !== initialSource;
        if (changed) {
          sourceValue.name = SOURCE_FIELD;
          sourceValue.value = String(sourceCheckbox.checked);
        } else {
          sourceValue.removeAttribute("name");
          sourceValue.value = "";
        }
      };
      sourceCheckbox.addEventListener("change", syncSourceValue);

      sourceFields.append(sourceCheckbox, sourceValue);
      sourceGroup.append(sourceLabel, sourceFields);
      section.append(sourceGroup);

      const sourceHint = globalThis.document.createElement("p");
      sourceHint.className = "hint";
      sourceHint.textContent = localize("EDINFRA.ThermalAmbientLightConfig.EmissionHint");
      section.append(sourceHint);

      const levelGroup = globalThis.document.createElement("div");
      levelGroup.className = "form-group";

      const levelLabel = globalThis.document.createElement("label");
      levelLabel.textContent = localize("EDINFRA.ThermalAmbientLightConfig.Level");

      const levelFields = globalThis.document.createElement("div");
      levelFields.className = "form-fields";

      const levelSelect = globalThis.document.createElement("select");
      levelSelect.id = `${SECTION_ID}-${app.id ?? document.id}-level`;
      levelLabel.htmlFor = levelSelect.id;
      levelSelect.dataset.dtype = "Number";
      levelSelect.dataset.edinfraField = "heat-level";

      if (!levelIsAbsent && !levelIsValid) {
        const invalidOption = globalThis.document.createElement("option");
        invalidOption.value = "__edinfra_invalid__";
        invalidOption.textContent = `${localize("EDINFRA.ThermalAmbientLightConfig.InvalidLevel")} (${String(storedLevel)})`;
        invalidOption.disabled = true;
        invalidOption.selected = true;
        levelSelect.append(invalidOption);
        if (!invalidLevelWarnings.has(document)) {
          invalidLevelWarnings.add(document);
          logError(`Earthdawn Infravision | niveau thermique AmbientLight invalide conservé : ${String(storedLevel)}`);
        }
      }

      for (let value = MIN_HEAT_LEVEL; value <= MAX_HEAT_LEVEL; value += 1) {
        const option = globalThis.document.createElement("option");
        option.value = String(value);
        option.textContent = String(value);
        levelSelect.append(option);
      }

      levelSelect.value = initialLevelValue;
      levelSelect.dataset.edinfraInitialLevel = initialLevelValue;
      levelSelect.addEventListener("change", () => {
        const changed = levelSelect.value !== initialLevelValue;
        if (changed && levelSelect.value !== "__edinfra_invalid__") {
          levelSelect.name = LEVEL_FIELD;
        } else {
          levelSelect.removeAttribute("name");
        }
      });

      levelFields.append(levelSelect);
      levelGroup.append(levelLabel, levelFields);
      section.append(levelGroup);

      const levelHint = globalThis.document.createElement("p");
      levelHint.className = "hint";
      levelHint.textContent = localize("EDINFRA.ThermalAmbientLightConfig.LevelHint");
      section.append(levelHint);

      // Un seul listener par formulaire ; il relit les contrôles du rendu courant.
      if (form.dataset[SUBMIT_BOUND] !== "true") {
        form.dataset[SUBMIT_BOUND] = "true";
        form.addEventListener("submit", () => {
          const currentSection = form.querySelector(`#${SECTION_ID}`);
          if (!currentSection) return;

          const currentSource = currentSection.querySelector('[data-edinfra-field="heat-source"]');
          const currentSourceValue = currentSection.querySelector('[data-edinfra-field="heat-source-value"]');
          if (currentSource && currentSourceValue) {
            const initiallyEnabled = currentSource.dataset.edinfraInitialSource === "true";
            if (currentSource.checked !== initiallyEnabled) {
              currentSourceValue.name = SOURCE_FIELD;
              currentSourceValue.value = String(currentSource.checked);
            } else {
              currentSourceValue.removeAttribute("name");
              currentSourceValue.value = "";
            }
          }

          const currentLevel = currentSection.querySelector('[data-edinfra-field="heat-level"]');
          if (currentLevel) {
            const initialValue = currentLevel.dataset.edinfraInitialLevel;
            if (currentLevel.value !== initialValue && currentLevel.value !== "__edinfra_invalid__") {
              currentLevel.name = LEVEL_FIELD;
            } else {
              currentLevel.removeAttribute("name");
            }
          }
        }, { capture: true });
      }

      panel.append(section);
      logInfo(`Earthdawn Infravision | réglages thermiques ajoutés à AmbientLightConfig pour ${document.name}`);
    } catch (error) {
      logError("Earthdawn Infravision | impossible d'ajouter les réglages thermiques à AmbientLightConfig", error);
    }
  };

  return {
    id: "thermal-ambient-light-config",
    init() {
      if (hookRegistered) return { status: "already-registered" };
      if (typeof hooks?.on !== "function") {
        return { status: "unavailable", detail: "Hooks.on indisponible" };
      }
      hooks.on("renderAmbientLightConfig", onRenderAmbientLightConfig);
      hookRegistered = true;
      return { status: "registered" };
    }
  };
}

export const thermalAmbientLightConfig = createThermalAmbientLightConfigFeature();
