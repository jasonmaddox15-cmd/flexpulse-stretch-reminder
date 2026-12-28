import { describe, expect, it } from 'vitest';
import { EXERCISE_IMAGES } from '../src/constants/exerciseImages.web';
import {
  buildSlotKey,
  getStretchPromptByIndex,
  STRETCH_PROMPTS,
} from '../src/constants/stretches';

describe('hip PT, activations, and shoulder mobility routines', () => {
  it('keeps all sessions within the 3 to 5 minute target range', () => {
    for (const routine of STRETCH_PROMPTS) {
      expect(routine.durationMinutes).toBeGreaterThanOrEqual(3);
      expect(routine.durationMinutes).toBeLessThanOrEqual(5);
    }
  });

  it('configures every pure Hip Labral PT routine as rep-based with 2 sets of 10-15 reps', () => {
    const hipRoutines = STRETCH_PROMPTS.filter((p) => p.category === 'hip-pt');
    expect(hipRoutines).toHaveLength(5);

    for (const routine of hipRoutines) {
      expect(routine.trackingMode).toBe('reps');
      for (const ex of routine.exercises) {
        expect(ex.mode).toBe('reps');
        expect(ex.sets).toBe(2);
        expect(ex.prescription).toContain('10–15 reps');
      }
    }
  });

  it('includes all prescribed Hip PT, standing, core, and shoulder exercises', () => {
    const allExerciseIds = new Set(
      STRETCH_PROMPTS.flatMap((p) => p.exercises.map((ex) => ex.id))
    );

    const expectedIds = [
      'standing-kickbacks',
      'standing-side-kicks',
      'single-leg-step-ups',
      'all-fours-kickbacks',
      'cat-cow',
      'clamshells',
      'reverse-clamshells',
      'glute-bridges',
      'walking-big-steps',
      'banded-side-steps',
      'slider-sideways',
      'slider-45-back',
      'slider-straight-back',
      'planks',
      'arm-circles',
      'quad-activations',
      'glute-activations',
      'calf-raises',
      'butt-kickers',
      'marching-knee-raises',
      'doorway-pec',
      'wall-slides-hold',
      'neck-shoulder-unwind',
      'open-book',
      'external-rotation-flow',
      'cross-body',
    ];

    for (const id of expectedIds) {
      expect(allExerciseIds.has(id)).toBe(true);
    }
    expect(allExerciseIds.size).toBe(26);
  });

  it('has a realistic 3D illustration mapped for every single exercise', () => {
    const allExerciseIds = STRETCH_PROMPTS.flatMap((p) =>
      p.exercises.map((ex) => ex.id)
    );
    for (const id of allExerciseIds) {
      expect(EXERCISE_IMAGES[id]).toBeDefined();
    }
  });

  it('configures every Shoulder Mobility routine as time-based with timerSeconds', () => {
    const shoulderRoutines = STRETCH_PROMPTS.filter(
      (p) => p.category === 'shoulder'
    );
    expect(shoulderRoutines).toHaveLength(2);

    for (const routine of shoulderRoutines) {
      expect(routine.trackingMode).toBe('time');
      for (const ex of routine.exercises) {
        expect(ex.mode).toBe('time');
        expect(ex.timerSeconds).toBeGreaterThanOrEqual(30);
      }
    }
  });

  it('maps each daily reminder slot deterministically to a regimen and builds clean slot keys', () => {
    expect(getStretchPromptByIndex(0).id).toBe('hip-pt-standing-banded');
    expect(getStretchPromptByIndex(1).id).toBe('shoulder-wall-chest');
    expect(getStretchPromptByIndex(8).id).toBe('hip-pt-standing-banded');
    expect(buildSlotKey('2026-12-28', 8, 30)).toBe('2026-12-28@08:30');
  });
});
