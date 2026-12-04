# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.0] - 2026-12-04

### Added

- First version of the Spritmonitor integration: one device per vehicle (average consumption, distance driven, fuel bought), read from the Spritmonitor cloud API.
- `fueling_recorded` scene trigger, `refresh_vehicles` scene action and `vehicles_overview` dashboard widget.
- "Test the connection" button in the Configuration screen.
- Documentation and manifest texts in English, French, German and Spanish.

### Changed

- `@gladysassistant/integration-sdk` checked against the latest version (0.16.1).

### Removed

- The template demo devices, the Open-Meteo example, and their manifest entries, tests and documentation.

[Unreleased]: https://github.com/gboulvin/gladys-spritmonitor/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/gboulvin/gladys-spritmonitor/releases/tag/v1.1.0
