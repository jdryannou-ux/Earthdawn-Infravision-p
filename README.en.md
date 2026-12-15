# Earthdawn Infravision

Thermal infravision module for **Earthdawn 4e** on **Foundry Virtual Tabletop V14**.

Version **1.1.0** adds support for heat sources carried by Tokens and by Ambient Lights. It relies on Foundry's native vision mechanisms to decide what an observer can detect.

*French version: [README.md](README.md)*

## Features

- **Infravision**: a detection mode that can be enabled on a Token in its Vision tab.
- **Heat sources — Tokens**: Tokens emit heat by default; only the explicit boolean value `heatSource: false` excludes them.
- **Heat levels**: seven levels, from 0 to 6, with a dedicated colour palette.
- **Heat sources — Ambient Lights**: a light is cold by default; the GM can enable its emission and choose a level.
- **Global settings**: independent switches for Token sources and for Ambient Light sources.
- **Line of sight**: detection follows Foundry's native vision checks, including walls and doors.

## Light halo display

Halos are point-like heat markers; they do not represent the whole lit area.

- Each client computes halos from its own active vision sources.
- A player needs an observer Token with Vision and Infravision enabled.
- The GM must control an observer Token to see halos.
- The centre of the light must be within the observer's range and line of sight.
- Hidden lights produce no halo.
- The halo is a disc one grid square in diameter.
- Elevation and scene levels are not taken into account for this check.

## Compatibility

- Foundry Virtual Tabletop: **V14** (verified on **14.371**).
- System: **official Earthdawn 4e** (`ed4e`).
- No third-party effects module is required for basic operation.

## Installation

### Installation using the manifest (recommended)

In Foundry VTT, open **Add-on Modules → Install Module**, paste the following URL into the Manifest URL field, and install:

`https://raw.githubusercontent.com/jdryannou-ux/Earthdawn-Infravision-p/main/module.json`

### Manual installation

Download the **[v1.1.0 release archive](https://github.com/jdryannou-ux/Earthdawn-Infravision-p/releases/tag/v1.1.0)**. Keep the `earthdawn-infravision` folder directly inside `Data/modules/`, with `module.json` at the root of that folder. Then enable the module in your Foundry world.

## Documentation

- [GM guide](docs/wiki/GUIDE-MJ.en.md)
- [Changelog](CHANGELOG.en.md)

## License

This project is distributed under the MIT license. See [LICENSE](LICENSE).
