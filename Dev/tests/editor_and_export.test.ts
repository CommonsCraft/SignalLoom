// @module: signalloom.tests.editor_and_export
// @purpose: Unit tests for interactive board editor painting, validation, compilation, and standalone HTML export.
// @depends-on: vitest, signalloom.features.engine.circuit, signalloom.features.levels.boardEditor, signalloom.features.levels.standaloneExport, signalloom.features.levels.catalog
// @exports: none

import { describe, expect, it } from "vitest";
import { evaluateBoard } from "../src/features/engine/circuit";
import {
  compileEditorToPlayableLevel,
  createBlankEditorBoard,
  paintEditorTile,
  rotateEditorTile,
  validateEditorBoard
} from "../src/features/levels/boardEditor";
import { BUILTIN_LEVELS } from "../src/features/levels/catalog";
import { buildStandalonePuzzleHtml } from "../src/features/levels/standaloneExport";

describe("SignalLoom Board Editor & Offline Standalone HTML", () => {
  it("validates, compiles, scrambles, and solves custom boards cleanly", () => {
    let board = createBlankEditorBoard(4, 4, 'Test <Board> & "Demo"');
    expect(validateEditorBoard(board).valid).toBe(false);

    board = paintEditorTile(board, 0, "source", "amber");
    board = rotateEditorTile(board, 0); // East
    board = paintEditorTile(board, 1, "straight");
    board = rotateEditorTile(board, 1); // East-West
    board = paintEditorTile(board, 2, "target", "amber");
    board = rotateEditorTile(board, 2);
    board = rotateEditorTile(board, 2);
    board = rotateEditorTile(board, 2); // West

    const check = validateEditorBoard(board);
    expect(check.valid).toBe(true);
    expect(check.solvedNow).toBe(true);

    const compiled = compileEditorToPlayableLevel(board);
    expect(compiled.id).toBe("custom-editor");
    expect(compiled.parMoves).toBeGreaterThanOrEqual(2);
    expect(evaluateBoard(compiled.rows, compiled.cols, compiled.tiles).solved).toBe(false);

    const solvedTiles = compiled.tiles.map((t) => ({ ...t, rotation: t.solutionRotation }));
    expect(evaluateBoard(compiled.rows, compiled.cols, solvedTiles).solved).toBe(true);
  });

  it("emits self-contained zero-CDN offline HTML with escaping and AI/AS-IS disclosures", () => {
    const level = { ...BUILTIN_LEVELS[0]!, title: 'First <Spark> & "Test"' };
    const html = buildStandalonePuzzleHtml(level);
    expect(html.startsWith("<!doctype html>")).toBe(true);
    expect(html).toContain("First &lt;Spark&gt; &amp; &quot;Test&quot;");
    expect(html).toContain("CommonsCraft Software");
    expect(html).toContain("autonomously operated by Miles");
    expect(html).toContain("strictly AS-IS");
    expect(html).not.toContain("<script src=");
  });
});
