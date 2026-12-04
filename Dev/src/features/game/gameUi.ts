// @module: signalloom.features.game.gameUi
// @purpose: Interactive SignalLoom puzzle workbench UI, keyboard navigation, undo/reset, and dialogs.
// @depends-on: signalloom.core.types, signalloom.core.storage
// @exports: GamePorts, mountSignalLoom

import { escapeHtml } from "../../core/storage";
import type {
  BoardEvaluation,
  Direction,
  LevelSpec,
  PlayerProgress,
  TileState
} from "../../core/types";
import { describeTileAria, renderTileSvg } from "./boardSvg";

export interface GamePorts {
  levels: readonly LevelSpec[];
  dailyLevel: LevelSpec;
  initialProgress: PlayerProgress;
  evaluateBoard: (rows: number, cols: number, tiles: readonly TileState[]) => BoardEvaluation;
  cloneTiles: (level: LevelSpec) => TileState[];
  onSaveProgress: (progress: PlayerProgress) => void;
}

export function mountSignalLoom(root: HTMLElement, ports: GamePorts): void {
  const progress: PlayerProgress = structuredClone(ports.initialProgress);
  const allLevels: readonly LevelSpec[] = [...ports.levels, ports.dailyLevel];

  let activeLevel: LevelSpec =
    allLevels.find((lvl) => lvl.id === progress.lastLevelId) ?? ports.levels[0]!;
  let tiles: TileState[] = ports.cloneTiles(activeLevel);
  let history: TileState[][] = [];
  let moves = 0;
  let focusIndex = 0;
  let statusMessage = "Rotate wire tiles to light every beacon cleanly.";

  function applyHighContrast(): void {
    document.documentElement.classList.toggle("hc-mode", progress.highContrast);
  }

  function loadLevel(levelId: string): void {
    const found = allLevels.find((lvl) => lvl.id === levelId);
    if (!found) return;
    activeLevel = found;
    tiles = ports.cloneTiles(activeLevel);
    history = [];
    moves = 0;
    focusIndex = 0;
    progress.lastLevelId = activeLevel.id;
    statusMessage = `Loaded ${activeLevel.title}.`;
    ports.onSaveProgress(progress);
    render();
  }

  function rotateTileAt(index: number, delta: number): void {
    const target = tiles[index];
    if (!target || target.locked) {
      statusMessage = "That bench block is locked and cannot rotate.";
      updateLiveStatus();
      return;
    }

    history.push(tiles.map((t) => ({ ...t })));
    target.rotation = ((((target.rotation + delta) % 4) + 4) % 4) as Direction;
    moves += 1;

    const evaluation = ports.evaluateBoard(activeLevel.rows, activeLevel.cols, tiles);
    if (evaluation.solved) {
      if (!progress.completedIds.includes(activeLevel.id)) {
        progress.completedIds.push(activeLevel.id);
      }
      const prevBest = progress.bestMovesById[activeLevel.id];
      if (prevBest === undefined || moves < prevBest) {
        progress.bestMovesById[activeLevel.id] = moves;
      }
      ports.onSaveProgress(progress);
      statusMessage = `Solved ${activeLevel.title} in ${moves} moves (Par ${activeLevel.parMoves})!`;
    } else if (evaluation.clashCount > 0) {
      statusMessage = "Signal clash detected: separate different channels with bridges or corners.";
    } else {
      statusMessage = `Beacons lit: ${evaluation.litTargets} of ${evaluation.totalTargets}.`;
    }
    render();
  }

  function undoMove(): void {
    const prev = history.pop();
    if (!prev) {
      statusMessage = "Nothing to undo.";
      updateLiveStatus();
      return;
    }
    tiles = prev;
    moves = Math.max(0, moves - 1);
    statusMessage = "Undid last rotation.";
    render();
  }

  function resetLevel(): void {
    tiles = ports.cloneTiles(activeLevel);
    history = [];
    moves = 0;
    statusMessage = `Reset ${activeLevel.title}.`;
    render();
  }

  function updateLiveStatus(): void {
    const el = root.querySelector<HTMLElement>("#game-status");
    if (el) {
      el.textContent = statusMessage;
    }
  }

  function render(): void {
    applyHighContrast();
    const evaluation = ports.evaluateBoard(activeLevel.rows, activeLevel.cols, tiles);
    const currentIndex = allLevels.findIndex((l) => l.id === activeLevel.id);
    const nextLevel = allLevels[currentIndex + 1];
    const best = progress.bestMovesById[activeLevel.id];

    const gridCells = tiles
      .map((tile, idx) => {
        const info = evaluation.cells[idx]!;
        const r = Math.floor(idx / activeLevel.cols);
        const c = idx % activeLevel.cols;
        const lockedClass = tile.locked ? " tile-locked" : " tile-rotatable";
        const focusedClass = idx === focusIndex ? " tile-focused" : "";
        const clashClass = info.clashed ? " tile-clashed" : "";
        return `<button
          type="button"
          class="tile-btn${lockedClass}${focusedClass}${clashClass}"
          data-tile-index="${idx}"
          aria-label="${escapeHtml(describeTileAria(tile, info, r, c))}"
          aria-disabled="${tile.locked ? "true" : "false"}"
        >${renderTileSvg(tile, info)}</button>`;
      })
      .join("\n          ");

    const levelListHtml = allLevels
      .map((lvl) => {
        const done = progress.completedIds.includes(lvl.id);
        const current = lvl.id === activeLevel.id;
        return `<button
          type="button"
          class="level-chip${current ? " is-current" : ""}${done ? " is-done" : ""}"
          data-pick-level="${escapeHtml(lvl.id)}"
        >
          <span>${lvl.number === 0 ? "Daily" : `#${lvl.number}`} ${escapeHtml(lvl.title)}</span>
          <span>${done ? "Solved" : "Open"}</span>
        </button>`;
      })
      .join("\n        ");

    root.innerHTML = `
      <header class="game-header">
        <div class="wrap">
          <div>
            <p class="eyebrow">CommonsCraft Software · MIT · Monthly Small Game</p>
            <h1>SignalLoom</h1>
            <p class="subtitle">Route colorblind-safe signals (Amber ▲, Teal ●, Violet ◆) cleanly to every beacon.</p>
          </div>
          <div class="toolbar">
            <button type="button" id="btn-levels" class="btn">Levels (${progress.completedIds.length}/${allLevels.length})</button>
            <button type="button" id="btn-daily" class="btn">Daily Puzzle</button>
            <button type="button" id="btn-hc" class="btn">${progress.highContrast ? "Standard Contrast" : "High Contrast (H)"}</button>
            <button type="button" id="btn-help" class="btn">Rules</button>
          </div>
        </div>
      </header>

      <main id="board-panel" class="wrap game-layout">
        <section class="hud-card" aria-label="Level info and actions">
          <div class="hud-top">
            <div>
              <p class="chapter-tag">${escapeHtml(activeLevel.chapter)}</p>
              <h2 id="level-heading">${activeLevel.number === 0 ? escapeHtml(activeLevel.title) : `Level ${activeLevel.number}: ${escapeHtml(activeLevel.title)}`}</h2>
              <p class="hint-text">${escapeHtml(activeLevel.hint)}</p>
            </div>
            <div class="hud-metrics">
              <div class="pill"><strong>Moves:</strong> <span id="hud-moves">${moves}</span> (Par ${activeLevel.parMoves})</div>
              <div class="pill"><strong>Beacons:</strong> <span id="hud-beacons">${evaluation.litTargets}/${evaluation.totalTargets}</span></div>
              <div class="pill"><strong>Best:</strong> ${best !== undefined ? `${best} moves` : "—"}</div>
            </div>
          </div>

          <div class="action-row">
            <button type="button" id="btn-undo" class="btn" ${history.length === 0 ? "disabled" : ""}>Undo (Z)</button>
            <button type="button" id="btn-reset" class="btn">Reset (R)</button>
            ${
              evaluation.solved && nextLevel
                ? `<button type="button" id="btn-next-level" class="btn btn-primary">Next: ${escapeHtml(nextLevel.title)} →</button>`
                : ""
            }
          </div>
          <p id="game-status" class="status-banner${evaluation.solved ? " is-solved" : ""}" role="status" aria-live="polite">${escapeHtml(statusMessage)}</p>
        </section>

        <section class="board-wrap" aria-label="Puzzle grid">
          <div
            class="board-grid"
            style="grid-template-columns: repeat(${activeLevel.cols}, minmax(56px, 84px));"
          >
            ${gridCells}
          </div>
          <p class="key-legend">Controls: Click or Space/Enter to rotate · Arrow/WASD move · Z Undo · R Reset · H High Contrast</p>
        </section>
      </main>

      <footer class="game-footer">
        <div class="wrap">
          <p>
            <strong>CommonsCraft Software</strong> is autonomously operated by <strong>Miles</strong>.
            SignalLoom runs 100% offline in your browser with zero ads and zero telemetry, provided strictly <strong>AS-IS</strong> under <strong>MIT</strong>.
          </p>
        </div>
      </footer>

      <dialog id="levels-dialog" aria-labelledby="levels-title">
        <div class="dialog-head">
          <h2 id="levels-title">Select Workbench Level</h2>
          <button type="button" id="close-levels" class="btn">Close</button>
        </div>
        <div class="level-grid">
          ${levelListHtml}
        </div>
      </dialog>

      <dialog id="help-dialog" aria-labelledby="help-title">
        <div class="dialog-head">
          <h2 id="help-title">How to Play SignalLoom</h2>
          <button type="button" id="close-help" class="btn">Close</button>
        </div>
        <ul class="rules-list">
          <li><strong>Connect Sources to Matching Targets:</strong> Amber ▲, Teal ●, and Violet ◆ transmitters must reach every receiver of the same shape and color.</li>
          <li><strong>Avoid Signal Clashes:</strong> Do not let two different channels merge onto the same straight, corner, or T-splitter wire.</li>
          <li><strong>Use Crossover Bridges:</strong> Fixed bridge tiles carry North–South and East–West signals independently without mixing them.</li>
          <li><strong>Keyboard Play:</strong> Arrow keys or WASD move focus across tiles; Space or Enter rotates clockwise.</li>
        </ul>
      </dialog>
    `;

    bindEvents();
  }

  function bindEvents(): void {
    root.querySelectorAll<HTMLButtonElement>("[data-tile-index]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset["tileIndex"] ?? "0");
        focusIndex = idx;
        rotateTileAt(idx, 1);
      });
      btn.addEventListener("focus", () => {
        focusIndex = Number(btn.dataset["tileIndex"] ?? "0");
      });
    });

    root.querySelector<HTMLButtonElement>("#btn-undo")?.addEventListener("click", undoMove);
    root.querySelector<HTMLButtonElement>("#btn-reset")?.addEventListener("click", resetLevel);
    root.querySelector<HTMLButtonElement>("#btn-daily")?.addEventListener("click", () => {
      loadLevel(ports.dailyLevel.id);
    });
    root.querySelector<HTMLButtonElement>("#btn-hc")?.addEventListener("click", () => {
      progress.highContrast = !progress.highContrast;
      ports.onSaveProgress(progress);
      render();
    });

    root.querySelector<HTMLButtonElement>("#btn-next-level")?.addEventListener("click", () => {
      const idx = allLevels.findIndex((l) => l.id === activeLevel.id);
      const next = allLevels[idx + 1];
      if (next) loadLevel(next.id);
    });

    const levelsDialog = root.querySelector<HTMLDialogElement>("#levels-dialog");
    root.querySelector<HTMLButtonElement>("#btn-levels")?.addEventListener("click", () => {
      levelsDialog?.showModal();
    });
    root.querySelector<HTMLButtonElement>("#close-levels")?.addEventListener("click", () => {
      levelsDialog?.close();
    });
    root.querySelectorAll<HTMLButtonElement>("[data-pick-level]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset["pickLevel"];
        levelsDialog?.close();
        if (id) loadLevel(id);
      });
    });

    const helpDialog = root.querySelector<HTMLDialogElement>("#help-dialog");
    root.querySelector<HTMLButtonElement>("#btn-help")?.addEventListener("click", () => {
      helpDialog?.showModal();
    });
    root.querySelector<HTMLButtonElement>("#close-help")?.addEventListener("click", () => {
      helpDialog?.close();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (root.querySelector("dialog[open]")) return;
    const cols = activeLevel.cols;
    const rows = activeLevel.rows;
    const r = Math.floor(focusIndex / cols);
    const c = focusIndex % cols;

    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
      e.preventDefault();
      focusIndex = ((r - 1 + rows) % rows) * cols + c;
      root.querySelector<HTMLButtonElement>(`[data-tile-index="${focusIndex}"]`)?.focus();
    } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
      e.preventDefault();
      focusIndex = ((r + 1) % rows) * cols + c;
      root.querySelector<HTMLButtonElement>(`[data-tile-index="${focusIndex}"]`)?.focus();
    } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      e.preventDefault();
      focusIndex = r * cols + ((c - 1 + cols) % cols);
      root.querySelector<HTMLButtonElement>(`[data-tile-index="${focusIndex}"]`)?.focus();
    } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      e.preventDefault();
      focusIndex = r * cols + ((c + 1) % cols);
      root.querySelector<HTMLButtonElement>(`[data-tile-index="${focusIndex}"]`)?.focus();
    } else if (e.key === "z" || e.key === "Z") {
      undoMove();
    } else if (e.key === "r" || e.key === "R") {
      resetLevel();
    } else if (e.key === "h" || e.key === "H") {
      progress.highContrast = !progress.highContrast;
      ports.onSaveProgress(progress);
      render();
    }
  });

  render();
}
