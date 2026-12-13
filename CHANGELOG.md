# Changelog

All notable changes to SignalLoom are documented in this file.

## [Unreleased]

## [1.0.0] - 2026-12-13

### Added
- **40-Puzzle Complete Campaign Arc (`catalogFinale.ts`):** Added 10 finale puzzles across Chapters 7–8 (*Signal Weaves* & *Master Workbench*, `Levels 31–40`, culminating in *Grand Signal Loom*), verified achievable against `parMoves`.
- **Chapter-Grouped Level Selector & Campaign Progress (`dialogViews.ts`, `gameUi.ts`):** Grouped level chips under chapter headings with live `X/40` completion and `★ Par` counter.

### Fixed
- **Symmetric Straight-Tile Blueprint Scrambling (`catalog.ts`):** Applied odd rotation offsets (`+1` / `+3`) to straight wires in campaign blueprints so procedural starts never align 180° pre-solved.

### Changed
- **Workspace Hygiene (`/clean` -- 2026-12-13)**: created version snapshot SignalLoom-v0.3.0-2026-12-13.7z.
## [0.3.0] - 2026-12-10

### Added
- Interactive **Board Editor** modal (`4x4`–`6x6`, tile palette, channel picker, live solver validator, deterministic scrambler) in `boardEditor.ts` and `editorDialog.ts`.
- **Single-File Offline HTML Export** (`standaloneExport.ts`) emitting zero-CDN playable HTML snapshots with full AI/AS-IS footer.
- Event-gated **Web Gamepad** navigation (`gamepadInput.ts`), responsive multi-aspect/touch tile sizing, **Par-Badge Replay Summary**, and offline PWA manifest/service worker.

## [0.2.0] - 2026-12-07

### Added
- Directional **Prism Shifter** tile cycling incoming channels (`Amber -> Teal -> Violet -> Amber`) cleanly without back-feed (`circuit.ts`, `boardSvg.ts`).
- 10 new handcrafted levels across Chapters 5–6 (*Prism Shifters* & *Grand Circuits*, `Levels 21–30` in `catalogExtra.ts`).
- Optional Web Audio synthesized tactile audio cues (`synthSfx.ts`, muted by default, toggle via `M`).
- Validated custom puzzle JSON export and import dialog (`customCodec.ts`, `dialogViews.ts`).

### Fixed
- Preserved tile keyboard focus across rotations and replaced full-root `innerHTML` wiping with a persistent debounced `aria-live` status banner (`gameUi.ts`, `ariaAnnouncer.ts`).

## [0.1.1] - 2026-12-04

### Fixed
- Aligned GitHub Actions CI/Pages workflows with `pnpm` v12 and generated `404.html` and `sitemap.xml`.

## [0.1.0] - 2026-12-04

### Added
- Initial playable vertical slice: 20 handcrafted levels, Daily Workbench puzzle, colorblind-safe badges, High Contrast mode, and full keyboard play.
