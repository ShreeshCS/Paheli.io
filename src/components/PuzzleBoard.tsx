import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { GridIndex, ImageSource } from '../types/puzzle';
import { GRID_SIZE } from '../utils/puzzleLogic';

interface PuzzleBoardProps {
  boardSize: number;
  cellSize: number;
  imageSource: ImageSource;
  showPeek: boolean;
  highlightedSlot: GridIndex | null;
  isSolved: boolean;
}

const SLOTS: readonly GridIndex[] = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export const BOARD_BORDER = 2;

export function PuzzleBoard({
  boardSize,
  cellSize,
  imageSource,
  showPeek,
  highlightedSlot,
  isSolved,
}: PuzzleBoardProps) {
  return (
    <View
      style={[
        styles.board,
        {
          width: boardSize + BOARD_BORDER * 2,
          height: boardSize + BOARD_BORDER * 2,
          borderColor: isSolved ? '#10B981' : '#CBD5E1',
          borderWidth: BOARD_BORDER,
        },
      ]}
    >
      {showPeek && !isSolved && (
        <Image
          source={imageSource}
          resizeMode="cover"
          style={[
            styles.peekImage,
            {
              width: boardSize,
              height: boardSize,
            },
          ]}
        />
      )}

      <View style={styles.grid}>
        {SLOTS.map((slot) => {
          const isHighlighted = !isSolved && highlightedSlot === slot;
          const row = Math.floor(slot / GRID_SIZE);
          const col = slot % GRID_SIZE;

          return (
            <View
              key={slot}
              style={[
                styles.cell,
                {
                  width: cellSize,
                  height: cellSize,
                  borderRightWidth: !isSolved && col < GRID_SIZE - 1 ? 1 : 0,
                  borderBottomWidth: !isSolved && row < GRID_SIZE - 1 ? 1 : 0,
                },
                isHighlighted && styles.cellHighlighted,
              ]}
            >
              {!isSolved && (
                <View
                  style={[
                    styles.slotDot,
                    isHighlighted && styles.slotDotHighlighted,
                  ]}
                />
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  peekImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    opacity: 0.32,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
    height: '100%',
  },
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#CBD5E1',
  },
  cellHighlighted: {
    backgroundColor: 'rgba(79, 70, 229, 0.14)',
  },
  slotDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#CBD5E1',
  },
  slotDotHighlighted: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4F46E5',
  },
});
