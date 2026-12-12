import { PuzzleImageOption } from '../types/puzzle';

export const PRESET_PUZZLES: PuzzleImageOption[] = [
  {
    id: 'balloons',
    title: 'Golden Valley',
    subtitle: 'Hot air balloons & alpine river',
    source: require('../../assets/puzzles/balloons.jpg'),
  },
  {
    id: 'bauhaus',
    title: 'Bauhaus Mosaic',
    subtitle: 'Mid-century geometric shapes',
    source: require('../../assets/puzzles/bauhaus.jpg'),
  },
  {
    id: 'koipond',
    title: 'Koi Sanctuary',
    subtitle: 'Lotus blossoms & stepping stones',
    source: require('../../assets/puzzles/koipond.jpg'),
  },
];
