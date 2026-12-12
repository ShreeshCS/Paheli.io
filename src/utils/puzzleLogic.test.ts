/// <reference types="jest" />
import {
  countCorrectTiles,
  countPlacedTiles,
  createShuffledTiles,
  findNearestBoardSlot,
  formatDuration,
  isPuzzleComplete,
  placeOrSwapTile,
  TOTAL_TILES,
} from './puzzleLogic';
/// <reference types="jest" />
import { GridIndex, SquareFrame } from '../types/puzzle';

describe('puzzleLogic', () => {
  describe('createShuffledTiles', () => {
    it('creates 9 tiles with unique ids and unique tray slots, all unplaced', () => {
      const tiles = createShuffledTiles();
      expect(tiles).toHaveLength(TOTAL_TILES);

      const ids = new Set(tiles.map((t) => t.id));
      const traySlots = new Set(tiles.map((t) => t.traySlot));

      expect(ids.size).toBe(TOTAL_TILES);
      expect(traySlots.size).toBe(TOTAL_TILES);
      expect(tiles.every((t) => t.boardSlot === null)).toBe(true);
    });

    it('never produces a trivially ordered tray even with constant rng', () => {
      const tiles = createShuffledTiles(() => 0.999999);
      const isTrivial = tiles.every((t) => t.traySlot === t.id);
      expect(isTrivial).toBe(false);
    });
  });

  describe('findNearestBoardSlot', () => {
    const boardFrame: SquareFrame = { x: 30, y: 100, size: 300 };

    it('returns null when boardFrame is missing or invalid', () => {
      expect(findNearestBoardSlot(100, 150, null)).toBeNull();
      expect(findNearestBoardSlot(100, 150, { x: 0, y: 0, size: 0 })).toBeNull();
    });

    it('maps cell centers accurately to slots 0..8', () => {
      const cellSize = 100;
      for (let row = 0; row < 3; row += 1) {
        for (let col = 0; col < 3; col += 1) {
          const cx = boardFrame.x + (col + 0.5) * cellSize;
          const cy = boardFrame.y + (row + 0.5) * cellSize;
          expect(findNearestBoardSlot(cx, cy, boardFrame)).toBe(row * 3 + col);
        }
      }
    });

    it('snaps within outer snap margin and rejects drops well outside', () => {
      // 20px outside left edge (within 45px snap margin for 100px cells) -> slot 0
      expect(findNearestBoardSlot(10, 150, boardFrame)).toBe(0);
      // 60px outside left edge (beyond 45px snap margin) -> null
      expect(findNearestBoardSlot(-30, 150, boardFrame)).toBeNull();
      // Below board into tray -> null
      expect(findNearestBoardSlot(180, 480, boardFrame)).toBeNull();
    });
  });

  describe('placeOrSwapTile', () => {
    it('places a tray tile onto an empty board slot', () => {
      const tiles = createShuffledTiles();
      const { tiles: updated, didChange } = placeOrSwapTile(tiles, 4, 2);

      expect(didChange).toBe(true);
      expect(updated.find((t) => t.id === 4)?.boardSlot).toBe(2);
    });

    it('returns displaced occupant to tray when dropping a tray tile onto an occupied slot', () => {
      let tiles = createShuffledTiles();
      tiles = placeOrSwapTile(tiles, 0, 4).tiles;

      const { tiles: updated, didChange } = placeOrSwapTile(tiles, 7, 4);
      expect(didChange).toBe(true);
      expect(updated.find((t) => t.id === 7)?.boardSlot).toBe(4);
      expect(updated.find((t) => t.id === 0)?.boardSlot).toBeNull();
    });

    it('swaps two board tiles when dragging one board tile onto another', () => {
      let tiles = createShuffledTiles();
      tiles = placeOrSwapTile(tiles, 1, 0).tiles;
      tiles = placeOrSwapTile(tiles, 5, 8).tiles;

      const { tiles: updated, didChange } = placeOrSwapTile(tiles, 1, 8);
      expect(didChange).toBe(true);
      expect(updated.find((t) => t.id === 1)?.boardSlot).toBe(8);
      expect(updated.find((t) => t.id === 5)?.boardSlot).toBe(0);
    });

    it('returns didChange=false when dropped back on the same slot', () => {
      let tiles = createShuffledTiles();
      tiles = placeOrSwapTile(tiles, 3, 6).tiles;

      const result = placeOrSwapTile(tiles, 3, 6);
      expect(result.didChange).toBe(false);
    });
  });

  describe('completion and counters', () => {
    it('detects completion only when all 9 tiles match their solved slots', () => {
      let tiles = createShuffledTiles();
      expect(isPuzzleComplete(tiles)).toBe(false);
      expect(countPlacedTiles(tiles)).toBe(0);
      expect(countCorrectTiles(tiles)).toBe(0);

      // Place 0..6 in right slots, swap 7 and 8
      for (let i = 0; i < 7; i += 1) {
        tiles = placeOrSwapTile(tiles, i as GridIndex, i as GridIndex).tiles;
      }
      tiles = placeOrSwapTile(tiles, 7, 8).tiles;
      tiles = placeOrSwapTile(tiles, 8, 7).tiles;

      expect(countPlacedTiles(tiles)).toBe(9);
      expect(countCorrectTiles(tiles)).toBe(7);
      expect(isPuzzleComplete(tiles)).toBe(false);

      // Swap 7 and 8 into solved positions
      tiles = placeOrSwapTile(tiles, 7, 7).tiles;
      expect(countCorrectTiles(tiles)).toBe(9);
      expect(isPuzzleComplete(tiles)).toBe(true);
    });

    it('formats elapsed seconds as m:ss', () => {
      expect(formatDuration(0)).toBe('0:00');
      expect(formatDuration(9)).toBe('0:09');
      expect(formatDuration(125)).toBe('2:05');
    });
  });
});
