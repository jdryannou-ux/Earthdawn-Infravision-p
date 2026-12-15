# GM Guide — Earthdawn Infravision 1.1.0

*French version: [GUIDE-MJ.md](GUIDE-MJ.md)*

## 1. What is the module for?

The module adds thermal detection to Earthdawn 4e's Infravision in Foundry VTT. An observer must have the Infravision mode to detect heat sources. The observer's ability and the target's heat emission are two separate settings.

The module builds on Foundry's native forms: Token configuration and Ambient Light configuration. It does not replace the native windows.

This describes how the module works; it is not an additional official Earthdawn 4e rule.

## 2. Setting up the observer: enabling Infravision

1. Open the configuration of the Token that will observe.
2. Go to the **Vision** tab.
3. Find the **Infravision** detection mode (`edInfravision`).
4. Enable it and set its range.
5. Save the configuration.

The range must be interpreted in the units of the Foundry scene. Detection also depends on line of sight: a source that emits heat is not necessarily detectable if a wall or a door blocks vision.

## 3. Setting up a heat source: Token

1. Open the configuration of the source Token.
2. Go to the **Identity** tab.
3. Find the **Thermal configuration** section.
4. Set **Heat emission** and **Heat level**.
5. Save.

Token setting rules:
- All Tokens are considered emitters by default.
- Only the explicit boolean value `heatSource: false` excludes a Token.
- The heat level ranges from 0 to 6.
- Level 3 is the reference value. A value shown by default is not necessarily stored until the GM edits the field.
- Opening the configuration triggers no automatic write or migration.

## 4. Setting up a heat source: Ambient Light

1. Open the configuration of the Ambient Light concerned.
2. In the **Basic** tab, find **Light thermal configuration**.
3. Tick **Heat source** to enable its thermal emission.
4. Set the heat level from 0 to 6.
5. Save.

Light rules:
- An Ambient Light is cold by default.
- The level alone does not enable emission: the **Heat source** box must be ticked.
- If emission is enabled with no stored level, the reference level used is 3.
- An invalid stored value (outside 0–6 or not an integer) is reported and the reference level is used as a fallback.
- Opening the configuration triggers no automatic write.

## 5. Gradient colours

The seven levels use the following colours:

| Level | Colour |
|---:|---|
| 0 | `#FFE866` |
| 1 | `#FFC93C` |
| 2 | `#FFA726` |
| 3 | `#FF8000` |
| 4 | `#F2601A` |
| 5 | `#E03A1A` |
| 6 | `#B71C1C` |

Level 0 is therefore a defined, supported value; it is not a value awaiting confirmation.

## 6. Global module settings

In the world settings, under the **Earthdawn Infravision** module section, two independent switches are available:
- **Heat sources: Tokens**;
- **Heat sources: ambient lights**.

Both are enabled by default. Disabling one turns off detection of sources of that family globally, without erasing the individual Token or light settings. Individual settings take effect again when the global switch is re-enabled.

These settings require a world reload for their new value to take effect.

## 7. Understanding why a target or a light is not detected

Check in this order:
1. The observer Token has **Infravision** enabled.
2. The mode's range is sufficient.
3. The source is within line of sight according to Foundry's vision rules.
4. If the target is a Token, its **Heat emission** box is not unticked and its level is set as desired.
5. If the target is a light, its **Heat source** box is ticked.
6. The global switch for that family of sources is enabled.
7. The world was reloaded after a global setting was changed.

### Light halo display rules

- Each client computes and displays halos from its own active vision sources.
- A player only sees a halo if they have an active vision source: in practice, an observer Token with Vision and Infravision enabled. The GM sees no halo unless they control such an observer Token themselves.
- Range is measured from the edge of the observer Token.
- The centre of the light must be both within that range and within the observer's line of sight.
- A light marked as hidden never displays a halo.
- The halo is a disc one grid square in diameter, centred on the light, with an opacity of 0.6. It does not represent the area lit by the light.
- Elevation and scene levels are not taken into account by this detection.

Walls and doors follow Foundry's native vision checks.

## 8. Precautions and limits

- A value shown by default is not necessarily stored: for a Token, level 3 is not written until the GM edits the field.
- Opening configuration windows triggers no automatic write or migration.
- Light halos are point-like heat markers; they do not colour the whole lit area.
- The module is standalone: no third-party effects module is required for its basic operation.

