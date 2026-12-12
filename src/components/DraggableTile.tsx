import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { GridIndex, ImageSource, PuzzleTile } from '../types/puzzle';
import { TileSliceImage } from './TileSliceImage';

interface DraggableTileProps {
  tile: PuzzleTile;
  imageSource: ImageSource;
  boardCellSize: number;
  trayTileSize: number;
  targetCenterX: number;
  targetCenterY: number;
  isSolved: boolean;
  onDragStart: (id: GridIndex) => void;
  onDragMove: (id: GridIndex, centerX: number, centerY: number) => void;
  onDragEnd: (id: GridIndex, centerX: number, centerY: number) => void;
}

const SPRING_CONFIG = {
  damping: 20,
  stiffness: 260,
  mass: 0.8,
};

export const DraggableTile = React.memo(function DraggableTile({
  tile,
  imageSource,
  boardCellSize,
  trayTileSize,
  targetCenterX,
  targetCenterY,
  isSolved,
  onDragStart,
  onDragMove,
  onDragEnd,
}: DraggableTileProps) {
  const isOnBoard = tile.boardSlot !== null;
  const restX = targetCenterX - boardCellSize / 2;
  const restY = targetCenterY - boardCellSize / 2;
  const restScale = isOnBoard ? 1 : trayTileSize / boardCellSize;

  const posX = useSharedValue(restX);
  const posY = useSharedValue(restY);
  const scale = useSharedValue(restScale);
  const isDragging = useSharedValue(false);

  const restXSV = useSharedValue(restX);
  const restYSV = useSharedValue(restY);
  const restScaleSV = useSharedValue(restScale);

  const dragStartX = useSharedValue(restX);
  const dragStartY = useSharedValue(restY);
  const didMount = useSharedValue(false);

  useEffect(() => {
    restXSV.value = restX;
    restYSV.value = restY;
    restScaleSV.value = restScale;

    if (!didMount.value) {
      didMount.value = true;
      posX.value = restX;
      posY.value = restY;
      scale.value = restScale;
      return;
    }

    if (!isDragging.value) {
      posX.value = withSpring(restX, SPRING_CONFIG);
      posY.value = withSpring(restY, SPRING_CONFIG);
      scale.value = withSpring(restScale, SPRING_CONFIG);
    }
  }, [
    didMount,
    isDragging,
    posX,
    posY,
    restScale,
    restScaleSV,
    restX,
    restXSV,
    restY,
    restYSV,
    scale,
  ]);

  const panGesture = Gesture.Pan()
    .enabled(!isSolved)
    .onStart(() => {
      isDragging.value = true;
      dragStartX.value = posX.value;
      dragStartY.value = posY.value;
      scale.value = withSpring(1.06, SPRING_CONFIG);
      runOnJS(onDragStart)(tile.id);
    })
    .onUpdate((event) => {
      posX.value = dragStartX.value + event.translationX;
      posY.value = dragStartY.value + event.translationY;

      const centerX = posX.value + boardCellSize / 2;
      const centerY = posY.value + boardCellSize / 2;
      runOnJS(onDragMove)(tile.id, centerX, centerY);
    })
    .onEnd(() => {
      const centerX = posX.value + boardCellSize / 2;
      const centerY = posY.value + boardCellSize / 2;
      isDragging.value = false;
      runOnJS(onDragEnd)(tile.id, centerX, centerY);

      // Spring back to resting slot if React state doesn't reassign coordinates
      posX.value = withSpring(restXSV.value, SPRING_CONFIG);
      posY.value = withSpring(restYSV.value, SPRING_CONFIG);
      scale.value = withSpring(restScaleSV.value, SPRING_CONFIG);
    })
    .onFinalize(() => {
      if (isDragging.value) {
        isDragging.value = false;
        posX.value = withSpring(restXSV.value, SPRING_CONFIG);
        posY.value = withSpring(restYSV.value, SPRING_CONFIG);
        scale.value = withSpring(restScaleSV.value, SPRING_CONFIG);
      }
    });

  const outerAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: posX.value }, { translateY: posY.value }],
      zIndex: isDragging.value ? 100 : isOnBoard ? 10 : 5,
      elevation: isDragging.value ? 12 : isOnBoard ? 2 : 3,
    };
  }, [isOnBoard]);

  const innerAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      borderRadius: withTiming(isSolved ? 0 : isOnBoard ? 2 : 10, {
        duration: 180,
      }),
    };
  }, [isOnBoard, isSolved]);

  const borderOverlayStyle = useAnimatedStyle(() => {
    return {
      opacity: withTiming(isSolved ? 0 : 1, { duration: 180 }),
      borderRadius: withTiming(isSolved ? 0 : isOnBoard ? 2 : 10, {
        duration: 180,
      }),
    };
  }, [isOnBoard, isSolved]);

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          styles.tileWrapper,
          {
            width: boardCellSize,
            height: boardCellSize,
          },
          outerAnimatedStyle,
        ]}
      >
        <Animated.View
          style={[
            styles.tileInner,
            {
              width: boardCellSize,
              height: boardCellSize,
            },
            innerAnimatedStyle,
          ]}
        >
          <TileSliceImage
            imageSource={imageSource}
            correctRow={tile.correctRow}
            correctCol={tile.correctCol}
            tileSize={boardCellSize}
          />
          <Animated.View
            pointerEvents="none"
            style={[styles.borderOverlay, borderOverlayStyle]}
          />
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
});

const styles = StyleSheet.create({
  tileWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  tileInner: {
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
  },
  borderOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.85)',
  },
});
