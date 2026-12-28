import React from 'react';
import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  G,
  Line,
  Path,
  Polygon,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import { COLORS, RADII } from '../constants/theme';

const INK = '#193B31';
const PRIMARY = '#1B6B56';
const GHOST = '#9CC0B3';
const ARROW = '#E2713B';
const PROP_FILL = '#E8F0EC';
const PROP_STROKE = '#B4C9C0';
const FLOOR = '#CEDBD5';
const LABEL = '#587068';

const EXERCISE_IMAGES: Record<string, ImageSourcePropType> = {
  'standing-kickbacks': require('../../assets/exercises/standing-kickbacks.jpg'),
  'standing-side-kicks': require('../../assets/exercises/standing-side-kicks.jpg'),
  'single-leg-step-ups': require('../../assets/exercises/single-leg-step-ups.jpg'),
  'walking-big-steps': require('../../assets/exercises/walking-big-steps.jpg'),
  'banded-side-steps': require('../../assets/exercises/banded-side-steps.jpg'),
  'glute-bridges': require('../../assets/exercises/glute-bridges.jpg'),
  clamshells: require('../../assets/exercises/clamshells.jpg'),
  'reverse-clamshells': require('../../assets/exercises/reverse-clamshells.jpg'),
  'cat-cow': require('../../assets/exercises/cat-cow.jpg'),
  'all-fours-kickbacks': require('../../assets/exercises/all-fours-kickbacks.jpg'),
  'slider-sideways': require('../../assets/exercises/slider-sideways.jpg'),
  'slider-45-back': require('../../assets/exercises/slider-45-back.jpg'),
  'slider-straight-back': require('../../assets/exercises/slider-straight-back.jpg'),
};

interface ExerciseDiagramProps {
  exerciseId: string;
}

function FloorLine({ y = 112 }: { y?: number }) {
  return (
    <Line
      x1={16}
      y1={y}
      x2={244}
      y2={y}
      stroke={FLOOR}
      strokeWidth={1.6}
      strokeLinecap="round"
    />
  );
}

function Mat({ x = 36, y = 107, width = 188 }: { x?: number; y?: number; width?: number }) {
  return (
    <Rect
      x={x}
      y={y}
      width={width}
      height={6}
      rx={3}
      fill={PROP_FILL}
      stroke={PROP_STROKE}
      strokeWidth={1}
    />
  );
}

function ArrowHead({
  x,
  y,
  angleDeg,
  color = ARROW,
}: {
  x: number;
  y: number;
  angleDeg: number;
  color?: string;
}) {
  return (
    <G transform={`translate(${x}, ${y}) rotate(${angleDeg})`}>
      <Polygon points="0,0 -8,-4 -6,0 -8,4" fill={color} />
    </G>
  );
}

function JointDot({ cx, cy }: { cx: number; cy: number }) {
  return <Circle cx={cx} cy={cy} r={2.2} fill={COLORS.white} stroke={INK} strokeWidth={1.2} />;
}

export function ExerciseDiagram({ exerciseId }: ExerciseDiagramProps) {
  const realisticSource = EXERCISE_IMAGES[exerciseId];

  if (realisticSource) {
    return (
      <View style={styles.photoFrame}>
        <Image
          source={realisticSource}
          style={styles.photoImage}
          resizeMode="contain"
          accessibilityLabel={`3D physical therapy illustration for ${exerciseId}`}
        />
      </View>
    );
  }

  return (
    <View style={styles.frame}>
      <Svg width="100%" height={134} viewBox="0 0 260 128">
        {renderFallbackSvg(exerciseId)}
      </Svg>
    </View>
  );
}

function renderFallbackSvg(id: string): React.ReactNode {
  switch (id) {
    case 'doorway-pec':
      return (
        <G>
          <FloorLine />
          <Rect x={162} y={14} width={12} height={98} rx={2} fill={PROP_FILL} stroke={PROP_STROKE} strokeWidth={1.6} />
          <SvgText x={178} y={26} fontSize={8} fontWeight="700" fill={LABEL}>WALL /</SvgText>
          <SvgText x={178} y={36} fontSize={8} fontWeight="700" fill={LABEL}>FRAME</SvgText>
          <Circle cx={116} cy={26} r={8.5} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Line x1={116} y1={35} x2={114} y2={70} stroke={INK} strokeWidth={6.5} strokeLinecap="round" />
          <Path d="M 118 44 L 160 44 L 160 22" fill="none" stroke={PRIMARY} strokeWidth={5.2} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M 114 70 L 130 92 L 136 110" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M 114 70 L 100 92 L 94 110" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <Line x1={124} y1={58} x2={148} y2={58} stroke={ARROW} strokeWidth={2.4} strokeLinecap="round" />
          <ArrowHead x={152} y={58} angleDeg={0} />
          <SvgText x={70} y={54} fontSize={8.5} fontWeight="700" fill={ARROW}>OPEN CHEST</SvgText>
        </G>
      );

    case 'wall-slides-hold':
      return (
        <G>
          <FloorLine />
          <Rect x={76} y={12} width={108} height={100} rx={4} fill={PROP_FILL} stroke={PROP_STROKE} strokeWidth={1.2} />
          <SvgText x={84} y={24} fontSize={8} fontWeight="700" fill={LABEL}>WALL</SvgText>
          <Path d="M 118 44 L 96 52 L 92 36" fill="none" stroke={GHOST} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="3 3" />
          <Path d="M 142 44 L 164 52 L 168 36" fill="none" stroke={GHOST} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="3 3" />
          <Circle cx={130} cy={30} r={8} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Rect x={119} y={40} width={22} height={32} rx={8} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Path d="M 119 44 L 104 30 L 96 16" fill="none" stroke={PRIMARY} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M 141 44 L 156 30 L 164 16" fill="none" stroke={PRIMARY} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <Line x1={124} y1={72} x2={124} y2={110} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <Line x1={136} y1={72} x2={136} y2={110} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <Line x1={84} y1={52} x2={84} y2={30} stroke={ARROW} strokeWidth={2.2} strokeLinecap="round" />
          <ArrowHead x={84} y={27} angleDeg={-90} />
          <Line x1={176} y1={52} x2={176} y2={30} stroke={ARROW} strokeWidth={2.2} strokeLinecap="round" />
          <ArrowHead x={176} y={27} angleDeg={-90} />
          <SvgText x={190} y={44} fontSize={8.5} fontWeight="700" fill={ARROW}>SLIDE UP</SvgText>
        </G>
      );

    case 'neck-shoulder-unwind':
      return (
        <G>
          <Circle cx={130} cy={34} r={13} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Path d="M 96 112 L 100 66 Q 102 54 118 54 L 142 54 Q 158 54 160 66 L 164 112" fill={PROP_FILL} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
          <Path d="M 112 24 Q 130 10 148 24" fill="none" stroke={PRIMARY} strokeWidth={2} strokeDasharray="3 3" />
          <Path d="M 88 64 A 13 13 0 1 1 99 76" fill="none" stroke={ARROW} strokeWidth={2.3} strokeLinecap="round" />
          <ArrowHead x={100} y={76} angleDeg={140} />
          <Path d="M 172 64 A 13 13 0 1 0 161 76" fill="none" stroke={ARROW} strokeWidth={2.3} strokeLinecap="round" />
          <ArrowHead x={160} y={76} angleDeg={40} />
          <SvgText x={178} y={48} fontSize={8.5} fontWeight="700" fill={ARROW}>SLOW ROLLS</SvgText>
        </G>
      );

    case 'open-book':
      return (
        <G>
          <FloorLine y={112} />
          <Mat />
          <Circle cx={76} cy={78} r={8.5} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Line x1={86} y1={82} x2={140} y2={86} stroke={INK} strokeWidth={6.5} strokeLinecap="round" />
          <Path d="M 140 86 L 172 72 L 164 102" fill="none" stroke={INK} strokeWidth={5.2} strokeLinecap="round" strokeLinejoin="round" />
          <Line x1={96} y1={84} x2={132} y2={102} stroke={GHOST} strokeWidth={4.5} strokeLinecap="round" />
          <Line x1={96} y1={82} x2={116} y2={38} stroke={PRIMARY} strokeWidth={5.2} strokeLinecap="round" />
          <JointDot cx={96} cy={82} />
          <Path d="M 134 92 Q 144 56 122 36" fill="none" stroke={ARROW} strokeWidth={2.4} strokeLinecap="round" />
          <ArrowHead x={119} y={34} angleDeg={-145} />
          <SvgText x={138} y={44} fontSize={8.5} fontWeight="700" fill={ARROW}>OPEN CHEST</SvgText>
        </G>
      );

    case 'external-rotation-flow':
      return (
        <G>
          <Circle cx={130} cy={26} r={10} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Rect x={112} y={40} width={36} height={54} rx={10} fill={PROP_FILL} stroke={INK} strokeWidth={2.2} />
          <Path d="M 112 48 L 106 72 L 74 68" fill="none" stroke={PRIMARY} strokeWidth={5.2} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M 148 48 L 154 72 L 186 68" fill="none" stroke={PRIMARY} strokeWidth={5.2} strokeLinecap="round" strokeLinejoin="round" />
          <JointDot cx={106} cy={72} />
          <JointDot cx={154} cy={72} />
          <Path d="M 102 86 Q 84 86 74 75" fill="none" stroke={ARROW} strokeWidth={2.3} strokeLinecap="round" />
          <ArrowHead x={72} y={73} angleDeg={-140} />
          <Path d="M 158 86 Q 176 86 186 75" fill="none" stroke={ARROW} strokeWidth={2.3} strokeLinecap="round" />
          <ArrowHead x={188} y={73} angleDeg={-40} />
          <SvgText x={88} y={114} fontSize={8.5} fontWeight="700" fill={ARROW}>ELBOWS TUCKED · ROTATE OUT</SvgText>
        </G>
      );

    case 'cross-body':
      return (
        <G>
          <Circle cx={130} cy={26} r={10} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Rect x={112} y={40} width={36} height={54} rx={10} fill={PROP_FILL} stroke={INK} strokeWidth={2.2} />
          <Line x1={148} y1={50} x2={92} y2={52} stroke={PRIMARY} strokeWidth={5.5} strokeLinecap="round" />
          <Path d="M 112 52 L 106 72 L 114 48" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
          <Line x1={146} y1={66} x2={116} y2={66} stroke={ARROW} strokeWidth={2.3} strokeLinecap="round" />
          <ArrowHead x={112} y={66} angleDeg={180} />
          <SvgText x={88} y={112} fontSize={8.5} fontWeight="700" fill={ARROW}>GENTLE PULL ACROSS</SvgText>
        </G>
      );

    default:
      return (
        <G>
          <FloorLine />
          <Circle cx={130} cy={34} r={10} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Line x1={130} y1={45} x2={130} y2={80} stroke={PRIMARY} strokeWidth={6} strokeLinecap="round" />
          <Line x1={130} y1={80} x2={116} y2={110} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <Line x1={130} y1={80} x2={144} y2={110} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        </G>
      );
  }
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
  frame: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: '#DCE6E1',
    overflow: 'hidden',
  },
});
