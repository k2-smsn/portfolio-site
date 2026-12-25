import type { PlacedNeighbour } from "./graph-types";
import type { Frame } from "./layout-types";

// ROWS
// Children in rows below the panel, as many to a row as the screen holds, each row centred under the panel.

// Cards in cells as big as a card with the card gap after it. The first row's top edge is the card row gap below the
// panel.
export function placeCardRows(ids: string[], frame: Frame): PlacedNeighbour[] {
  const { panel, cards, settings } = frame;
  return placeRows(ids, frame, {
    column: cards.size.width + settings.cardGap,
    row: cards.size.height + settings.cardGap,
    firstRow: panel.height / 2 + settings.cardRowGap + cards.size.height / 2,
    lastGap: settings.cardGap,
  });
}

// Markers in cells of the stack's own size, which hold the label too.
export function placeMarkerRows(ids: string[], frame: Frame): PlacedNeighbour[] {
  const { panel, settings } = frame;
  return placeRows(ids, frame, {
    column: settings.stackColumn,
    row: settings.stackRow,
    firstRow: panel.height / 2 + settings.ringGap,
    lastGap: 0,
  });
}

// Every child has a cell of its own: `column` across and `row` down, with the middle of the first row `firstRow` below
// the middle of the panel.
type Cell = { column: number; row: number; firstRow: number; lastGap: number };

function placeRows(ids: string[], frame: Frame, cell: Cell): PlacedNeighbour[] {
  const perRow = cellsPerRow(cell, frame);
  return ids.map((id, index) => {
    const row = Math.floor(index / perRow);
    const inRow = Math.min(perRow, ids.length - row * perRow);
    const column = index % perRow;
    return {
      id,
      x: (column - (inRow - 1) / 2) * cell.column,
      y: cell.firstRow + row * cell.row,
      angle: Math.PI / 2,
      labelAngle: Math.PI / 2,
      isParent: false,
    };
  });
}

// A row needs no gap after its last cell, so `lastGap` is given back when counting how many cells fit across.
function cellsPerRow(cell: Cell, { viewport, settings }: Frame): number {
  return Math.max(1, Math.floor((viewport.width - 2 * settings.margin + cell.lastGap) / cell.column));
}
