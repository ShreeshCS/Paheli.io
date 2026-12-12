import { GridIndex, PuzzleTile, SquareFrame } from '../types/puzzle';

export const GRID_SIZE = 3;
export const TOTAL_TILES = GRID_SIZE * GRID_SIZE;

const ALL_INDICES: readonly GridIndex[] = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export function toRowCol(index: GridIndex): { row: number; col: number } {
  return {
    row: Math.floor(index / GRID_SIZE),
    col: index % GRID_SIZE,
  };
}

/**
 * Generates 9 puzzle tiles in the staging tray with shuffled tray positions.
 * Guarantees at least two tiles differ from their solved index order.
 */
export function createShuffledTiles(rng: () => number = Math.random): PuzzleTile[] {
  const shuffledTraySlots = [...ALL_INDICES];

  for (let i = shuffledTraySlots.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const temp = shuffledTraySlots[i];
    shuffledTraySlots[i] = shuffledTraySlots[j];
    shuffledTraySlots[j] = temp;
  }

  // Avoid starting with all tray slots matching solved order 0..8
  const isTriviallyOrdered = shuffledTraySlots.every((slot, idx) => slot === idx);
  if (isTriviallyOrdered) {
    const first = shuffledTraySlots[0];
    shuffledTraySlots[0] = shuffledTraySlots[1];
    shuffledTraySlots[1] = first;
  }

  return ALL_INDICES.map((id, index) => {
    const { row, col } = toRowCol(id);
    return {
      id,
      correctRow: row,
      correctCol: col,
      boardSlot: null,
      traySlot: shuffledTraySlots[index],
    };
  });
}

/**
 * Maps a dragged tile's center coordinates (in PlayArea space) to the nearest
 * 3x3 board slot, or returns null when dropped outside the snap zone.
 */
export function findNearestBoardSlot(
  centerX: number,
  centerY: number,
  boardFrame: SquareFrame | null
): GridIndex | null {
  if (!boardFrame || boardFrame.size <= 0) {
    return null;
  }

  const cellSize = boardFrame.size / GRID_SIZE;
  const snapMargin = cellSize * 0.45;
  const relX = centerX - boardFrame.x;
  const relY = centerY - boardFrame.y;

  if (
    relX < -snapMargin ||
    relX > boardFrame.size + snapMargin ||
    relY < -snapMargin ||
    relY > boardFrame.size + snapMargin
  ) {
    return null;
  }

  const col = Math.max(0, Math.min(GRID_SIZE - 1, Math.floor(relX / cellSize)));
  const row = Math.max(0, Math.min(GRID_SIZE - 1, Math.floor(relY / cellSize)));

  return (row * GRID_SIZE + col) as GridIndex;
}

export interface PlaceResult {
  tiles: PuzzleTile[];
  didChange: boolean;
}

/**
 * Places a dragged tile onto a target board slot (or returns it to the tray if null).
 * - If moving onto an empty board slot: places the tile there.
 * - If moving onto an occupied board slot from another board slot: swaps them.
 * - If moving onto an occupied board slot from the tray: returns the occupant to its tray slot.
 */
export function placeOrSwapTile(
  tiles: PuzzleTile[],
  draggedTileId: GridIndex,
  targetBoardSlot: GridIndex | null
): PlaceResult {
  const draggedTile = tiles.find((tile) => tile.id === draggedTileId);
  if (!draggedTile) {
    return { tiles, didChange: false };
  }

  if (draggedTile.boardSlot === targetBoardSlot) {
    return { tiles, didChange: false };
  }

  const previousBoardSlot = draggedTile.boardSlot;
  const occupant =
    targetBoardSlot === null
      ? undefined
      : tiles.find(
          (tile) => tile.id !== draggedTileId && tile.boardSlot === targetBoardSlot
        );

  const nextTiles = tiles.map((tile) => {
    if (tile.id === draggedTileId) {
      return { ...tile, boardSlot: targetBoardSlot };
    }
    if (occupant && tile.id === occupant.id) {
      return { ...tile, boardSlot: previousBoardSlot };
    }
    return tile;
  });

  return { tiles: nextTiles, didChange: true };
}

export function isPuzzleComplete(tiles: PuzzleTile[]): boolean {
  return (
    tiles.length === TOTAL_TILES &&
    tiles.every((tile) => tile.boardSlot !== null && tile.boardSlot === tile.id)
  );
}

export function countCorrectTiles(tiles: PuzzleTile[]): number {
  return tiles.filter((tile) => tile.boardSlot === tile.id).length;
}

export function countPlacedTiles(tiles: PuzzleTile[]): number {
  return tiles.filter((tile) => tile.boardSlot !== null).length;
}

export function formatDuration(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
