# Paheli.io

A 3×3 drag-and-drop image puzzle app built with Expo, React Native, and Expo Router.

## Features

- **3×3 Drag-and-Drop Board**: Drag puzzle pieces from the shuffled staging tray onto the 3×3 grid, or swap tiles already placed on the board.
- **Built-in Puzzle Presets**: Includes three ready-to-play puzzles (`Golden Valley`, `Bauhaus Mosaic`, and `Koi Sanctuary`).
- **Custom Photo Puzzles**: Pick any photo from your device library via `expo-image-picker` to generate a 3×3 puzzle.
- **Peek Mode**: Toggle a faint reference overlay on the board while solving.
- **Progress Tracking & Haptics**: Live counter for matched tiles, move count, and elapsed time, with haptic feedback and a victory modal on completion.

## Tech Stack

- [Expo](https://expo.dev/) (`~58.1.1`) & [Expo Router](https://docs.expo.dev/router/introduction/)
- [React Native](https://reactnative.dev/) (`0.88.1`) & React (`19.3.0`)
- [React Native Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/) & [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/)
- TypeScript, ESLint (`eslint-config-expo`), and Jest (`jest-expo`)

## Project Structure

```text
├── app.json                    # Expo app configuration & permissions
├── assets/
│   └── puzzles/                # Built-in preset puzzle images
└── src/
    ├── app/                    # Expo Router screens and root layout
    ├── components/             # Board, draggable tiles, modals, image slicing
    ├── constants/              # Preset puzzle definitions
    ├── screens/                # Main PuzzleScreen
    ├── types/                  # TypeScript puzzle types
    └── utils/                  # Puzzle shuffle, snapping, swap & completion logic
```

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the development server**

   ```bash
   npx expo start
   ```

   You can also launch directly on a target platform:

   ```bash
   npx expo start --ios
   npx expo start --android
   npx expo start --web
   ```

> **Note:** `expo-image-picker` requests photo library permission as configured in `app.json`.

## Scripts & Checks

```bash
npx expo lint       # Run Expo ESLint checks (or `npx eslint .`)
npx tsc --noEmit    # TypeScript typecheck
npm test            # Run Jest unit tests
```

## License

This project is licensed under the MIT License — see [LICENSE](./LICENSE) for details.
