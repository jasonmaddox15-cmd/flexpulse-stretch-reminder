import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { EXERCISE_IMAGES } from '../constants/exerciseImages';
import { COLORS, RADII } from '../constants/theme';

interface ExerciseDiagramProps {
  exerciseId: string;
}

export function ExerciseDiagram({ exerciseId }: ExerciseDiagramProps) {
  const source = EXERCISE_IMAGES[exerciseId];
  if (!source) return null;

  return (
    <View style={styles.photoFrame}>
      <Image
        source={source}
        style={styles.photoImage}
        resizeMode="contain"
        accessibilityLabel={`3D physical therapy illustration for ${exerciseId}`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  photoFrame: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: '#DCE6E1',
    overflow: 'hidden',
    height: 176,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
});
