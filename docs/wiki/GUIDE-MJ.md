# Guide du MJ — Earthdawn Infravision 1.1.0

*English version: [GUIDE-MJ.en.md](GUIDE-MJ.en.md)*

## 1. À quoi sert le module ?

Le module ajoute une détection thermique à l'Infravision d'Earthdawn 4e dans Foundry VTT. Un observateur doit disposer du mode Infravision pour détecter les sources thermiques. La capacité de l'observateur et l'émission de chaleur de la cible sont deux réglages distincts.

Le module s'appuie sur les formulaires natifs de Foundry : configuration du Token et configuration de la lumière ambiante. Il ne demande pas de remplacer les fenêtres natives.

Ce comportement décrit le fonctionnement du module ; il ne constitue pas une règle officielle supplémentaire d'Earthdawn 4e.

## 2. Régler l'observateur : activer l'Infravision

1. Ouvrir la configuration du Token qui doit observer.
2. Aller dans l'onglet **Vision**.
3. Repérer le mode de détection **Infravision** (`edInfravision`).
4. L'activer et régler sa portée.
5. Enregistrer la configuration.

La portée doit être interprétée selon les unités de la scène Foundry. La détection dépend aussi de la ligne de vue : une source qui émet de la chaleur n'est pas nécessairement détectable si un mur ou une porte bloque la vision.

## 3. Régler une source thermique : Token

1. Ouvrir la configuration du Token source.
2. Aller dans l'onglet **Identité**.
3. Repérer la section **Configuration thermique**.
4. Régler **Émission de chaleur** et **Niveau de chaleur**.
5. Enregistrer.

Règles du réglage Token :
- Tous les Tokens sont considérés comme émetteurs par défaut.
- Seule la valeur booléenne explicite `heatSource: false` exclut un Token.
- Le niveau thermique va de 0 à 6.
- Le niveau 3 est la valeur de référence. Une valeur affichée par défaut n'est pas nécessairement enregistrée tant que le MJ ne modifie pas le champ.
- L'ouverture de la configuration ne provoque aucune écriture automatique ni migration.

## 4. Régler une source thermique : lumière ambiante

1. Ouvrir la configuration de la lumière ambiante concernée.
2. Dans l'onglet **Basique** (Basic), repérer **Configuration thermique de la lumière**.
3. Cocher **Source de chaleur** pour activer son émission thermique.
4. Régler le niveau de chaleur de 0 à 6.
5. Enregistrer.

Règles de la lumière :
- Une lumière ambiante est froide par défaut.
- Le niveau seul n'active pas l'émission : la case **Source de chaleur** doit être cochée.
- Si l'émission est activée sans niveau enregistré, le niveau de référence utilisé est 3.
- Une valeur enregistrée invalide (hors de 0–6 ou non entière) est signalée et le niveau de référence est utilisé en repli.
- L'ouverture de la configuration ne provoque pas d'écriture automatique.

## 5. Couleurs du gradient

Les sept niveaux utilisent les couleurs suivantes :

| Niveau | Couleur |
|---:|---|
| 0 | `#FFE866` |
| 1 | `#FFC93C` |
| 2 | `#FFA726` |
| 3 | `#FF8000` |
| 4 | `#F2601A` |
| 5 | `#E03A1A` |
| 6 | `#B71C1C` |

Le niveau 0 est donc une valeur définie et prise en charge ; il ne s'agit pas d'une valeur en attente de confirmation.

## 6. Réglages globaux du module

Dans les paramètres du monde, section du module **Earthdawn Infravision**, deux interrupteurs indépendants sont disponibles :
- **Sources thermiques : Tokens** ;
- **Sources thermiques : lumières d'ambiance**.

Ils sont activés par défaut. Désactiver l'un d'eux coupe globalement la détection des sources de cette famille, sans effacer les réglages individuels des Tokens ou des lumières. Les réglages individuels reprennent effet lorsque l'interrupteur global est réactivé.

Ces paramètres demandent un rechargement du monde pour que leur nouvelle valeur soit prise en compte.

## 7. Comprendre pourquoi une cible ou une lumière n'est pas détectée

Vérifier dans cet ordre :
1. Le Token observateur a bien **Infravision** activée.
2. La portée du mode est suffisante.
3. La source est dans la ligne de vue selon les règles de vision de Foundry.
4. Si la cible est un Token, sa case **Émission de chaleur** n'est pas décochée et son niveau est réglé comme souhaité.
5. Si la cible est une lumière, sa case **Source de chaleur** est cochée.
6. L'interrupteur global correspondant à la famille de source est activé.
7. Le monde a été rechargé après une modification d'un paramètre global.

### Règles d'affichage des halos de lumière

- Chaque client calcule et affiche les halos à partir de ses propres sources de vision actives.
- Un joueur ne voit de halo que s'il dispose d'une source de vision active : en pratique, un Token observateur dont la Vision et l'Infravision sont activées. Le MJ ne voit aucun halo s'il ne contrôle pas lui-même un tel Token observateur.
- La portée est mesurée depuis le bord du Token observateur.
- C'est le centre de la lumière qui doit se trouver à la fois dans cette portée et dans la ligne de vue de l'observateur.
- Une lumière marquée comme cachée n'affiche jamais de halo.
- Le halo est un disque d'une case de diamètre, centré sur la lumière, avec une opacité de 0,6. Il ne représente pas la zone éclairée par la lumière.
- L'élévation et les niveaux de scène ne sont pas pris en compte par cette détection.

Les murs et portes suivent les contrôles de vision natifs de Foundry.

## 8. Précautions et limites

- Une valeur affichée par défaut n'est pas nécessairement enregistrée : pour le Token, le niveau 3 n'est pas écrit tant que le MJ ne modifie pas le champ.
- L'ouverture des fenêtres de configuration ne provoque aucune écriture automatique ni migration.
- Les halos de lumière sont des marqueurs thermiques ponctuels ; ils ne colorent pas toute la zone éclairée.
- Le module est autonome : aucun module d'effet tiers n'est requis pour son fonctionnement de base.
