# Earthdawn Infravision

*English version: [README.en.md](README.en.md)*

Module d'infravision thermique pour **Earthdawn 4e** sur **Foundry Virtual Tabletop V14**.

La version **1.1.0** ajoute la prise en charge des sources thermiques portées par les Tokens et les lumières ambiantes. Elle utilise les mécanismes natifs de vision de Foundry pour déterminer ce qu'un observateur peut détecter.

## Fonctionnalités

- **Infravision** : mode de détection activable sur un Token dans l'onglet Vision.
- **Sources thermiques — Tokens** : les Tokens émettent par défaut ; seule la valeur booléenne explicite `heatSource: false` les exclut.
- **Niveaux thermiques** : sept niveaux, de 0 à 6, avec une palette de couleurs dédiée.
- **Sources thermiques — lumières ambiantes** : une lumière est froide par défaut ; le MJ peut activer son émission et choisir un niveau.
- **Réglages globaux** : interrupteurs indépendants pour les sources Token et les lumières ambiantes.
- **Ligne de vue** : la détection respecte les contrôles de vision natifs de Foundry, notamment les murs et les portes.

## Affichage des halos de lumière

Les halos sont des marqueurs thermiques ponctuels ; ils ne représentent pas toute la zone éclairée.

- Chaque client calcule les halos à partir de ses sources de vision actives.
- Un joueur doit disposer d'un Token observateur dont Vision et Infravision sont activées.
- Le MJ doit contrôler un Token observateur pour voir les halos.
- Le centre de la lumière doit être dans la portée de l'observateur et dans sa ligne de vue.
- Les lumières cachées ne produisent pas de halo.
- Le halo est un disque d'une case de diamètre.
- L'élévation et les niveaux de scène ne sont pas pris en compte pour ce contrôle.

## Compatibilité

- Foundry Virtual Tabletop : **V14** (vérifié sur **14.371**).
- Système : **Earthdawn 4e officiel** (`ed4e`).
- Aucun module d'effet tiers n'est requis pour le fonctionnement de base.

## Installation

La distribution de la version 1.1.0 sera indiquée avec sa publication. Le manifeste d'installation Foundry et l'archive de version doivent être fournis depuis les ressources officielles du dépôt public ; ils ne sont pas encore publiés.

Pour une installation manuelle après publication, utiliser l'archive ZIP de la version et conserver le dossier `earthdawn-infravision` directement dans `Data/modules/`, avec `module.json` à la racine de ce dossier. Activer ensuite le module dans le monde Foundry.

## Documentation

- [Guide du MJ](docs/wiki/GUIDE-MJ.md)
- [Journal des modifications](CHANGELOG.md)

## Licence

Ce projet est distribué sous licence MIT. Voir [LICENSE](LICENSE).
