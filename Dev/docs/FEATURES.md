# SignalLoom — Feature Ledger & Code Map

**Synced Version:** `0.2.0` (`2026-12-07`)

| Feature | Status | Version Added | Primary Code Location | 1-Line Summary |
| :--- | :--- | :--- | :--- | :--- |
| Deterministic Circuit & Prism Solver | Shipped | `0.2.0` | `Dev/src/features/engine/circuit.ts` | BFS signal routing, bridge isolation, directional Prism Shifters, and clash checks |
| 30 Handcrafted Levels + Daily | Shipped | `0.2.0` | `Dev/src/features/levels/catalog*.ts` | 6 progressive chapters including Prism Shifters plus offline Daily Puzzle |
| Custom Puzzle JSON Codec | Shipped | `0.2.0` | `Dev/src/features/levels/customCodec.ts` | Validated offline JSON export and import for sharing community boards |
| Colorblind-Safe SVG Board | Shipped | `0.2.0` | `Dev/src/features/game/boardSvg.ts` | Distinct ▲/●/◆ badges, directional prism chevrons, and High Contrast theme |
| Optional Web Audio Tactile SFX | Shipped | `0.2.0` | `Dev/src/features/audio/synthSfx.ts` | Muted-by-default synthesized click, clash, and solve tones (`M` toggle) |
| Keyboard-First UI & Persistent Live Status | Shipped | `0.2.0` | `Dev/src/features/game/gameUi.ts` | Focus-preserving tile grid, undo/reset, dialogs, and debounced `aria-live` |
