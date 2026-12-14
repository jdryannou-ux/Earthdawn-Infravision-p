import { thermalSettings } from "./thermal-settings.js";
import { thermalDetection } from "./thermal-detection/index.js";
import { thermalTokenConfig } from "./thermal-token-config.js";
import { thermalAmbientLightConfig } from "./thermal-ambient-light-config.js";
import { thermalAmbientLightRenderer } from "./thermal-ambient-light-renderer.js";

// Le gradient par niveau est porté par le mode thermique lui-même (sélecteur de filtre).
// Les réglages globaux sont enregistrés en premier (EX-GS) ; leur lecture est différée.
export const features = Object.freeze([thermalSettings, thermalDetection, thermalTokenConfig, thermalAmbientLightConfig, thermalAmbientLightRenderer]);
