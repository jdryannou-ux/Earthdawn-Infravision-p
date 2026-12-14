import { MODE_ID, DEFAULT_INFRAVISION_RANGE } from "../../core/constants.js";

function readDetectionModes(tokenDocument) {
  const current = tokenDocument.detectionModes;
  if (current !== undefined && (current === null || typeof current !== "object" || Array.isArray(current))) {
    throw new TypeError("TokenDocument.detectionModes doit être un objet.");
  }
  return { ...(current ?? {}) };
}

/**
 * Ajoute ou active le mode d'infravision sur un TokenDocument.
 * La structure complète est conservée afin de ne pas modifier les autres modes.
 */
export async function grantInfravision(tokenDocument) {
  if (tokenDocument?.documentName !== "Token") {
    throw new TypeError("Un TokenDocument est requis.");
  }
  if (typeof tokenDocument.update !== "function") {
    throw new TypeError("TokenDocument.update doit être disponible.");
  }

  const modes = readDetectionModes(tokenDocument);
  const existing = modes[MODE_ID];
  if (existing !== undefined && (existing === null || typeof existing !== "object" || Array.isArray(existing))) {
    throw new TypeError(`L'entrée ${MODE_ID} est invalide ; aucune modification effectuée.`);
  }

  const updated = { ...(existing ?? {}), enabled: true };
  if (!Object.hasOwn(existing ?? {}, "range")) {
    updated.range = DEFAULT_INFRAVISION_RANGE;
  }
  modes[MODE_ID] = updated;

  await tokenDocument.update({ detectionModes: modes });
  return { status: "granted", range: updated.range };
}

/**
 * Retire uniquement le mode d'infravision d'un TokenDocument.
 * Tous les autres modes et leurs réglages sont conservés.
 */
export async function revokeInfravision(tokenDocument) {
  if (tokenDocument?.documentName !== "Token") {
    throw new TypeError("Un TokenDocument est requis.");
  }
  if (typeof tokenDocument.update !== "function") {
    throw new TypeError("TokenDocument.update doit être disponible.");
  }

  const modes = readDetectionModes(tokenDocument);
  if (!Object.hasOwn(modes, MODE_ID)) return { status: "unchanged" };

  delete modes[MODE_ID];
  await tokenDocument.update({ detectionModes: modes });
  return { status: "revoked" };
}
