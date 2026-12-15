# Changelog

*French version: [CHANGELOG.md](CHANGELOG.md)*

This log describes versions intended for public distribution. Internal prototypes and validation steps are not listed here.

## 1.1.0 — initial version

- Added the Infravision thermal detection mode for observer Tokens.
- Support for heat sources carried by Tokens, which emit by default unless explicitly excluded.
- Seven-level thermal palette, from 0 to 6.
- Added thermal configuration for Ambient Lights in their native Foundry window; lights are cold by default.
- Added independent global settings for Token and Ambient Light heat sources.
- Display of thermal markers for detectable lights, according to the observer's active vision sources, range and line of sight.
- Respect for Foundry's native vision checks, including walls and doors.
- No dependency on a third-party effects module for basic operation.

### Compatibility

- Foundry Virtual Tabletop V14 (verified on 14.371).
- Official Earthdawn 4e system (`ed4e`).

### Known limits

- For light halos, the centre of the light must be within the observer's range and line of sight.
- Hidden lights produce no halo.
- The halo is a point-like marker one grid square in diameter; it does not represent the whole lit area.
- Elevation and scene levels are not taken into account for this check.
