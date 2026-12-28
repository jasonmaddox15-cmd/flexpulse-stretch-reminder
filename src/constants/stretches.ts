import { StretchPrompt } from '../types';

export const STRETCH_PROMPTS: StretchPrompt[] = [
  {
    id: 'hip-pt-standing-banded',
    title: 'Hip PT — Standing & Banded Walks',
    category: 'hip-pt',
    trackingMode: 'reps',
    focusArea: 'Hip Labral PT',
    durationMinutes: 5,
    durationLabel: '2 × 10–15 reps',
    instruction: 'Standing hip strength, step ups, and banded stability.',
    exercises: [
      {
        id: 'standing-kickbacks',
        name: 'Standing kickbacks',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        sets: 2,
      },
      {
        id: 'standing-side-kicks',
        name: 'Standing kicks to the side',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        sets: 2,
      },
      {
        id: 'single-leg-step-ups',
        name: 'Single leg step ups',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        sets: 2,
      },
      {
        id: 'walking-big-steps',
        name: 'Walking big steps',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        sets: 2,
      },
      {
        id: 'banded-side-steps',
        name: 'Walking side steps (band around knees)',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        sets: 2,
      },
    ],
    notificationBody:
      'Hip PT (2×10–15 reps): standing kickbacks, side kicks, single leg step ups, big steps & banded side steps.',
  },
  {
    id: 'shoulder-wall-chest',
    title: 'Shoulders — Wall & Chest Reset',
    category: 'shoulder',
    trackingMode: 'time',
    focusArea: 'Shoulder Mobility',
    durationMinutes: 3,
    durationLabel: '3 min timed',
    instruction: 'Timed chest opening and overhead glide.',
    exercises: [
      {
        id: 'doorway-pec',
        name: 'Doorway or wall pec opener (both sides)',
        mode: 'time',
        prescription: '45s / side',
        timerSeconds: 45,
      },
      {
        id: 'wall-slides-hold',
        name: 'Slow wall slides & overhead reach',
        mode: 'time',
        prescription: '60s',
        timerSeconds: 60,
      },
      {
        id: 'neck-shoulder-unwind',
        name: 'Gentle shoulder circles & neck release',
        mode: 'time',
        prescription: '30s',
        timerSeconds: 30,
      },
    ],
    notificationBody:
      '3-min timed shoulder mobility: chest opener, wall slides & shoulder circles.',
  },
  {
    id: 'hip-pt-mat-clamshells',
    title: 'Hip PT — Mat & Clamshells',
    category: 'hip-pt',
    trackingMode: 'reps',
    focusArea: 'Hip Labral PT',
    durationMinutes: 4,
    durationLabel: '2 × 10–15 reps',
    instruction: 'Floor glute and deep hip rotator sets.',
    exercises: [
      {
        id: 'glute-bridges',
        name: 'Glute bridges',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        sets: 2,
      },
      {
        id: 'clamshells',
        name: 'Clamshells',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        sets: 2,
      },
      {
        id: 'reverse-clamshells',
        name: 'Reverse clamshells',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        sets: 2,
      },
    ],
    notificationBody:
      'Hip PT (2×10–15 reps): glute bridges, clamshells & reverse clamshells.',
  },
  {
    id: 'hip-pt-3way-sliders',
    title: 'Hip PT — 3-Way Foot Sliders',
    category: 'hip-pt',
    trackingMode: 'reps',
    focusArea: 'Hip Labral PT',
    durationMinutes: 4,
    durationLabel: '2 × 10–15 reps',
    instruction: 'Slider under one foot through all three directions.',
    exercises: [
      {
        id: 'slider-sideways',
        name: 'Slider under one foot — sideways',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        sets: 2,
      },
      {
        id: 'slider-45-back',
        name: 'Slider under one foot — backwards at 45°',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        sets: 2,
      },
      {
        id: 'slider-straight-back',
        name: 'Slider under one foot — straight back',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        sets: 2,
      },
    ],
    notificationBody:
      'Hip PT (2×10–15 reps): 3-way foot sliders (sideways, 45° back & straight back).',
  },
  {
    id: 'shoulder-thoracic-flow',
    title: 'Shoulders — Scapular & Thoracic',
    category: 'shoulder',
    trackingMode: 'time',
    focusArea: 'Shoulder Mobility',
    durationMinutes: 4,
    durationLabel: '4 min timed',
    instruction: 'Timed rotation and upper-back mobility holds.',
    exercises: [
      {
        id: 'open-book',
        name: 'Open-book thoracic rotation (both sides)',
        mode: 'time',
        prescription: '45s / side',
        timerSeconds: 45,
      },
      {
        id: 'external-rotation-flow',
        name: 'Gentle external rotation mobility flow',
        mode: 'time',
        prescription: '60s',
        timerSeconds: 60,
      },
      {
        id: 'cross-body',
        name: 'Cross-body posterior shoulder stretch',
        mode: 'time',
        prescription: '45s / side',
        timerSeconds: 45,
      },
    ],
    notificationBody:
      '4-min timed shoulder mobility: open-books, external rotation & cross-body stretch.',
  },
  {
    id: 'hip-pt-all-fours',
    title: 'Hip PT — All Fours',
    category: 'hip-pt',
    trackingMode: 'reps',
    focusArea: 'Hip Labral PT',
    durationMinutes: 3,
    durationLabel: '2 × 10–15 reps',
    instruction: 'Quadruped spine mobility and hip extension.',
    exercises: [
      {
        id: 'cat-cow',
        name: 'Cat-cow',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        sets: 2,
      },
      {
        id: 'all-fours-kickbacks',
        name: 'On all fours doing kickbacks',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        sets: 2,
      },
    ],
    notificationBody:
      'Hip PT (2×10–15 reps): cat-cow and all-fours kickbacks.',
  },
];

export function getStretchPromptByIndex(index: number): StretchPrompt {
  const safeIndex =
    ((index % STRETCH_PROMPTS.length) + STRETCH_PROMPTS.length) %
    STRETCH_PROMPTS.length;
  return STRETCH_PROMPTS[safeIndex];
}

export function buildSlotKey(
  dateKey: string,
  hour: number,
  minute: number
): string {
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  return `${dateKey}@${hh}:${mm}`;
}
