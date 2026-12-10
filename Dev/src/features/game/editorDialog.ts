// @module: signalloom.features.game.editorDialog
// @purpose: DOM controller for SignalLoom interactive board editor dialog, live validation, and standalone HTML export.
// @depends-on: signalloom.core.types, signalloom.core.storage, signalloom.features.engine.circuit, signalloom.features.game.boardSvg, signalloom.features.levels.boardEditor
// @exports: EditorDialogDeps, wireEditorDialog

import { escapeHtml } from "../../core/storage";
import type { ChannelId, LevelSpec, TileKind } from "../../core/types";
import { evaluateBoard } from "../engine/circuit";
import {
  compileEditorToPlayableLevel,
  createBlankEditorBoard,
  paintEditorTile,
  rotateEditorTile,
  validateEditorBoard
} from "../levels/boardEditor";
import { describeTileAria, renderTileSvg } from "./boardSvg";

export interface EditorDialogDeps {
  root: HTMLElement;
  onPlayLevel: (level: LevelSpec) => void;
  onExportStandalone: (level: LevelSpec) => void;
}

export function wireEditorDialog(deps: EditorDialogDeps): { open: () => void } {
  const el = <T extends HTMLElement>(id: string): T => deps.root.querySelector<T>(`#${id}`)!;
  const dialog = el<HTMLDialogElement>("editor-dialog");
  const titleInput = el<HTMLInputElement>("editor-board-title");
  const sizeSelect = el<HTMLSelectElement>("editor-grid-size");
  const channelSelect = el<HTMLSelectElement>("editor-channel");
  const gridEl = el("editor-grid");
  const statusEl = el("editor-validation");
  const playBtn = el<HTMLButtonElement>("btn-editor-play");
  const exportBtn = el<HTMLButtonElement>("btn-editor-html");

  let board = createBlankEditorBoard(4, 4, "Workbench Custom");
  let activeBrush: TileKind = "source";
  let selectedIdx = 0;

  function render(): void {
    const evalRes = evaluateBoard(board.rows, board.cols, board.tiles);
    const val = validateEditorBoard(board);
    statusEl.textContent = val.message;
    statusEl.classList.toggle("is-solved", val.valid);
    playBtn.disabled = !val.valid;
    exportBtn.disabled = !val.valid;

    gridEl.style.gridTemplateColumns = `repeat(${board.cols}, minmax(44px, 64px))`;
    gridEl.innerHTML = board.tiles
      .map((tile, idx) => {
        const info = evalRes.cells[idx]!;
        const r = Math.floor(idx / board.cols);
        const c = idx % board.cols;
        const sel = idx === selectedIdx ? " tile-focused" : "";
        return `<button type="button" class="editor-tile${sel}" data-editor-idx="${idx}" aria-label="${escapeHtml(describeTileAria(tile, info, r, c))}">${renderTileSvg(tile, info)}</button>`;
      })
      .join("\n");

    gridEl.querySelectorAll<HTMLButtonElement>("[data-editor-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset["editorIdx"] ?? "0");
        selectedIdx = idx;
        const ch = (channelSelect.value || "amber") as ChannelId;
        board = paintEditorTile(board, idx, activeBrush, ch);
        render();
      });
      btn.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        const idx = Number(btn.dataset["editorIdx"] ?? "0");
        selectedIdx = idx;
        board = rotateEditorTile(board, idx);
        render();
      });
    });
  }

  deps.root.querySelectorAll<HTMLButtonElement>("[data-brush]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeBrush = (btn.dataset["brush"] ?? "empty") as TileKind;
      deps.root.querySelectorAll("[data-brush]").forEach((b) => b.classList.remove("is-brush"));
      btn.classList.add("is-brush");
    });
  });

  titleInput.addEventListener("input", () => {
    board.title = titleInput.value;
  });

  sizeSelect.addEventListener("change", () => {
    const n = Number(sizeSelect.value) || 4;
    board = createBlankEditorBoard(n, n, titleInput.value);
    selectedIdx = 0;
    render();
  });

  el("btn-editor-clear").addEventListener("click", () => {
    board = createBlankEditorBoard(board.rows, board.cols, titleInput.value);
    selectedIdx = 0;
    render();
  });

  el("btn-editor-rotate").addEventListener("click", () => {
    board = rotateEditorTile(board, selectedIdx);
    render();
  });

  playBtn.addEventListener("click", () => {
    const compiled = compileEditorToPlayableLevel({ ...board, title: titleInput.value });
    dialog.close();
    deps.onPlayLevel(compiled);
  });

  exportBtn.addEventListener("click", () => {
    const compiled = compileEditorToPlayableLevel({ ...board, title: titleInput.value });
    deps.onExportStandalone(compiled);
  });

  el("close-editor").addEventListener("click", () => dialog.close());

  return {
    open: () => {
      render();
      dialog.showModal();
    }
  };
}
