import { isHeatSource } from "./heat-source.js";

export const THERMAL_GLOW_COLOR = Object.freeze([1, 0.5, 0, 1]);

/**
 * Fabrique une classe de détection thermique sans consulter Foundry à l'import.
 *
 * selectFilter(target) est optionnel : il renvoie le filtre propre au niveau de
 * chaleur de la cible, ou null pour garder le filtre orange partagé de la V1.
 * Foundry 14.371 (CanvasVisibility#testVisibility) appelle getDetectionFilter()
 * de façon synchrone juste après un testVisibility réussi, donc juste après le
 * _canDetect de cette même cible : la cible mémorisée est celle qui reçoit le filtre.
 */
export function createThermalMode(Base, makeFilter, selectFilter = null) {
  // Foundry appelle le sélecteur juste après _canDetect : on conserve la cible
  // détectée le temps de cet enchaînement synchrone, puis on la consomme une fois.
  let lastDetected = null;

  return class EarthdawnThermalDetectionMode extends Base {
    static EDINFRA_THERMAL = true;

    static getDetectionFilter() {
      // Un appel sans cible détectée juste avant retombe sur le filtre orange V1.
      const target = lastDetected;
      lastDetected = null;
      if (target && typeof selectFilter === "function") {
        try {
          const filter = selectFilter(target);
          if (filter) return filter;
        } catch {
          // Un sélecteur défaillant ne doit jamais casser la visibilité : repli V1.
        }
      }
      this._detectionFilter ??= makeFilter([...THERMAL_GLOW_COLOR]);
      return this._detectionFilter;
    }

    _canDetect(visionSource, target, ...rest) {
      // Réinitialisation systématique : une cible précédente ne doit pas colorer
      // le résultat d'une nouvelle vérification qui échoue.
      lastDetected = null;
      // Foundry bloque normalement la détection SIGHT lorsque la source est
      // aveuglée par l'obscurité. Pour l'infravision uniquement, on masque ce
      // seul indicateur pendant l'appel parent : les statuts BLIND/BURROW,
      // la cible, les murs et les autres contrôles natifs restent inchangés.
      const parentVisionSource = visionSource?.blinded?.darkness === true
        ? new Proxy(visionSource, {
          get(source, property) {
            if (property === "blinded") {
              const blinded = Reflect.get(source, property, source);
              if (!blinded || typeof blinded !== "object") return blinded;
              return { ...blinded, darkness: false };
            }
            return Reflect.get(source, property, source);
          }
        })
        : visionSource;

      if (!super._canDetect(parentVisionSource, target, ...rest)) return false;
      if (target?.document?.documentName !== "Token") return true;
      const detected = isHeatSource(target);
      if (detected) lastDetected = target;
      return detected;
    }
  };
}
