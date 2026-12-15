# Journal des modifications

*Version anglaise : [CHANGELOG.en.md](CHANGELOG.en.md)*

Ce journal décrit les versions destinées à la distribution publique. Les prototypes et étapes de validation internes ne sont pas listés ici.

## 1.1.0 — version initiale

- Ajout du mode de détection thermique Infravision pour les Tokens observateurs.
- Gestion des sources thermiques portées par les Tokens, émetteurs par défaut sauf exclusion explicite.
- Palette thermique à sept niveaux, de 0 à 6.
- Ajout de la configuration thermique des lumières ambiantes dans leur fenêtre native Foundry ; les lumières sont froides par défaut.
- Ajout de réglages globaux indépendants pour les sources thermiques des Tokens et des lumières ambiantes.
- Affichage de marqueurs thermiques pour les lumières détectables, selon les sources de vision actives, la portée et la ligne de vue de l'observateur.
- Respect des contrôles de vision natifs de Foundry, notamment les murs et les portes.
- Aucune dépendance à un module d'effet tiers pour le fonctionnement de base.

### Compatibilité

- Foundry Virtual Tabletop V14 (vérifié sur 14.371).
- Système Earthdawn 4e officiel (`ed4e`).

### Limites connues

- Pour les halos des lumières, le centre de la lumière doit être dans la portée et la ligne de vue de l'observateur.
- Les lumières cachées ne produisent pas de halo.
- Le halo est un marqueur ponctuel d'une case de diamètre ; il ne représente pas toute la zone éclairée.
- L'élévation et les niveaux de scène ne sont pas pris en compte pour ce contrôle.
