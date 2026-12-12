import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PRESET_PUZZLES } from '../constants/presets';
import { PuzzleImageOption } from '../types/puzzle';

interface ImagePickerModalProps {
  visible: boolean;
  selectedId: string;
  onSelectPreset: (option: PuzzleImageOption) => void;
  onPickFromLibrary: () => void;
  onClose: () => void;
}

export function ImagePickerModal({
  visible,
  selectedId,
  onSelectPreset,
  onPickFromLibrary,
  onClose,
}: ImagePickerModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={styles.title}>Choose Puzzle Image</Text>
            <Pressable
              onPress={onClose}
              style={styles.closeButton}
              accessibilityLabel="Close image picker"
            >
              <Ionicons name="close" size={20} color="#475569" />
            </Pressable>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.photoLibraryButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={onPickFromLibrary}
          >
            <View style={styles.photoLibraryIcon}>
              <Ionicons name="images" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.photoLibraryCopy}>
              <Text style={styles.photoLibraryTitle}>Pick from Your Photos</Text>
              <Text style={styles.photoLibrarySubtitle}>
                Crop any photo into a 3×3 puzzle
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#4F46E5" />
          </Pressable>

          <Text style={styles.sectionLabel}>Built-in Artwork</Text>

          <ScrollView
            contentContainerStyle={styles.presetList}
            showsVerticalScrollIndicator={false}
          >
            {PRESET_PUZZLES.map((preset) => {
              const isSelected = preset.id === selectedId;
              return (
                <Pressable
                  key={preset.id}
                  style={({ pressed }) => [
                    styles.presetCard,
                    isSelected && styles.presetCardSelected,
                    pressed && styles.buttonPressed,
                  ]}
                  onPress={() => onSelectPreset(preset)}
                >
                  <Image source={preset.source} style={styles.thumbnail} />
                  <View style={styles.presetMeta}>
                    <Text style={styles.presetTitle}>{preset.title}</Text>
                    <Text style={styles.presetSubtitle}>{preset.subtitle}</Text>
                  </View>
                  {isSelected ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={22}
                      color="#4F46E5"
                    />
                  ) : (
                    <Ionicons
                      name="arrow-forward-circle-outline"
                      size={22}
                      color="#94A3B8"
                    />
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 32,
    maxHeight: '78%',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: '#0F172A',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoLibraryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
    marginBottom: 20,
  },
  photoLibraryIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  photoLibraryCopy: {
    flex: 1,
  },
  photoLibraryTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E1B4B',
  },
  photoLibrarySubtitle: {
    fontSize: 12,
    color: '#4338CA',
    marginTop: 2,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: '#64748B',
    marginBottom: 10,
  },
  presetList: {
    gap: 10,
    paddingBottom: 8,
  },
  presetCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  presetCardSelected: {
    borderColor: '#4F46E5',
    backgroundColor: '#F5F3FF',
  },
  thumbnail: {
    width: 58,
    height: 58,
    borderRadius: 10,
    marginRight: 12,
  },
  presetMeta: {
    flex: 1,
  },
  presetTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  presetSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  buttonPressed: {
    opacity: 0.85,
  },
});
