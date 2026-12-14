/** Journalise une information sans laisser une console défaillante interrompre le module. */
export function logInfo(...args) {
  try {
    console.info(...args);
  } catch {
    // La journalisation est indépendante du résultat fonctionnel.
  }
}

/** Journalise une erreur sans laisser une console défaillante interrompre le module. */
export function logError(...args) {
  try {
    console.error(...args);
  } catch {
    // La journalisation est indépendante du résultat fonctionnel.
  }
}
