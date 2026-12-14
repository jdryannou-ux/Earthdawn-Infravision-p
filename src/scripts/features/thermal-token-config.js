import {
  MODULE_ID,
  HEAT_FLAG,
  HEAT_LEVEL_FLAG,
  DEFAULT_HEAT_LEVEL,
  MIN_HEAT_LEVEL,
  MAX_HEAT_LEVEL
} from "../core/constants.js";
import { logError, logInfo } from "../core/log.js";
import { getTokenConfigClass } from "../compat/foundry-api.js";
import { areTokenHeatSourcesEnabled } from "./thermal-settings.js";

const ROOT_CLASS = "edinfra-thermal-config";
const SECTION_ID = "edinfra-thermal-config-section";
const SOURCE_FIELD = `flags.${MODULE_ID}.${HEAT_FLAG}`;
const LEVEL_FIELD = `flags.${MODULE_ID}.${HEAT_LEVEL_FLAG}`;
const SUBMIT_BOUND = "edinfraThermalSubmitBound";

/**
 * Ajoute les réglages thermiques dans l'onglet Identité de TokenConfig V14.
 *
 * Les champs sont soumis avec le formulaire natif : aucun remplacement de
 * TokenConfig, aucune écriture à l'ouverture et aucune migration des tokens.
 */
export function createThermalTokenConfigFeature({
  hooks = globalThis.Hooks,
  getUser = () => globalThis.game?.user,
  getTokenConfigClass: getTokenConfigClassOverride = getTokenConfigClass,
  localize = key => globalThis.game?.i18n?.localize?.(key) ?? key,
  isGloballyEnabled = areTokenHeatSourcesEnabled
} = {}) {
  let tokenConfigClassWarningLogged = false;

  const onRenderTokenConfig = (app, element) => {
    try {
      const TokenConfigClass = getTokenConfigClassOverride();
      if (typeof TokenConfigClass !== "function") {
        if (!tokenConfigClassWarningLogged) {
          tokenConfigClassWarningLogged = true;
          logError("Earthdawn Infravision | classe TokenConfig V14 introuvable ; interface thermique indisponible");
        }
        return;
      }
      if (!(app instanceof TokenConfigClass)) return;
      if (!getUser()?.isGM) return;

      const document = app.document;
      if (document?.documentName !== "Token") return;
      if (!element || typeof element.querySelector !== "function") return;
      if (element.querySelector(`#${SECTION_ID}`)) return;

      const form = typeof element.matches === "function" && element.matches("form")
        ? element
        : element.querySelector("form");
      const identityPanel = element.querySelector('.tab[data-tab="identity"]');
      if (!identityPanel || !form || !form.contains(identityPanel)) {
        logError("Earthdawn Infravision | onglet Identité introuvable dans TokenConfig ; interface thermique non ajoutée");
        return;
      }

      const flags = document.flags?.[MODULE_ID] ?? {};
      const storedSource = flags[HEAT_FLAG];
      const heatSourceEnabled = storedSource !== false;
      const storedLevel = flags[HEAT_LEVEL_FLAG];
      const storedLevelIsValid = Number.isInteger(storedLevel)
        && storedLevel >= MIN_HEAT_LEVEL
        && storedLevel <= MAX_HEAT_LEVEL;
      const heatLevel = storedLevelIsValid
        ? String(storedLevel)
        : String(DEFAULT_HEAT_LEVEL);

      const section = globalThis.document.createElement("fieldset");
      section.id = SECTION_ID;
      section.className = ROOT_CLASS;

      const legend = globalThis.document.createElement("legend");
      legend.textContent = localize("EDINFRA.ThermalConfig.Title");
      section.append(legend);
      if (!isGloballyEnabled()) {
        // EX-GS : la section reste disponible pour préparer les sources ; seule une mention s'ajoute.
        const disabledNotice = globalThis.document.createElement("p");
        disabledNotice.className = "hint edinfra-globally-disabled";
        disabledNotice.textContent = localize("EDINFRA.Settings.TokensDisabledNotice");
        section.append(disabledNotice);
      }

      const emissionGroup = globalThis.document.createElement("div");
      emissionGroup.className = "form-group";

      const emissionLabel = globalThis.document.createElement("label");
      emissionLabel.textContent = localize("EDINFRA.ThermalConfig.Emission");

      const emissionField = globalThis.document.createElement("div");
      emissionField.className = "form-fields";

      const emissionCheckbox = globalThis.document.createElement("input");
      emissionCheckbox.id = `${SECTION_ID}-${app.id ?? "token"}-emission`;
      emissionLabel.htmlFor = emissionCheckbox.id;
      emissionCheckbox.type = "checkbox";
      emissionCheckbox.value = "true";
      emissionCheckbox.checked = heatSourceEnabled;
      emissionCheckbox.dataset.dtype = "Boolean";
      emissionCheckbox.dataset.edinfraInitialSource = String(heatSourceEnabled);

      // Une case décochée n'est pas incluse dans les données HTML du formulaire.
      // Un champ hidden typé Boolean transmet donc explicitement true/false,
      // uniquement lorsqu'un changement réel est demandé.
      const emissionValue = globalThis.document.createElement("input");
      emissionValue.type = "hidden";
      emissionValue.id = `${SECTION_ID}-${app.id ?? "token"}-emission-value`;
      emissionValue.dataset.dtype = "Boolean";

      const syncEmissionValue = () => {
        const initiallyEnabled = emissionCheckbox.dataset.edinfraInitialSource === "true";
        const changed = emissionCheckbox.checked !== initiallyEnabled;
        if (changed) {
          emissionValue.name = SOURCE_FIELD;
          emissionValue.value = String(emissionCheckbox.checked);
        } else {
          emissionValue.removeAttribute("name");
          emissionValue.value = "";
        }
      };
      emissionCheckbox.addEventListener("change", syncEmissionValue);

      emissionField.append(emissionCheckbox, emissionValue);
      emissionGroup.append(emissionLabel, emissionField);
      section.append(emissionGroup);

      const emissionHint = globalThis.document.createElement("p");
      emissionHint.className = "hint";
      emissionHint.textContent = localize("EDINFRA.ThermalConfig.EmissionHint");
      section.append(emissionHint);

      const levelGroup = globalThis.document.createElement("div");
      levelGroup.className = "form-group";

      const levelLabel = globalThis.document.createElement("label");
      levelLabel.textContent = localize("EDINFRA.ThermalConfig.Level");

      const levelField = globalThis.document.createElement("div");
      levelField.className = "form-fields";

      const levelSelect = globalThis.document.createElement("select");
      levelSelect.id = `${SECTION_ID}-${app.id ?? "token"}-level`;
      levelLabel.htmlFor = levelSelect.id;
      levelSelect.dataset.dtype = "Number";

      const unsetOption = globalThis.document.createElement("option");
      unsetOption.value = "";
      unsetOption.textContent = localize("EDINFRA.ThermalConfig.Unset");
      levelSelect.append(unsetOption);

      for (let value = MIN_HEAT_LEVEL; value <= MAX_HEAT_LEVEL; value += 1) {
        const option = globalThis.document.createElement("option");
        option.value = String(value);
        option.textContent = String(value);
        levelSelect.append(option);
      }

      levelSelect.value = heatLevel;
      // Le niveau 3/6 est un défaut d'affichage, pas une migration.
      // Le champ reste sans name jusqu'à une modification réelle.
      levelSelect.dataset.edinfraInitialLevel = heatLevel;

      levelSelect.addEventListener("change", () => {
        const changed = levelSelect.value !== levelSelect.dataset.edinfraInitialLevel;
        if (changed) levelSelect.name = LEVEL_FIELD;
        else levelSelect.removeAttribute("name");
      });

      levelField.append(levelSelect);
      levelGroup.append(levelLabel, levelField);
      section.append(levelGroup);

      const hint = globalThis.document.createElement("p");
      hint.className = "hint";
      hint.textContent = localize("EDINFRA.ThermalConfig.LevelHint");
      section.append(hint);

      // Un seul listener par formulaire. Il relit les contrôles du rendu courant,
      // évitant les closures obsolètes lors des re-rendus de TokenConfig.
      if (form.dataset[SUBMIT_BOUND] !== "true") {
        form.dataset[SUBMIT_BOUND] = "true";
        form.addEventListener("submit", () => {
          const currentEmission = form.querySelector(`#${SECTION_ID}-${app.id ?? "token"}-emission`);
          const currentEmissionValue = form.querySelector(`#${SECTION_ID}-${app.id ?? "token"}-emission-value`);
          if (currentEmission && currentEmissionValue) {
            const initiallyEnabled = currentEmission.dataset.edinfraInitialSource === "true";
            const changed = currentEmission.checked !== initiallyEnabled;

            if (changed) {
              currentEmissionValue.name = SOURCE_FIELD;
              currentEmissionValue.value = String(currentEmission.checked);
            } else {
              currentEmissionValue.removeAttribute("name");
              currentEmissionValue.value = "";
            }
          }

          const currentLevel = form.querySelector(`#${SECTION_ID}-${app.id ?? "token"}-level`);
          if (currentLevel) {
            const changed = currentLevel.value !== currentLevel.dataset.edinfraInitialLevel;
            if (changed) currentLevel.name = LEVEL_FIELD;
            else currentLevel.removeAttribute("name");
          }
        }, { capture: true });
      }

      identityPanel.append(section);
      logInfo(`Earthdawn Infravision | réglages thermiques ajoutés à TokenConfig pour ${document.name}`);
    } catch (error) {
      logError("Earthdawn Infravision | impossible d'ajouter les réglages thermiques à TokenConfig", error);
    }
  };

  return {
    id: "thermal-token-config",
    init() {
      if (typeof hooks?.on !== "function") {
        return { status: "unavailable", detail: "Hooks.on indisponible" };
      }
      // TokenConfig V14 repose sur ApplicationV2 : utiliser son hook générique public.
      hooks.on("renderApplicationV2", onRenderTokenConfig);
      return { status: "registered" };
    }
  };
}

export const thermalTokenConfig = createThermalTokenConfigFeature();
