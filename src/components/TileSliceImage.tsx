import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { ImageSource } from '../types/puzzle';
import { GRID_SIZE } from '../utils/puzzleLogic';

interface TileSliceImageProps {
  imageSource: ImageSource;
  correctRow: number;
  correctCol: number;
  tileSize: number;
}

/**
 * Renders 1/9th of the full square puzzle image using an overflow-hidden
 * clipping window shifted to (-correctCol * tileSize, -correctRow * tileSize).
 */
export const TileSliceImage = React.memo(function TileSliceImage({
  imageSource,
  correctRow,
  correctCol,
  tileSize,
}: TileSliceImageProps) {
  const fullBoardSize = tileSize * GRID_SIZE;

  return (
    <View
      style={[
        styles.clipWindow,
        {
          width: tileSize,
          height: tileSize,
        },
      ]}
    >
      <Image
        source={imageSource}
        resizeMode="cover"
        style={{
          position: 'absolute',
          width: fullBoardSize,
          height: fullBoardSize,
          left: -correctCol * tileSize,
          top: -correctRow * tileSize,
        }}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  clipWindow: {
    overflow: 'hidden',
    backgroundColor: '#E2E8F0',
  },
});
