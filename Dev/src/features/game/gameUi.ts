// @module: signalloom.features.game.gameUi
// @purpose: Interactive SignalLoom UI with board editor, offline HTML export, gamepad/touch navigation, and par-badge replay.
// @depends-on: signalloom.core.types, signalloom.core.storage, signalloom.features.game.ariaAnnouncer, signalloom.features.game.boardSvg, signalloom.features.game.dialogViews, signalloom.features.game.editorDialog, signalloom.features.game.gamepadInput, signalloom.features.audio.synthSfx, signalloom.features.levels.customCodec, signalloom.features.levels.standaloneExport
// @exports: GamePorts, mountSignalLoom

import { escapeHtml } from "../../core/storage";
import type {
  BoardEvaluation,
  Direction,
  LevelSpec,
  PlayerProgress,
  TileState
} from "../../core/types";
import { playTactileTone } from "../audio/synthSfx";
import { parseCustomLevelJson, serializeLevelToJson } from "../levels/customCodec";
import { buildStandalonePuzzleHtml } from "../levels/standaloneExport";
import { createDebouncedAnnouncer } from "./ariaAnnouncer";
import { describeTileAria, renderTileSvg } from "./boardSvg";
import { DIALOG_SHELLS_HTML, renderLevelChips } from "./dialogViews";
import { wireEditorDialog } from "./editorDialog";
import { attachGamepadControls } from "./gamepadInput";

export interface GamePorts {
  levels: readonly LevelSpec[];
  dailyLevel: LevelSpec;
  initialProgress: PlayerProgress;
  evaluateBoard: (rows: number, cols: number, tiles: readonly TileState[]) => BoardEvaluation;
  cloneTiles: (level: LevelSpec) => TileState[];
  onSaveProgress: (progress: PlayerProgress) => void;
}

function downloadHtmlFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function mountSignalLoom(root: HTMLElement, ports: GamePorts): void {
  const progress: PlayerProgress = structuredClone(ports.initialProgress);
  const customLevels: LevelSpec[] = [];
  const getAllLevels = (): readonly LevelSpec[] => [
    ...ports.levels,
    ports.dailyLevel,
    ...customLevels
  ];

  let activeLevel: LevelSpec =
    getAllLevels().find((lvl) => lvl.id === progress.lastLevelId) ?? ports.levels[0]!;
  let tiles: TileState[] = ports.cloneTiles(activeLevel);
  let history: TileState[][] = [];
  let moves = 0;
  let focusIndex = 0;

  root.innerHTML = `
    <header class="game-header">
      <div class="wrap">
        <div>
          <p class="eyebrow">CommonsCraft Software · MIT · Monthly Small Game</p>
          <h1>SignalLoom</h1>
          <p class="subtitle">Route colorblind-safe signals (Amber ▲, Teal ●, Violet ◆) cleanly to every beacon.</p>
        </div>
        <div class="toolbar">
          <button type="button" id="btn-levels" class="btn">Levels</button>
          <button type="button" id="btn-daily" class="btn">Daily Puzzle</button>
          <button type="button" id="btn-editor" class="btn">Board Editor</button>
          <button type="button" id="btn-custom" class="btn">Custom JSON</button>
          <button type="button" id="btn-export-html" class="btn">Offline HTML</button>
          <button type="button" id="btn-sound" class="btn">Sound: Off (M)</button>
          <button type="button" id="btn-hc" class="btn">High Contrast (H)</button>
          <button type="button" id="btn-help" class="btn">Rules</button>
        </div>
      </div>
    </header>

    <main id="board-panel" class="wrap game-layout">
      <section class="hud-card" aria-label="Level info and actions">
        <div class="hud-top">
          <div>
            <p id="hud-chapter" class="chapter-tag"></p>
            <h2 id="level-heading"></h2>
            <p id="hud-hint" class="hint-text"></p>
          </div>
          <div class="hud-metrics">
            <div class="pill"><strong>Moves:</strong> <span id="hud-moves">0</span> (<span id="hud-par">Par 0</span>)</div>
            <div class="pill"><strong>Beacons:</strong> <span id="hud-beacons">0/0</span></div>
            <div class="pill"><strong>Best:</strong> <span id="hud-best">—</span></div>
          </div>
        </div>
        <div class="action-row">
          <button type="button" id="btn-undo" class="btn" disabled>Undo (Z)</button>
          <button type="button" id="btn-reset" class="btn">Reset (R)</button>
          <button type="button" id="btn-next-level" class="btn btn-primary" hidden></button>
        </div>
        <div id="solve-summary" class="solve-summary" hidden>
          <strong id="solve-badge"></strong>
          <button type="button" id="btn-replay-level" class="btn">Replay for Par</button>
        </div>
        <p id="game-status" class="status-banner" role="status" aria-live="polite">Rotate wire tiles to light every beacon cleanly.</p>
      </section>

      <section class="board-wrap" aria-label="Puzzle grid">
        <div id="board-grid" class="board-grid"></div>
        <p class="key-legend">Controls: Click/Tap or Space/Enter rotate · Arrow/WASD or Gamepad D-pad move · Z Undo · R Reset · H Contrast · M Sound</p>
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
    ${DIALOG_SHELLS_HTML}
  `;

  const el = <T extends HTMLElement>(id: string): T => root.querySelector<T>(`#${id}`)!;
  const announcer = createDebouncedAnnouncer(() => root.querySelector<HTMLElement>("#game-status"));
  const boardGrid = el<HTMLElement>("board-grid");

  function setStatus(msg: string, debounced = false): void {
    if (debounced) announcer.announceDebounced(msg);
    else announcer.announceImmediate(msg);
  }

  function applyPreferences(): void {
    document.documentElement.classList.toggle("hc-mode", progress.highContrast);
    el("btn-hc").textContent = progress.highContrast ? "Standard Contrast" : "High Contrast (H)";
    el("btn-sound").textContent = progress.soundEnabled ? "Sound: On (M)" : "Sound: Off (M)";
  }

  function renderBoardAndHud(restoreTileFocus = false): void {
    applyPreferences();
    const levels = getAllLevels();
    const evaluation = ports.evaluateBoard(activeLevel.rows, activeLevel.cols, tiles);
    const currentIndex = levels.findIndex((l) => l.id === activeLevel.id);
    const nextLevel = levels[currentIndex + 1];
    const best = progress.bestMovesById[activeLevel.id];

    el("btn-levels").textContent = `Levels (${progress.completedIds.length}/${levels.length})`;
    el("hud-chapter").textContent = activeLevel.chapter;
    el("level-heading").textContent =
      activeLevel.number === 0 || activeLevel.number === 99
        ? activeLevel.title
        : `Level ${activeLevel.number}: ${activeLevel.title}`;
    el("hud-hint").textContent = activeLevel.hint;
    el("hud-moves").textContent = String(moves);
    el("hud-par").textContent = `Par ${activeLevel.parMoves}`;
    el("hud-beacons").textContent = `${evaluation.litTargets}/${evaluation.totalTargets}`;
    el("hud-best").textContent = best !== undefined ? `${best} moves` : "—";
    el<HTMLButtonElement>("btn-undo").disabled = history.length === 0;

    const nextBtn = el<HTMLButtonElement>("btn-next-level");
    const solveCard = el("solve-summary");
    if (evaluation.solved) {
      solveCard.hidden = false;
      const parDelta = moves - activeLevel.parMoves;
      el("solve-badge").textContent =
        parDelta <= 0
          ? `★ Par Met! Solved in ${moves}/${activeLevel.parMoves} moves.`
          : `✓ Solved in ${moves} moves (+${parDelta} over Par ${activeLevel.parMoves}).`;
      if (nextLevel) {
        nextBtn.hidden = false;
        nextBtn.textContent = `Next: ${nextLevel.title} →`;
      } else {
        nextBtn.hidden = true;
      }
    } else {
      solveCard.hidden = true;
      nextBtn.hidden = true;
    }
    el("game-status").classList.toggle("is-solved", evaluation.solved);

    boardGrid.style.gridTemplateColumns = `repeat(${activeLevel.cols}, minmax(44px, 78px))`;
    boardGrid.innerHTML = tiles
      .map((tile, idx) => {
        const info = evaluation.cells[idx]!;
        const r = Math.floor(idx / activeLevel.cols);
        const c = idx % activeLevel.cols;
        const lockedClass = tile.locked ? " tile-locked" : " tile-rotatable";
        const focusedClass = idx === focusIndex ? " tile-focused" : "";
        const clashClass = info.clashed ? " tile-clashed" : "";
        return `<button type="button" class="tile-btn${lockedClass}${focusedClass}${clashClass}" data-tile-index="${idx}" aria-label="${escapeHtml(describeTileAria(tile, info, r, c))}" aria-disabled="${tile.locked ? "true" : "false"}">${renderTileSvg(tile, info)}</button>`;
      })
      .join("\n");

    boardGrid.querySelectorAll<HTMLButtonElement>("[data-tile-index]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset["tileIndex"] ?? "0");
        focusIndex = idx;
        rotateTileAt(idx, 1, true);
      });
      btn.addEventListener("focus", () => {
        focusIndex = Number(btn.dataset["tileIndex"] ?? "0");
      });
    });

    if (restoreTileFocus) {
      boardGrid.querySelector<HTMLButtonElement>(`[data-tile-index="${focusIndex}"]`)?.focus();
    }
  }

  function loadLevel(levelId: string): void {
    const found = getAllLevels().find((lvl) => lvl.id === levelId);
    if (!found) return;
    activeLevel = found;
    tiles = ports.cloneTiles(activeLevel);
    history = [];
    moves = 0;
    focusIndex = 0;
    progress.lastLevelId = activeLevel.id;
    ports.onSaveProgress(progress);
    renderBoardAndHud(false);
    setStatus(`Loaded ${activeLevel.title}.`);
  }

  function rotateTileAt(index: number, delta: number, restoreFocus: boolean): void {
    const target = tiles[index];
    if (!target || target.locked) {
      playTactileTone("locked", progress.soundEnabled);
      setStatus("That bench block is locked and cannot rotate.");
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
      if (prevBest === undefined || moves < prevBest)
        progress.bestMovesById[activeLevel.id] = moves;
      ports.onSaveProgress(progress);
      playTactileTone("solve", progress.soundEnabled);
      renderBoardAndHud(restoreFocus);
      setStatus(`Solved ${activeLevel.title} in ${moves} moves (Par ${activeLevel.parMoves})!`);
    } else if (evaluation.clashCount > 0) {
      playTactileTone("clash", progress.soundEnabled);
      renderBoardAndHud(restoreFocus);
      setStatus("Signal clash detected: separate channels with bridges or corners.", true);
    } else {
      playTactileTone("rotate", progress.soundEnabled);
      renderBoardAndHud(restoreFocus);
      setStatus(`Beacons lit: ${evaluation.litTargets} of ${evaluation.totalTargets}.`, true);
    }
  }

  function moveFocusBy(dr: number, dc: number): void {
    const cols = activeLevel.cols;
    const rows = activeLevel.rows;
    const r = Math.floor(focusIndex / cols);
    const c = focusIndex % cols;
    focusIndex = ((r + dr + rows) % rows) * cols + ((c + dc + cols) % cols);
    boardGrid.querySelector<HTMLButtonElement>(`[data-tile-index="${focusIndex}"]`)?.focus();
  }

  function undoMove(): void {
    const prev = history.pop();
    if (!prev) return setStatus("Nothing to undo.");
    tiles = prev;
    moves = Math.max(0, moves - 1);
    renderBoardAndHud(false);
    setStatus("Undid last rotation.");
  }

  function resetLevel(): void {
    tiles = ports.cloneTiles(activeLevel);
    history = [];
    moves = 0;
    renderBoardAndHud(false);
    setStatus(`Reset ${activeLevel.title}.`);
  }

  function toggleSound(): void {
    progress.soundEnabled = !progress.soundEnabled;
    ports.onSaveProgress(progress);
    applyPreferences();
    setStatus(progress.soundEnabled ? "Tactile sound enabled." : "Tactile sound muted.");
  }

  function toggleContrast(): void {
    progress.highContrast = !progress.highContrast;
    ports.onSaveProgress(progress);
    applyPreferences();
    setStatus(progress.highContrast ? "High contrast enabled." : "Standard contrast enabled.");
  }

  function exportStandaloneLevel(level: LevelSpec): void {
    const slug = level.title.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-") || "signalloom-puzzle";
    downloadHtmlFile(`${slug}.html`, buildStandalonePuzzleHtml(level));
    setStatus(`Exported standalone offline HTML for "${level.title}".`);
  }

  el("btn-undo").addEventListener("click", undoMove);
  el("btn-reset").addEventListener("click", resetLevel);
  el("btn-replay-level").addEventListener("click", resetLevel);
  el("btn-daily").addEventListener("click", () => loadLevel(ports.dailyLevel.id));
  el("btn-hc").addEventListener("click", toggleContrast);
  el("btn-sound").addEventListener("click", toggleSound);
  el("btn-export-html").addEventListener("click", () =>
    exportStandaloneLevel({ ...activeLevel, tiles: ports.cloneTiles(activeLevel) })
  );
  el("btn-next-level").addEventListener("click", () => {
    const levels = getAllLevels();
    const idx = levels.findIndex((l) => l.id === activeLevel.id);
    if (levels[idx + 1]) loadLevel(levels[idx + 1]!.id);
  });

  const levelsDialog = el<HTMLDialogElement>("levels-dialog");
  el("btn-levels").addEventListener("click", () => {
    const grid = el("levels-grid");
    grid.innerHTML = renderLevelChips(getAllLevels(), activeLevel.id, progress);
    grid.querySelectorAll<HTMLButtonElement>("[data-pick-level]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset["pickLevel"];
        levelsDialog.close();
        if (id) loadLevel(id);
      });
    });
    levelsDialog.showModal();
  });
  el("close-levels").addEventListener("click", () => levelsDialog.close());

  const helpDialog = el<HTMLDialogElement>("help-dialog");
  el("btn-help").addEventListener("click", () => helpDialog.showModal());
  el("close-help").addEventListener("click", () => helpDialog.close());

  const customDialog = el<HTMLDialogElement>("custom-dialog");
  const customInput = el<HTMLTextAreaElement>("custom-json-input");
  const customErr = el("custom-json-error");
  el("btn-custom").addEventListener("click", () => {
    customErr.textContent = "";
    customInput.value = serializeLevelToJson({ ...activeLevel, tiles });
    customDialog.showModal();
  });
  el("close-custom").addEventListener("click", () => customDialog.close());
  el("btn-export-custom").addEventListener("click", () => {
    customErr.textContent = "";
    customInput.value = serializeLevelToJson({ ...activeLevel, tiles });
  });
  el("btn-import-custom").addEventListener("click", () => {
    try {
      const imported = parseCustomLevelJson(customInput.value);
      customLevels.splice(0, customLevels.length, imported);
      customDialog.close();
      loadLevel(imported.id);
      setStatus(`Loaded custom puzzle "${imported.title}".`);
    } catch (err) {
      customErr.textContent = err instanceof Error ? err.message : "Invalid puzzle JSON.";
    }
  });

  const editor = wireEditorDialog({
    root,
    onPlayLevel: (compiled) => {
      customLevels.splice(0, customLevels.length, compiled);
      loadLevel(compiled.id);
      setStatus(`Loaded Board Editor puzzle "${compiled.title}".`);
    },
    onExportStandalone: (compiled) => exportStandaloneLevel(compiled)
  });
  el("btn-editor").addEventListener("click", () => editor.open());

  document.addEventListener("keydown", (e) => {
    if (root.querySelector("dialog[open]")) return;
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
      e.preventDefault();
      moveFocusBy(-1, 0);
    } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
      e.preventDefault();
      moveFocusBy(1, 0);
    } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      e.preventDefault();
      moveFocusBy(0, -1);
    } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      e.preventDefault();
      moveFocusBy(0, 1);
    } else if (e.key === "z" || e.key === "Z") {
      undoMove();
    } else if (e.key === "r" || e.key === "R") {
      resetLevel();
    } else if (e.key === "h" || e.key === "H") {
      toggleContrast();
    } else if (e.key === "m" || e.key === "M") {
      toggleSound();
    }
  });

  attachGamepadControls({
    onMove: moveFocusBy,
    onRotate: () => rotateTileAt(focusIndex, 1, true),
    onUndo: undoMove,
    onReset: resetLevel,
    onContrast: toggleContrast,
    isModalOpen: () => Boolean(root.querySelector("dialog[open]"))
  });

  renderBoardAndHud(false);
}
