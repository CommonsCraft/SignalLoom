# Changelog

All notable changes to SignalLoom are documented in this file.

## [Unreleased]

## [0.1.1] - 2026-12-04

### Fixed
- Aligned GitHub Actions CI and GitHub Pages workflows with `pnpm` v12 and `pnpm-workspace.yaml` build permissions (removed deprecated `--allow-build=esbuild` CLI flag on CI runners).
- Added `404.html` and `sitemap.xml` generation alongside `.nojekyll` and `robots.txt` in the GitHub Pages deployment workflow.

## [0.1.0] - 2026-12-04

### Added
- Deterministic BFS signal-routing puzzle engine with channel isolation, clash detection, and bridge crossovers.
- 20 handcrafted workbench puzzles across 4 chapters plus an offline deterministic Daily Puzzle generator.
- Colorblind-safe channel shapes (`Amber ▲`, `Teal ●`, `Violet ◆`), High Contrast toggle (`H`), full keyboard navigation, undo/reset, and local progress saving.
