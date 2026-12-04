# SignalLoom — System Architecture

- **Composition Root:** `Dev/src/main.ts` wires storage, circuit engine, and level catalog into `mountSignalLoom`.
- **Core Layer (`Dev/src/core/`):** Puzzle types (`types.ts`) and localStorage persistence (`storage.ts`).
- **Feature Slices (`Dev/src/features/`):** `engine/` (pure BFS evaluator), `levels/` (blueprints + seeded daily generator), and `game/` (SVG renderer + UI).
