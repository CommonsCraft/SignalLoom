// @module: signalloom.features.game.boardSvg
// @purpose: Colorblind-safe SVG tile renderer with shape badges for Amber, Teal, Violet, and Prism Shifters.
// @depends-on: signalloom.core.types
// @exports: renderTileSvg, describeTileAria, channelBadgeLabel

import type { CellSignalInfo, ChannelId, Direction, TileState } from "../../core/types";

const CHANNEL_COLOR: Readonly<Record<ChannelId, string>> = {
  amber: "#d97706",
  teal: "#0f766e",
  violet: "#6d28d9"
};

const CHANNEL_GLYPH: Readonly<Record<ChannelId, string>> = {
  amber: "▲",
  teal: "●",
  violet: "◆"
};

function portCoords(dir: Direction): { x: number; y: number } {
  switch (dir) {
    case 0:
      return { x: 50, y: 0 };
    case 1:
      return { x: 100, y: 50 };
    case 2:
      return { x: 50, y: 100 };
    case 3:
      return { x: 0, y: 50 };
  }
}

function strokeForChannels(channels: readonly ChannelId[], clashed: boolean): string {
  if (clashed) return "#b91c1c";
  if (channels.length === 1) return CHANNEL_COLOR[channels[0]!];
  return "#64748b";
}

function badgeShape(channel: ChannelId, cx: number, cy: number, lit: boolean): string {
  const color = CHANNEL_COLOR[channel];
  const fill = lit ? color : "#ffffff";
  if (channel === "amber") {
    return `<polygon points="${cx},${cy - 15} ${cx + 15},${cy + 13} ${cx - 15},${cy + 13}" fill="${fill}" stroke="${color}" stroke-width="4" />`;
  }
  if (channel === "teal") {
    return `<circle cx="${cx}" cy="${cy}" r="14" fill="${fill}" stroke="${color}" stroke-width="4" />`;
  }
  return `<polygon points="${cx},${cy - 16} ${cx + 16},${cy} ${cx},${cy + 16} ${cx - 16},${cy}" fill="${fill}" stroke="${color}" stroke-width="4" />`;
}

export function describeTileAria(
  tile: TileState,
  info: CellSignalInfo,
  row: number,
  col: number
): string {
  const pos = `Row ${row + 1} Column ${col + 1}`;
  if (tile.kind === "empty") return `${pos}: Empty bench`;
  if (tile.kind === "wall") return `${pos}: Stone spacer block`;
  if (tile.kind === "source") return `${pos}: ${tile.channel ?? "amber"} source transmitter`;
  if (tile.kind === "target") {
    const lit = info.powered && !info.clashed && info.nsChannels.includes(tile.channel ?? "amber");
    return `${pos}: ${tile.channel ?? "amber"} target receiver, ${lit ? "powered" : "unlit"}`;
  }
  if (tile.kind === "cross") return `${pos}: Fixed crossover bridge`;
  const dirLabel = ["North", "East", "South", "West"][tile.rotation] ?? "North";
  const clashNote = info.clashed ? ", signal clash" : "";
  if (tile.kind === "shift") {
    return `${pos}: Rotatable prism shifter pointing ${dirLabel}${clashNote}`;
  }
  return `${pos}: Rotatable ${tile.kind} facing ${dirLabel}${clashNote}`;
}

export function renderTileSvg(tile: TileState, info: CellSignalInfo): string {
  if (tile.kind === "empty") {
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="3" fill="#cbd5e1" /></svg>';
  }
  if (tile.kind === "wall") {
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="14" y="14" width="72" height="72" rx="10" fill="#475569" stroke="#334155" stroke-width="4" /></svg>';
  }
  if (tile.kind === "cross") {
    const nsColor = strokeForChannels(info.nsChannels, false);
    const ewColor = strokeForChannels(info.ewChannels, false);
    return `
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <line x1="50" y1="0" x2="50" y2="100" stroke="${nsColor}" stroke-width="11" stroke-linecap="round" />
        <rect x="34" y="34" width="32" height="32" rx="6" fill="#f8fafc" stroke="#94a3b8" stroke-width="3" />
        <line x1="0" y1="50" x2="100" y2="50" stroke="${ewColor}" stroke-width="11" stroke-linecap="round" />
      </svg>
    `;
  }
  if (tile.kind === "shift") {
    const inPort = portCoords(((tile.rotation + 2) % 4) as Direction);
    const outPort = portCoords(tile.rotation);
    const inColor = strokeForChannels(info.nsChannels, info.clashed);
    const outColor = strokeForChannels(info.ewChannels, info.clashed);
    const deg = tile.rotation * 90;
    return `
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <line x1="50" y1="50" x2="${inPort.x}" y2="${inPort.y}" stroke="${inColor}" stroke-width="12" stroke-linecap="round" />
        <line x1="50" y1="50" x2="${outPort.x}" y2="${outPort.y}" stroke="${outColor}" stroke-width="12" stroke-linecap="round" />
        <g transform="rotate(${deg} 50 50)">
          <polygon points="50,27 71,65 50,55 29,65" fill="#f8fafc" stroke="${outColor}" stroke-width="4" stroke-linejoin="round" />
        </g>
      </svg>
    `;
  }

  const wireColor = strokeForChannels(info.nsChannels, info.clashed);
  const dirs: Direction[] =
    tile.kind === "source" || tile.kind === "target"
      ? [tile.rotation]
      : tile.kind === "straight"
        ? [tile.rotation, ((tile.rotation + 2) % 4) as Direction]
        : tile.kind === "corner"
          ? [tile.rotation, ((tile.rotation + 1) % 4) as Direction]
          : [
              tile.rotation,
              ((tile.rotation + 1) % 4) as Direction,
              ((tile.rotation + 2) % 4) as Direction
            ];

  const lines = dirs
    .map((d) => {
      const p = portCoords(d);
      return `<line x1="50" y1="50" x2="${p.x}" y2="${p.y}" stroke="${wireColor}" stroke-width="12" stroke-linecap="round" />`;
    })
    .join("");

  let centerMark =
    '<circle cx="50" cy="50" r="9" fill="#f8fafc" stroke="#475569" stroke-width="3" />';
  if ((tile.kind === "source" || tile.kind === "target") && tile.channel) {
    const lit =
      tile.kind === "source" ||
      (info.powered && !info.clashed && info.nsChannels.includes(tile.channel));
    centerMark = badgeShape(tile.channel, 50, 50, lit);
  } else if (info.clashed) {
    centerMark =
      '<circle cx="50" cy="50" r="12" fill="#fee2e2" stroke="#b91c1c" stroke-width="4" />';
  }

  return `<svg viewBox="0 0 100 100" aria-hidden="true">${lines}${centerMark}</svg>`;
}

export function channelBadgeLabel(channel: ChannelId): string {
  return `${channel} ${CHANNEL_GLYPH[channel]}`;
}
