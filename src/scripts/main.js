import { MODULE_ID } from "./core/constants.js";
import { initFeatures } from "./core/registry.js";
import { features } from "./features/index.js";
import { logError, logInfo } from "./core/log.js";

/**
 * Point d'entrée du module.
 *
 * Les imports sont sans effet de bord. Le hook init enregistre les fonctionnalités
 * avant l'initialisation du canvas ; le hook ready conserve le démarrage du noyau M2.
 */
Hooks.once("init", () => {
  try {
    logInfo(`${MODULE_ID} | init`);
  } catch (error) {
    logError(`${MODULE_ID} | erreur pendant init`, error);
  }

  try {
    initFeatures(features);
  } catch (error) {
    logError(`${MODULE_ID} | erreur pendant l'enregistrement des fonctionnalités`, error);
  }
});

Hooks.once("ready", async () => {
  try {
    const moduleVersion = game.modules.get(MODULE_ID)?.version ?? "inconnue";
    const loadedMessage = game.i18n.localize("EDINFRA.Loaded");

    console.info(`${MODULE_ID} | ${loadedMessage} (v${moduleVersion})`);
  } catch (error) {
    console.error(`${MODULE_ID} | erreur pendant ready`, error);
  }

  try {
    const { startCore } = await import("./core/startup.js");
    startCore();
  } catch (error) {
    console.error(`${MODULE_ID} | erreur pendant le démarrage du noyau`, error);
  }
});
