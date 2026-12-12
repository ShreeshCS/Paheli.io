import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DraggableTile } from '../components/DraggableTile';
import { ImagePickerModal } from '../components/ImagePickerModal';
import { BOARD_BORDER, PuzzleBoard } from '../components/PuzzleBoard';
import { VictoryModal } from '../components/VictoryModal';
import { PRESET_PUZZLES } from '../constants/presets';
import {
  GridIndex,
  PuzzleImageOption,
  PuzzleTile,
  SquareFrame,
} from '../types/puzzle';
import {
  countCorrectTiles,
  createShuffledTiles,
  findNearestBoardSlot,
  formatDuration,
  GRID_SIZE,
  isPuzzleComplete,
  placeOrSwapTile,
  TOTAL_TILES,
} from '../utils/puzzleLogic';

const TRAY_SLOT_INDICES: readonly GridIndex[] = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const TRAY_GAP = 10;

export function PuzzleScreen() {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [selectedPuzzle, setSelectedPuzzle] = useState<PuzzleImageOption>(
    PRESET_PUZZLES[0]
  );
  const [tiles, setTiles] = useState<PuzzleTile[]>(() => createShuffledTiles());
  const [moves, setMoves] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [isSolved, setIsSolved] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [showPeek, setShowPeek] = useState(false);
  const [highlightedSlot, setHighlightedSlot] = useState<GridIndex | null>(null);
  const [playAreaWidth, setPlayAreaWidth] = useState(windowWidth);

  const availablePlayHeight = Math.max(
    320,
    windowHeight - insets.top - insets.bottom - 184
  );

  const boardCellSize = useMemo(() => {
    const maxByWidth = (playAreaWidth - 48) / GRID_SIZE;
    const maxByHeight = (availablePlayHeight * 0.56) / GRID_SIZE;
    return Math.max(64, Math.min(136, Math.floor(Math.min(maxByWidth, maxByHeight))));
  }, [availablePlayHeight, playAreaWidth]);

  const boardSize = boardCellSize * GRID_SIZE;

  const trayTileSize = useMemo(() => {
    const maxByWidth = (playAreaWidth - 36 - TRAY_GAP * 4) / 5;
    const maxByHeight = (availablePlayHeight - boardSize - 44) / 2;
    return Math.max(
      46,
      Math.floor(Math.min(maxByWidth, maxByHeight, boardCellSize * 0.84))
    );
  }, [availablePlayHeight, boardCellSize, boardSize, playAreaWidth]);

  const boardFrame = useMemo<SquareFrame>(
    () => ({
      x: Math.round((playAreaWidth - boardSize) / 2),
      y: 10,
      size: boardSize,
    }),
    [boardSize, playAreaWidth]
  );

  const boardFrameRef = useRef<SquareFrame>(boardFrame);

  useEffect(() => {
    boardFrameRef.current = boardFrame;
  }, [boardFrame]);

  const trayCenters = useMemo(() => {
    const trayTop = boardFrame.y + boardSize + 24;
    const row1Width = 5 * trayTileSize + 4 * TRAY_GAP;
    const row1StartX = (playAreaWidth - row1Width) / 2;
    const row2Width = 4 * trayTileSize + 3 * TRAY_GAP;
    const row2StartX = (playAreaWidth - row2Width) / 2;

    return TRAY_SLOT_INDICES.map((slot) => {
      if (slot < 5) {
        return {
          x: row1StartX + slot * (trayTileSize + TRAY_GAP) + trayTileSize / 2,
          y: trayTop + trayTileSize / 2,
        };
      }
      const col = slot - 5;
      return {
        x: row2StartX + col * (trayTileSize + TRAY_GAP) + trayTileSize / 2,
        y: trayTop + trayTileSize + TRAY_GAP + trayTileSize / 2,
      };
    });
  }, [boardFrame.y, boardSize, playAreaWidth, trayTileSize]);

  // Timer runs once the player starts dragging, and stops upon completion
  useEffect(() => {
    if (!hasStarted || isSolved) {
      return;
    }
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [hasStarted, isSolved]);

  const resetPuzzle = useCallback((nextPuzzle?: PuzzleImageOption) => {
    if (nextPuzzle) {
      setSelectedPuzzle(nextPuzzle);
    }
    setTiles(createShuffledTiles());
    setMoves(0);
    setElapsedSeconds(0);
    setHasStarted(false);
    setIsSolved(false);
    setShowVictoryModal(false);
    setHighlightedSlot(null);
    setShowPeek(false);
  }, []);

  const handlePlayAreaLayout = useCallback((event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    if (nextWidth > 0) {
      setPlayAreaWidth(nextWidth);
    }
  }, []);

  const handleDragStart = useCallback(() => {
    setHasStarted(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, []);

  const handleDragMove = useCallback(
    (_id: GridIndex, centerX: number, centerY: number) => {
      const nearest = findNearestBoardSlot(
        centerX,
        centerY,
        boardFrameRef.current
      );
      setHighlightedSlot((prev) => (prev === nearest ? prev : nearest));
    },
    []
  );

  const handleDragEnd = useCallback(
    (tileId: GridIndex, centerX: number, centerY: number) => {
      setHighlightedSlot(null);
      const targetSlot = findNearestBoardSlot(
        centerX,
        centerY,
        boardFrameRef.current
      );

      setTiles((prevTiles) => {
        const { tiles: nextTiles, didChange } = placeOrSwapTile(
          prevTiles,
          tileId,
          targetSlot
        );

        if (!didChange) {
          return prevTiles;
        }

        setMoves((m) => m + 1);

        if (isPuzzleComplete(nextTiles)) {
          setIsSolved(true);
          Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Success
          ).catch(() => {});
          setTimeout(() => {
            setShowVictoryModal(true);
          }, 350);
        } else if (targetSlot !== null) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(
            () => {}
          );
        }

        return nextTiles;
      });
    },
    []
  );

  const handlePickFromLibrary = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Photo Access Needed',
        'Please allow photo library access in Settings so you can turn your own photos into a 3×3 puzzle.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });

    if (result.canceled || !result.assets?.[0]?.uri) {
      return;
    }

    const customPuzzle: PuzzleImageOption = {
      id: `custom-${Date.now()}`,
      title: 'Custom Photo',
      subtitle: 'From your photo library',
      source: { uri: result.assets[0].uri },
    };

    setShowImagePicker(false);
    resetPuzzle(customPuzzle);
  }, [resetPuzzle]);

  const correctCount = useMemo(() => countCorrectTiles(tiles), [tiles]);

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + 8,
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}
    >
      {/* Top Header */}
      <View style={styles.header}>
        <Pressable
          style={({ pressed }) => [
            styles.headerButton,
            pressed && styles.pressed,
          ]}
          onPress={() => setShowImagePicker(true)}
        >
          <Ionicons name="images-outline" size={18} color="#4F46E5" />
          <Text style={styles.headerButtonText}>Images</Text>
        </Pressable>

        <View style={styles.titleBlock}>
          <Text style={styles.appTitle}>Paheli 3×3</Text>
          <Text style={styles.puzzleName} numberOfLines={1}>
            {selectedPuzzle.title}
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.headerButton,
            showPeek && styles.headerButtonActive,
            pressed && styles.pressed,
          ]}
          onPress={() => setShowPeek((prev) => !prev)}
        >
          <Ionicons
            name={showPeek ? 'eye' : 'eye-outline'}
            size={18}
            color={showPeek ? '#FFFFFF' : '#4F46E5'}
          />
          <Text
            style={[
              styles.headerButtonText,
              showPeek && styles.headerButtonTextActive,
            ]}
          >
            Peek
          </Text>
        </Pressable>
      </View>

      {/* Stats Strip */}
      <View style={styles.statsBar}>
        <View style={styles.statPill}>
          <Ionicons name="grid-outline" size={14} color="#64748B" />
          <Text style={styles.statText}>
            {correctCount}/{TOTAL_TILES} matched
          </Text>
        </View>
        <View style={styles.statPill}>
          <Ionicons name="swap-horizontal" size={14} color="#64748B" />
          <Text style={styles.statText}>{moves} moves</Text>
        </View>
        <View style={styles.statPill}>
          <Ionicons name="time-outline" size={14} color="#64748B" />
          <Text style={styles.statText}>{formatDuration(elapsedSeconds)}</Text>
        </View>
      </View>

      {/* Shared Play Area (Board + Staging Tray + Animated Tiles) */}
      <View style={styles.playArea} onLayout={handlePlayAreaLayout}>
        {/* 3x3 Target Grid */}
        <View
          style={[
            styles.boardAnchor,
            {
              left: boardFrame.x - BOARD_BORDER,
              top: boardFrame.y - BOARD_BORDER,
            },
          ]}
        >
          <PuzzleBoard
            boardSize={boardSize}
            cellSize={boardCellSize}
            imageSource={selectedPuzzle.source}
            showPeek={showPeek}
            highlightedSlot={highlightedSlot}
            isSolved={isSolved}
          />
        </View>

        {/* Staging Tray Slot Placeholders */}
        {trayCenters.map((center, index) => (
          <View
            key={index}
            style={[
              styles.trayPlaceholder,
              {
                width: trayTileSize,
                height: trayTileSize,
                left: center.x - trayTileSize / 2,
                top: center.y - trayTileSize / 2,
              },
            ]}
          />
        ))}

        {/* 9 Draggable Tiles */}
        {tiles.map((tile) => {
          let targetCenterX = trayCenters[tile.traySlot].x;
          let targetCenterY = trayCenters[tile.traySlot].y;

          if (tile.boardSlot !== null) {
            const row = Math.floor(tile.boardSlot / GRID_SIZE);
            const col = tile.boardSlot % GRID_SIZE;
            targetCenterX = boardFrame.x + (col + 0.5) * boardCellSize;
            targetCenterY = boardFrame.y + (row + 0.5) * boardCellSize;
          }

          return (
            <DraggableTile
              key={tile.id}
              tile={tile}
              imageSource={selectedPuzzle.source}
              boardCellSize={boardCellSize}
              trayTileSize={trayTileSize}
              targetCenterX={targetCenterX}
              targetCenterY={targetCenterY}
              isSolved={isSolved}
              onDragStart={handleDragStart}
              onDragMove={handleDragMove}
              onDragEnd={handleDragEnd}
            />
          );
        })}
      </View>

      {/* Footer Actions */}
      <View style={styles.footer}>
        <Text style={styles.helperText}>
          {isSolved
            ? 'Solved! Tap Shuffle to play again.'
            : 'Drag tiles onto the 3×3 grid. Drop on an occupied cell to swap.'}
        </Text>

        <View style={styles.footerButtons}>
          <Pressable
            style={({ pressed }) => [
              styles.shuffleButton,
              pressed && styles.pressed,
            ]}
            onPress={() => resetPuzzle()}
          >
            <Ionicons name="shuffle" size={18} color="#FFFFFF" />
            <Text style={styles.shuffleButtonText}>Shuffle & Reset</Text>
          </Pressable>
        </View>
      </View>

      <ImagePickerModal
        visible={showImagePicker}
        selectedId={selectedPuzzle.id}
        onSelectPreset={(preset) => {
          setShowImagePicker(false);
          resetPuzzle(preset);
        }}
        onPickFromLibrary={handlePickFromLibrary}
        onClose={() => setShowImagePicker(false)}
      />

      <VictoryModal
        visible={showVictoryModal}
        imageSource={selectedPuzzle.source}
        puzzleTitle={selectedPuzzle.title}
        moves={moves}
        elapsedSeconds={elapsedSeconds}
        onPlayAgain={() => resetPuzzle()}
        onChooseNewImage={() => {
          setShowVictoryModal(false);
          setShowImagePicker(true);
        }}
        onDismiss={() => setShowVictoryModal(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  titleBlock: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  appTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  puzzleName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
    marginTop: 1,
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#E0E7FF',
  },
  headerButtonActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  headerButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4F46E5',
  },
  headerButtonTextActive: {
    color: '#FFFFFF',
  },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  playArea: {
    flex: 1,
    position: 'relative',
  },
  boardAnchor: {
    position: 'absolute',
  },
  trayPlaceholder: {
    position: 'absolute',
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
    opacity: 0.6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 6,
    alignItems: 'center',
    gap: 10,
  },
  helperText: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },
  footerButtons: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'center',
  },
  shuffleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#0F172A',
  },
  shuffleButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.85,
  },
});
