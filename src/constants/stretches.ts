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
        cue: 'Hold a counter or chair for balance. Keep your torso upright and extend one leg straight back, squeezing the glute without arching your low back.',
        sets: 2,
      },
      {
        id: 'standing-side-kicks',
        name: 'Standing kicks to the side',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        cue: 'Stand tall holding support. Lift your outside leg straight out to the side with toes pointing forward; avoid leaning your trunk.',
        sets: 2,
      },
      {
        id: 'single-leg-step-ups',
        name: 'Single leg step ups',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        cue: 'Place one foot flat on a low step. Drive smoothly up through your heel keeping your knee aligned over your toes, then lower slowly.',
        sets: 2,
      },
      {
        id: 'walking-big-steps',
        name: 'Walking big steps',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        cue: 'Take slow, deliberate long strides keeping your hips level and pelvis steady with each heel-to-toe step.',
        sets: 2,
      },
      {
        id: 'banded-side-steps',
        name: 'Walking side steps (band around knees)',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        cue: 'Loop a resistance band just above your knees, drop into a slight mini-squat, and step sideways keeping steady tension on the band.',
        sets: 2,
      },
    ],
    notificationBody:
      'Hip PT (2×10–15 reps): standing kickbacks, side kicks, single leg step ups, big steps & banded side steps.',
  },
  {
    id: 'shoulder-wall-chest',
    title: 'Shoulders — Wall, Chest & Arm Circles',
    category: 'shoulder',
    trackingMode: 'time',
    focusArea: 'Shoulder Mobility',
    durationMinutes: 4,
    durationLabel: '4 min timed',
    instruction: 'Timed chest opening, overhead glide, and arm circles.',
    exercises: [
      {
        id: 'doorway-pec',
        name: 'Doorway or wall pec opener (both sides)',
        mode: 'time',
        prescription: '45s / side',
        cue: 'Rest your forearm on the doorframe at shoulder height and gently lean forward until you feel a comfortable stretch across your chest.',
        timerSeconds: 45,
      },
      {
        id: 'wall-slides-hold',
        name: 'Slow wall slides & overhead reach',
        mode: 'time',
        prescription: '60s',
        cue: 'Stand with your back lightly against the wall. Glide your arms smoothly overhead into a Y without shrugging your shoulders.',
        timerSeconds: 60,
      },
      {
        id: 'arm-circles',
        name: 'Arm circles',
        mode: 'time',
        prescription: '30s',
        cue: 'Extend both arms straight out to the sides at shoulder height and make smooth, controlled circles forward for 15s and backward for 15s.',
        timerSeconds: 30,
      },
      {
        id: 'neck-shoulder-unwind',
        name: 'Gentle shoulder circles & neck release',
        mode: 'time',
        prescription: '30s',
        cue: 'Roll both shoulders slowly up, back, and down, then gently tilt ear toward shoulder to release upper-trap tension.',
        timerSeconds: 30,
      },
    ],
    notificationBody:
      '4-min timed shoulder mobility: doorway pec opener, wall slides, arm circles & neck release.',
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
        cue: 'Lie on your back with knees bent and feet hip-width apart. Squeeze your glutes to lift your hips into a straight line, then lower slowly.',
        sets: 2,
      },
      {
        id: 'clamshells',
        name: 'Clamshells',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        cue: 'Lie on your side with hips stacked and knees bent. Keep your feet together and open your top knee smoothly without rolling your pelvis back.',
        sets: 2,
      },
      {
        id: 'reverse-clamshells',
        name: 'Reverse clamshells',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        cue: 'Lie on your side with knees bent and resting together. Keep your knees touching while lifting your top foot and ankle upward.',
        sets: 2,
      },
    ],
    notificationBody:
      'Hip PT (2×10–15 reps): glute bridges, clamshells & reverse clamshells.',
  },
  {
    id: 'hip-pt-standing-marching',
    title: 'Standing Lower Body & Marching',
    category: 'hip-pt',
    trackingMode: 'reps',
    focusArea: 'Hip Labral PT',
    durationMinutes: 4,
    durationLabel: '2 × 10–15 reps',
    instruction: 'Standing calf raises, butt kickers, and marching knee raises.',
    exercises: [
      {
        id: 'calf-raises',
        name: 'Calf raises',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        cue: 'Hold a chair or wall lightly for balance. Rise smoothly onto the balls of both feet, pause briefly at the top, then lower with control.',
        sets: 2,
      },
      {
        id: 'butt-kickers',
        name: 'Butt kickers',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        cue: 'Stand tall holding support if needed. Bend one knee to curl your heel up toward your glute while keeping thighs aligned and torso upright.',
        sets: 2,
      },
      {
        id: 'marching-knee-raises',
        name: 'Knee raises (marching)',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        cue: 'Stand tall and lift one bent knee smoothly upward toward comfortable waist height in a slow march, keeping your hips level and core steady.',
        sets: 2,
      },
    ],
    notificationBody:
      'Standing PT break (2×10–15 reps): calf raises, butt kickers & marching knee raises.',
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
        cue: 'Keep weight on your standing leg with a soft knee. Glide the slider foot straight out to the side, then draw it smoothly back under your hip.',
        sets: 2,
      },
      {
        id: 'slider-45-back',
        name: 'Slider under one foot — backwards at 45°',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        cue: 'With your standing knee aligned over your toes, glide the slider foot diagonally backward at a 45° angle, then pull back with control.',
        sets: 2,
      },
      {
        id: 'slider-straight-back',
        name: 'Slider under one foot — straight back',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        cue: 'Keep your torso tall and glide the slider foot straight behind you into a controlled reach, then pull back smoothly to standing.',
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
        cue: 'Lie on your side with knees stacked and arms extended in front. Open your top arm across your chest toward the floor, following with your eyes.',
        timerSeconds: 45,
      },
      {
        id: 'external-rotation-flow',
        name: 'Gentle external rotation mobility flow',
        mode: 'time',
        prescription: '60s',
        cue: 'Keep your elbows tucked softly against your ribs at 90° and smoothly rotate both forearms outward, squeezing your shoulder blades.',
        timerSeconds: 60,
      },
      {
        id: 'cross-body',
        name: 'Cross-body posterior shoulder stretch',
        mode: 'time',
        prescription: '45s / side',
        cue: 'Bring one arm gently across your chest at shoulder level and use your opposite forearm to apply light pressure without shrugging.',
        timerSeconds: 45,
      },
    ],
    notificationBody:
      '4-min timed shoulder mobility: open-books, external rotation & cross-body stretch.',
  },
  {
    id: 'hip-pt-core-activations',
    title: 'Core & Muscle Activations',
    category: 'combo',
    trackingMode: 'mixed',
    focusArea: 'Hip PT & Core',
    durationMinutes: 4,
    durationLabel: 'Reps + 20–30s plank',
    instruction: 'Isometric quad & glute activations paired with 20–30s planks.',
    exercises: [
      {
        id: 'quad-activations',
        name: 'Quad activations',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        cue: 'Lie flat with one leg straight (optional small rolled towel under the knee). Tighten the front of your thigh and gently press the back of your knee down for 3–5 seconds per rep.',
        sets: 2,
      },
      {
        id: 'glute-activations',
        name: 'Glute activations',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        cue: 'Lie comfortably on your back with knees bent or straight. Gently squeeze your glutes together for 3–5 seconds without arching your lower back, then relax.',
        sets: 2,
      },
      {
        id: 'planks',
        name: 'Planks',
        mode: 'time',
        prescription: '20–30s',
        cue: 'Rest on your forearms with elbows directly under your shoulders. Brace your core and glutes to hold a straight line from head to heels for 20–30 seconds.',
        timerSeconds: 30,
      },
    ],
    notificationBody:
      'PT break: quad activations, glute activations (2×10–15 reps) & 20–30s plank.',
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
        cue: 'On hands and knees, round your spine gently upward (Cat), then smoothly soften your belly and lift your chest (Cow) with slow breaths.',
        sets: 2,
      },
      {
        id: 'all-fours-kickbacks',
        name: 'On all fours doing kickbacks',
        mode: 'reps',
        prescription: '2 × 10–15 reps',
        cue: 'Hands under shoulders, knees under hips. Brace your core and press one leg smoothly behind you while keeping your pelvis level.',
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
