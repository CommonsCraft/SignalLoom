// @module: signalloom.main
// @purpose: Composition root wiring circuit engine, level catalog, local storage, and UI.
// @depends-on: signalloom.core.storage, signalloom.features.engine.circuit, signalloom.features.levels.catalog, signalloom.features.game.gameUi
// @exports: none

import "./styles/main.css";
import { registerOfflineSw } from "./core/pwaRegister";
import { loadProgress, saveProgress } from "./core/storage";
import { evaluateBoard } from "./features/engine/circuit";
import { mountSignalLoom } from "./features/game/gameUi";
import {
  BUILTIN_LEVELS,
  createDailyLevel,
  getInitialTilesForLevel
} from "./features/levels/catalog";

const appRoot = document.querySelector<HTMLElement>("#app");
if (appRoot) {
  const storage = typeof window !== "undefined" ? window.localStorage : null;
  const today = new Date().toISOString().slice(0, 10);

  mountSignalLoom(appRoot, {
    levels: BUILTIN_LEVELS,
    dailyLevel: createDailyLevel(today),
    initialProgress: loadProgress(storage),
    evaluateBoard,
    cloneTiles: getInitialTilesForLevel,
    onSaveProgress: (progress) => {
      saveProgress(storage, progress);
    }
  });
  registerOfflineSw();
}
