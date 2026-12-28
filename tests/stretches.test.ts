import { describe, expect, it } from 'vitest';
import {
  buildSlotKey,
  getStretchPromptByIndex,
  STRETCH_PROMPTS,
} from '../src/constants/stretches';

describe('hip PT (reps) and shoulder mobility (timed) routines', () => {
  it('keeps all sessions within the 3 to 5 minute target range', () => {
    for (const routine of STRETCH_PROMPTS) {
      expect(routine.durationMinutes).toBeGreaterThanOrEqual(3);
      expect(routine.durationMinutes).toBeLessThanOrEqual(5);
    }
  });

  it('configures every Hip Labral PT routine as rep-based with 2 sets of 10-15 reps', () => {
    const hipRoutines = STRETCH_PROMPTS.filter((p) => p.category === 'hip-pt');
    expect(hipRoutines).toHaveLength(4);

    for (const routine of hipRoutines) {
      expect(routine.trackingMode).toBe('reps');
      for (const ex of routine.exercises) {
        expect(ex.mode).toBe('reps');
        expect(ex.sets).toBe(2);
        expect(ex.prescription).toContain('10–15 reps');
      }
    }
  });

  it('includes all prescribed Hip Labral PT exercises and all 3 slider directions', () => {
    const hipExerciseIds = new Set(
      STRETCH_PROMPTS.filter((p) => p.category === 'hip-pt').flatMap((p) =>
        p.exercises.map((ex) => ex.id)
      )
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
    ];

    for (const id of expectedIds) {
      expect(hipExerciseIds.has(id)).toBe(true);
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
    expect(getStretchPromptByIndex(6).id).toBe('hip-pt-standing-banded');
    expect(buildSlotKey('2026-12-28', 8, 30)).toBe('2026-12-28@08:30');
  });
});
