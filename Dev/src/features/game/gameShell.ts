// @module: signalloom.features.game.gameShell
// @purpose: Static accessible HTML workbench shell markup for SignalLoom v1.0.0.
// @depends-on: signalloom.features.game.dialogViews
// @exports: buildGameShellHtml

import { DIALOG_SHELLS_HTML } from "./dialogViews";

export function buildGameShellHtml(): string {
  return `
    <header class="game-header">
      <div class="wrap">
        <div>
          <p class="eyebrow">CommonsCraft Software · MIT · Monthly Small Game</p>
          <h1>SignalLoom</h1>
          <p class="subtitle">Route colorblind-safe signals (Amber ▲, Teal ●, Violet ◆) cleanly across 40 puzzles.</p>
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
}
