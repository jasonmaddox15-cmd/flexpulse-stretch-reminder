import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Ellipse,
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
  return (
    <View style={styles.frame}>
      <Svg width="100%" height={128} viewBox="0 0 260 128">
        {renderExerciseArt(exerciseId)}
      </Svg>
    </View>
  );
}

function renderExerciseArt(id: string): React.ReactNode {
  switch (id) {
    case 'standing-kickbacks':
      return (
        <G>
          <FloorLine />
          {/* Support counter / chair back on left */}
          <Rect x={62} y={54} width={8} height={58} rx={2} fill={PROP_FILL} stroke={PROP_STROKE} strokeWidth={1.2} />
          <Rect x={48} y={52} width={28} height={6} rx={2} fill={PROP_FILL} stroke={PROP_STROKE} strokeWidth={1.2} />
          <SvgText x={49} y={46} fontSize={8} fontWeight="700" fill={LABEL}>SUPPORT</SvgText>

          {/* Ghost starting leg */}
          <Line x1={122} y1={66} x2={125} y2={110} stroke={GHOST} strokeWidth={5} strokeLinecap="round" strokeDasharray="4 4" />

          {/* Active standing figure (side profile facing left toward support) */}
          <Circle cx={120} cy={22} r={8.5} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          {/* Torso */}
          <Line x1={120} y1={31} x2={122} y2={66} stroke={INK} strokeWidth={6.5} strokeLinecap="round" />
          {/* Arm reaching forward to support */}
          <Path d="M 118 39 L 94 49 L 74 52" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
          {/* Standing leg */}
          <Path d="M 122 66 L 120 90 L 120 110 L 111 110" fill="none" stroke={INK} strokeWidth={5.2} strokeLinecap="round" strokeLinejoin="round" />
          {/* Extended back kickback leg */}
          <Path d="M 122 66 L 148 84 L 172 100 L 166 105" fill="none" stroke={PRIMARY} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
          <JointDot cx={122} cy={66} />

          {/* Curved kickback arrow */}
          <Path d="M 134 106 Q 156 106 174 92" fill="none" stroke={ARROW} strokeWidth={2.4} strokeLinecap="round" />
          <ArrowHead x={176} y={90} angleDeg={-38} />
          <SvgText x={152} y={72} fontSize={8.5} fontWeight="700" fill={ARROW}>EXTEND BACK</SvgText>
        </G>
      );

    case 'standing-side-kicks':
      return (
        <G>
          <FloorLine />
          {/* Support chair on left */}
          <Rect x={62} y={56} width={7} height={56} rx={2} fill={PROP_FILL} stroke={PROP_STROKE} strokeWidth={1.2} />
          <Rect x={52} y={54} width={22} height={6} rx={2} fill={PROP_FILL} stroke={PROP_STROKE} strokeWidth={1.2} />

          {/* Ghost starting outer leg */}
          <Line x1={134} y1={66} x2={138} y2={110} stroke={GHOST} strokeWidth={5} strokeLinecap="round" strokeDasharray="4 4" />

          {/* Front-facing standing figure */}
          <Circle cx={126} cy={22} r={8.5} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Rect x={115} y={32} width={22} height={34} rx={8} fill={PROP_FILL} stroke={INK} strokeWidth={2.2} />
          {/* Left arm resting on chair, right arm on hip */}
          <Path d="M 115 38 L 94 49 L 74 54" fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M 137 38 L 148 52 L 138 62" fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
          {/* Standing leg */}
          <Line x1={120} y1={66} x2={120} y2={110} stroke={INK} strokeWidth={5.2} strokeLinecap="round" />
          <Line x1={115} y1={110} x2={125} y2={110} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          {/* Abducted side leg */}
          <Line x1={133} y1={66} x2={166} y2={98} stroke={PRIMARY} strokeWidth={5.5} strokeLinecap="round" />
          <Line x1={164} y1={100} x2={171} y2={94} stroke={PRIMARY} strokeWidth={4} strokeLinecap="round" />
          <JointDot cx={133} cy={66} />

          {/* Sideways lift arrow */}
          <Path d="M 145 107 Q 166 105 178 90" fill="none" stroke={ARROW} strokeWidth={2.4} strokeLinecap="round" />
          <ArrowHead x={179} y={88} angleDeg={-52} />
          <SvgText x={156} y={70} fontSize={8.5} fontWeight="700" fill={ARROW}>LIFT TO SIDE</SvgText>
        </G>
      );

    case 'single-leg-step-ups':
      return (
        <G>
          <FloorLine />
          {/* Step box */}
          <Rect x={128} y={84} width={78} height={28} rx={4} fill={PROP_FILL} stroke={PROP_STROKE} strokeWidth={1.6} />
          <SvgText x={156} y={101} fontSize={8.5} fontWeight="700" fill={LABEL}>STEP</SvgText>

          {/* Ghost lower stance */}
          <Circle cx={94} cy={38} r={7.5} fill="none" stroke={GHOST} strokeWidth={1.6} strokeDasharray="3 3" />
          <Line x1={96} y1={46} x2={100} y2={76} stroke={GHOST} strokeWidth={4.5} strokeLinecap="round" strokeDasharray="3 3" />
          <Line x1={100} y1={76} x2={92} y2={110} stroke={GHOST} strokeWidth={4.5} strokeLinecap="round" strokeDasharray="3 3" />

          {/* Active stepping-up figure on step */}
          <Circle cx={154} cy={18} r={8} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Line x1={154} y1={27} x2={152} y2={56} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          {/* Arms swinging naturally for balance */}
          <Path d="M 152 34 L 138 46 L 132 54" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M 155 34 L 168 44 L 172 36" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          {/* Working leg driving up on step */}
          <Path d="M 152 56 L 158 70 L 154 83 L 164 83" fill="none" stroke={PRIMARY} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
          {/* Trailing leg lifting off floor */}
          <Path d="M 150 56 L 134 74 L 122 96" fill="none" stroke={INK} strokeWidth={4.8} strokeLinecap="round" strokeLinejoin="round" />
          <JointDot cx={152} cy={56} />

          {/* Upward drive arrow */}
          <Path d="M 110 74 Q 118 44 136 32" fill="none" stroke={ARROW} strokeWidth={2.4} strokeLinecap="round" />
          <ArrowHead x={138} y={30} angleDeg={-35} />
          <SvgText x={64} y={24} fontSize={8.5} fontWeight="700" fill={ARROW}>DRIVE UP</SvgText>
        </G>
      );

    case 'walking-big-steps':
      return (
        <G>
          <FloorLine />
          {/* Forward stride silhouette */}
          <Circle cx={136} cy={22} r={8.5} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Line x1={134} y1={31} x2={126} y2={66} stroke={INK} strokeWidth={6.5} strokeLinecap="round" />
          {/* Opposite swinging arms */}
          <Path d="M 132 38 L 152 48 L 162 42" fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M 131 38 L 112 52 L 102 60" fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
          {/* Long front stride leg */}
          <Path d="M 126 66 L 152 84 L 164 110 L 175 110" fill="none" stroke={PRIMARY} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
          {/* Long trailing leg */}
          <Path d="M 126 66 L 106 88 L 86 108 L 78 106" fill="none" stroke={INK} strokeWidth={5.2} strokeLinecap="round" strokeLinejoin="round" />
          <JointDot cx={126} cy={66} />

          {/* Stride length arrow */}
          <Line x1={96} y1={118} x2={166} y2={118} stroke={ARROW} strokeWidth={2.2} strokeLinecap="round" />
          <ArrowHead x={170} y={118} angleDeg={0} />
          {/* Forward movement arrow */}
          <Line x1={164} y1={28} x2={204} y2={28} stroke={ARROW} strokeWidth={2.2} strokeLinecap="round" />
          <ArrowHead x={208} y={28} angleDeg={0} />
          <SvgText x={162} y={20} fontSize={8.5} fontWeight="700" fill={ARROW}>LONG STRIDE</SvgText>
        </G>
      );

    case 'banded-side-steps':
      return (
        <G>
          <FloorLine />
          {/* Front athletic mini-squat stance */}
          <Circle cx={130} cy={22} r={8.5} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Rect x={118} y={32} width={24} height={32} rx={8} fill={PROP_FILL} stroke={INK} strokeWidth={2.2} />
          {/* Hands at hips */}
          <Path d="M 118 39 L 107 52 L 117 60" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M 142 39 L 153 52 L 143 60" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          {/* Legs in slight athletic stance */}
          <Path d="M 122 64 L 108 86 L 106 110 L 98 110" fill="none" stroke={PRIMARY} strokeWidth={5.4} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M 138 64 L 152 86 L 154 110 L 162 110" fill="none" stroke={PRIMARY} strokeWidth={5.4} strokeLinecap="round" strokeLinejoin="round" />

          {/* Highlighted resistance band around knees */}
          <Rect x={102} y={79} width={56} height={9} rx={4.5} fill={ARROW} opacity={0.92} />
          <SvgText x={170} y={86} fontSize={8.5} fontWeight="700" fill={ARROW}>BAND</SvgText>

          {/* Lateral step arrows left and right */}
          <Line x1={88} y1={100} x2={58} y2={100} stroke={ARROW} strokeWidth={2.2} strokeLinecap="round" />
          <ArrowHead x={54} y={100} angleDeg={180} />
          <Line x1={172} y1={100} x2={202} y2={100} stroke={ARROW} strokeWidth={2.2} strokeLinecap="round" />
          <ArrowHead x={206} y={100} angleDeg={0} />
          <SvgText x={172} y={118} fontSize={8} fontWeight="700" fill={LABEL}>STEP SIDEWAYS</SvgText>
        </G>
      );

    case 'glute-bridges':
      return (
        <G>
          <FloorLine y={112} />
          <Mat />
          {/* Ghost resting flat hips */}
          <Path d="M 78 102 L 128 102 L 154 78" fill="none" stroke={GHOST} strokeWidth={4.5} strokeLinecap="round" strokeDasharray="4 4" />

          {/* Active bridge pose: shoulders on mat, hips lifted in straight line */}
          <Circle cx={60} cy={97} r={8.5} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          {/* Upper back -> lifted hips -> knees -> planted feet */}
          <Path d="M 70 102 L 128 66 L 166 64 L 176 105 L 190 105" fill="none" stroke={PRIMARY} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          {/* Arms flat along mat */}
          <Line x1={76} y1={104} x2={122} y2={104} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <JointDot cx={128} cy={66} />

          {/* Upward hip lift arrow */}
          <Line x1={124} y1={96} x2={124} y2={76} stroke={ARROW} strokeWidth={2.4} strokeLinecap="round" />
          <ArrowHead x={124} y={73} angleDeg={-90} />
          <SvgText x={96} y={48} fontSize={8.5} fontWeight="700" fill={ARROW}>LIFT HIPS</SvgText>
        </G>
      );

    case 'clamshells':
      return (
        <G>
          <FloorLine y={112} />
          <Mat />
          {/* Side-lying figure: head on left, hips center, feet staying together on right */}
          <Circle cx={62} cy={92} r={8.5} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Path d="M 72 95 L 124 95" fill="none" stroke={INK} strokeWidth={6.5} strokeLinecap="round" />
          {/* Bottom arm supporting head */}
          <Path d="M 76 96 L 60 103 L 48 97" fill="none" stroke={INK} strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round" />
          {/* Bottom bent leg resting flat on mat */}
          <Path d="M 124 95 L 164 98 L 146 105" fill="none" stroke={GHOST} strokeWidth={5.2} strokeLinecap="round" strokeLinejoin="round" />
          {/* Top leg opening knee upward while feet stay stacked */}
          <Path d="M 124 93 L 162 66 L 148 103" fill="none" stroke={PRIMARY} strokeWidth={5.6} strokeLinecap="round" strokeLinejoin="round" />
          <JointDot cx={124} cy={94} />
          {/* Feet stacked callout */}
          <Circle cx={148} cy={104} r={3.5} fill={ARROW} />
          <SvgText x={156} y={104} fontSize={7.5} fontWeight="700" fill={LABEL}>FEET TOGETHER</SvgText>

          {/* Opening knee arc arrow */}
          <Path d="M 168 92 Q 178 76 169 63" fill="none" stroke={ARROW} strokeWidth={2.4} strokeLinecap="round" />
          <ArrowHead x={167} y={60} angleDeg={-125} />
          <SvgText x={144} y={48} fontSize={8.5} fontWeight="700" fill={ARROW}>OPEN KNEE</SvgText>
        </G>
      );

    case 'reverse-clamshells':
      return (
        <G>
          <FloorLine y={112} />
          <Mat />
          {/* Side-lying figure */}
          <Circle cx={60} cy={92} r={8.5} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Path d="M 70 95 L 122 95" fill="none" stroke={INK} strokeWidth={6.5} strokeLinecap="round" />
          {/* Bottom leg */}
          <Path d="M 122 95 L 160 95 L 184 103" fill="none" stroke={GHOST} strokeWidth={5.2} strokeLinecap="round" strokeLinejoin="round" />
          {/* Top leg: thigh stays down on bottom knee while foot/ankle lifts up */}
          <Path d="M 122 93 L 160 93 L 182 66" fill="none" stroke={PRIMARY} strokeWidth={5.6} strokeLinecap="round" strokeLinejoin="round" />
          {/* Knees pinned together */}
          <Circle cx={160} cy={94} r={3.5} fill={ARROW} />
          <SvgText x={136} y={106} fontSize={7.5} fontWeight="700" fill={LABEL}>KNEES TOGETHER</SvgText>

          {/* Curved upward arrow at foot/ankle */}
          <Path d="M 190 98 Q 200 80 190 66" fill="none" stroke={ARROW} strokeWidth={2.4} strokeLinecap="round" />
          <ArrowHead x={188} y={63} angleDeg={-125} />
          <SvgText x={166} y={50} fontSize={8.5} fontWeight="700" fill={ARROW}>LIFT FOOT</SvgText>
        </G>
      );

    case 'slider-sideways':
      return (
        <G>
          <FloorLine />
          {/* Front-facing standing figure */}
          <Circle cx={116} cy={22} r={8.5} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Rect x={105} y={32} width={22} height={33} rx={8} fill={PROP_FILL} stroke={INK} strokeWidth={2.2} />
          {/* Arms out lightly for balance */}
          <Line x1={105} y1={40} x2={88} y2={52} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <Line x1={127} y1={40} x2={144} y2={52} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          {/* Standing bent-knee support leg */}
          <Path d="M 110 65 L 106 88 L 108 110 L 100 110" fill="none" stroke={INK} strokeWidth={5.2} strokeLinecap="round" strokeLinejoin="round" />
          {/* Sliding leg extending out to side */}
          <Line x1={122} y1={65} x2={176} y2={106} stroke={PRIMARY} strokeWidth={5.4} strokeLinecap="round" />
          {/* Slider disc under foot */}
          <Ellipse cx={180} cy={110} rx={13} ry={3.8} fill={ARROW} />
          <SvgText x={165} y={124} fontSize={8} fontWeight="700" fill={ARROW}>SLIDER</SvgText>

          {/* Horizontal slide out-and-back arrow */}
          <Line x1={134} y1={108} x2={162} y2={108} stroke={ARROW} strokeWidth={2.2} strokeLinecap="round" />
          <ArrowHead x={165} y={108} angleDeg={0} />
          <SvgText x={156} y={76} fontSize={8.5} fontWeight="700" fill={ARROW}>SLIDE SIDEWAYS</SvgText>
        </G>
      );

    case 'slider-45-back':
      return (
        <G>
          <FloorLine />
          {/* 45-degree angle guideline on floor */}
          <Line x1={108} y1={110} x2={182} y2={110} stroke={PROP_STROKE} strokeWidth={1.3} strokeDasharray="3 3" />
          <Line x1={108} y1={110} x2={166} y2={88} stroke={ARROW} strokeWidth={1.6} strokeDasharray="3 3" />
          <Path d="M 134 110 A 26 26 0 0 0 130 101" fill="none" stroke={ARROW} strokeWidth={1.6} />
          <SvgText x={138} y={107} fontSize={8.5} fontWeight="800" fill={ARROW}>45°</SvgText>

          {/* Figure */}
          <Circle cx={106} cy={22} r={8.5} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Line x1={106} y1={31} x2={108} y2={65} stroke={INK} strokeWidth={6.5} strokeLinecap="round" />
          <Path d="M 106 39 L 90 50 L 96 60" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          {/* Standing leg */}
          <Path d="M 108 65 L 104 88 L 106 110 L 97 110" fill="none" stroke={INK} strokeWidth={5.2} strokeLinecap="round" strokeLinejoin="round" />
          {/* Diagonal 45-deg back sliding leg */}
          <Line x1={110} y1={65} x2={172} y2={92} stroke={PRIMARY} strokeWidth={5.4} strokeLinecap="round" />
          {/* Slider disc */}
          <Ellipse cx={177} cy={95} rx={12} ry={3.8} fill={ARROW} />

          {/* Diagonal arrow */}
          <Line x1={134} y1={72} x2={170} y2={82} stroke={ARROW} strokeWidth={2.2} strokeLinecap="round" />
          <ArrowHead x={174} y={83} angleDeg={16} />
          <SvgText x={144} y={62} fontSize={8.5} fontWeight="700" fill={ARROW}>BACK AT 45°</SvgText>
        </G>
      );

    case 'slider-straight-back':
      return (
        <G>
          <FloorLine />
          {/* Side profile figure facing left */}
          <Circle cx={104} cy={24} r={8.5} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Line x1={104} y1={33} x2={108} y2={67} stroke={INK} strokeWidth={6.5} strokeLinecap="round" />
          {/* Arms forward for balance */}
          <Path d="M 105 41 L 84 48 L 76 46" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          {/* Front standing leg with soft bend */}
          <Path d="M 108 67 L 98 88 L 102 110 L 92 110" fill="none" stroke={INK} strokeWidth={5.2} strokeLinecap="round" strokeLinejoin="round" />
          {/* Back sliding leg reaching straight behind */}
          <Line x1={110} y1={67} x2={176} y2={106} stroke={PRIMARY} strokeWidth={5.4} strokeLinecap="round" />
          {/* Slider disc under back foot */}
          <Ellipse cx={180} cy={110} rx={13} ry={3.8} fill={ARROW} />
          <SvgText x={165} y={124} fontSize={8} fontWeight="700" fill={ARROW}>SLIDER</SvgText>

          {/* Straight back arrow */}
          <Line x1={136} y1={108} x2={162} y2={108} stroke={ARROW} strokeWidth={2.2} strokeLinecap="round" />
          <ArrowHead x={166} y={108} angleDeg={0} />
          <SvgText x={148} y={76} fontSize={8.5} fontWeight="700" fill={ARROW}>STRAIGHT BACK</SvgText>
        </G>
      );

    case 'cat-cow':
      return (
        <G>
          <FloorLine y={112} />
          {/* Left panel: CAT (arched up) */}
          <SvgText x={58} y={20} fontSize={9} fontWeight="800" fill={PRIMARY}>CAT ↑</SvgText>
          <Circle cx={44} cy={70} r={6.5} fill={COLORS.white} stroke={INK} strokeWidth={2} />
          {/* Arched back */}
          <Path d="M 52 66 Q 74 42 96 66" fill="none" stroke={PRIMARY} strokeWidth={5.5} strokeLinecap="round" />
          {/* Arms & knees */}
          <Line x1={54} y1={67} x2={52} y2={108} stroke={INK} strokeWidth={4.2} strokeLinecap="round" />
          <Path d="M 96 66 L 96 107 L 114 107" fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
          {/* Upward arch arrow */}
          <Line x1={74} y1={72} x2={74} y2={58} stroke={ARROW} strokeWidth={2} strokeLinecap="round" />
          <ArrowHead x={74} y={55} angleDeg={-90} />

          {/* Divider */}
          <Line x1={130} y1={24} x2={130} y2={104} stroke={FLOOR} strokeWidth={1.2} strokeDasharray="3 3" />

          {/* Right panel: COW (dipped down) */}
          <SvgText x={174} y={20} fontSize={9} fontWeight="800" fill={PRIMARY}>COW ↓</SvgText>
          <Circle cx={154} cy={54} r={6.5} fill={COLORS.white} stroke={INK} strokeWidth={2} />
          {/* Gently dipped spine */}
          <Path d="M 162 60 Q 186 78 210 62" fill="none" stroke={PRIMARY} strokeWidth={5.5} strokeLinecap="round" />
          <Line x1={164} y1={62} x2={162} y2={108} stroke={INK} strokeWidth={4.2} strokeLinecap="round" />
          <Path d="M 210 62 L 210 107 L 228 107" fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
          {/* Downward dip arrow */}
          <Line x1={186} y1={48} x2={186} y2={62} stroke={ARROW} strokeWidth={2} strokeLinecap="round" />
          <ArrowHead x={186} y={65} angleDeg={90} />
        </G>
      );

    case 'all-fours-kickbacks':
      return (
        <G>
          <FloorLine y={112} />
          <Mat />
          {/* Quadruped figure facing left */}
          <Circle cx={72} cy={56} r={8} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          {/* Neutral flat torso */}
          <Line x1={82} y1={60} x2={136} y2={60} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          {/* Supporting arms */}
          <Line x1={86} y1={62} x2={84} y2={105} stroke={INK} strokeWidth={4.6} strokeLinecap="round" />
          {/* Supporting knee */}
          <Path d="M 134 62 L 134 105 L 154 105" fill="none" stroke={INK} strokeWidth={4.8} strokeLinecap="round" strokeLinejoin="round" />
          {/* Ghost starting knee */}
          <Line x1={136} y1={62} x2={140} y2={98} stroke={GHOST} strokeWidth={4.5} strokeLinecap="round" strokeDasharray="4 4" />
          {/* Extended kickback leg straight behind */}
          <Path d="M 136 60 L 172 56 L 204 54 L 204 46" fill="none" stroke={PRIMARY} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
          <JointDot cx={136} cy={60} />

          {/* Kickback arrow */}
          <Path d="M 164 88 Q 186 80 198 64" fill="none" stroke={ARROW} strokeWidth={2.4} strokeLinecap="round" />
          <ArrowHead x={200} y={61} angleDeg={-55} />
          <SvgText x={158} y={38} fontSize={8.5} fontWeight="700" fill={ARROW}>PRESS BACK</SvgText>
        </G>
      );

    case 'doorway-pec':
      return (
        <G>
          <FloorLine />
          {/* Doorway vertical frame */}
          <Rect x={162} y={14} width={12} height={98} rx={2} fill={PROP_FILL} stroke={PROP_STROKE} strokeWidth={1.6} />
          <SvgText x={178} y={26} fontSize={8} fontWeight="700" fill={LABEL}>WALL /</SvgText>
          <SvgText x={178} y={36} fontSize={8} fontWeight="700" fill={LABEL}>FRAME</SvgText>

          {/* Standing person leaning gently forward with forearm on frame */}
          <Circle cx={116} cy={26} r={8.5} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Line x1={116} y1={35} x2={114} y2={70} stroke={INK} strokeWidth={6.5} strokeLinecap="round" />
          {/* Forearm bent at 90 deg braced on frame */}
          <Path d="M 118 44 L 160 44 L 160 22" fill="none" stroke={PRIMARY} strokeWidth={5.2} strokeLinecap="round" strokeLinejoin="round" />
          {/* Split stance legs */}
          <Path d="M 114 70 L 130 92 L 136 110" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M 114 70 L 100 92 L 94 110" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />

          {/* Gentle chest forward arrow */}
          <Line x1={124} y1={58} x2={148} y2={58} stroke={ARROW} strokeWidth={2.4} strokeLinecap="round" />
          <ArrowHead x={152} y={58} angleDeg={0} />
          <SvgText x={70} y={54} fontSize={8.5} fontWeight="700" fill={ARROW}>OPEN CHEST</SvgText>
        </G>
      );

    case 'wall-slides-hold':
      return (
        <G>
          <FloorLine />
          {/* Subtle wall panel behind figure */}
          <Rect x={76} y={12} width={108} height={100} rx={4} fill={PROP_FILL} stroke={PROP_STROKE} strokeWidth={1.2} />
          <SvgText x={84} y={24} fontSize={8} fontWeight="700" fill={LABEL}>WALL</SvgText>

          {/* Ghost lower W arm position */}
          <Path d="M 118 44 L 96 52 L 92 36" fill="none" stroke={GHOST} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="3 3" />
          <Path d="M 142 44 L 164 52 L 168 36" fill="none" stroke={GHOST} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="3 3" />

          {/* Front figure sliding arms overhead into Y */}
          <Circle cx={130} cy={30} r={8} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Rect x={119} y={40} width={22} height={32} rx={8} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          {/* Overhead Y arms */}
          <Path d="M 119 44 L 104 30 L 96 16" fill="none" stroke={PRIMARY} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M 141 44 L 156 30 L 164 16" fill="none" stroke={PRIMARY} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          {/* Legs */}
          <Line x1={124} y1={72} x2={124} y2={110} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <Line x1={136} y1={72} x2={136} y2={110} stroke={INK} strokeWidth={5} strokeLinecap="round" />

          {/* Upward glide arrows */}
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
          {/* Upper body centered bust */}
          <Circle cx={130} cy={34} r={13} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Path d="M 96 112 L 100 66 Q 102 54 118 54 L 142 54 Q 158 54 160 66 L 164 112" fill={PROP_FILL} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
          {/* Gentle neck tilt arc */}
          <Path d="M 112 24 Q 130 10 148 24" fill="none" stroke={PRIMARY} strokeWidth={2} strokeDasharray="3 3" />
          {/* Shoulder roll circular arrows on left & right shoulders */}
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
          {/* Top-down / 3/4 side-lying open book */}
          <Circle cx={76} cy={78} r={8.5} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Line x1={86} y1={82} x2={140} y2={86} stroke={INK} strokeWidth={6.5} strokeLinecap="round" />
          {/* Stacked bent knees */}
          <Path d="M 140 86 L 172 72 L 164 102" fill="none" stroke={INK} strokeWidth={5.2} strokeLinecap="round" strokeLinejoin="round" />
          {/* Bottom arm straight forward */}
          <Line x1={96} y1={84} x2={132} y2={102} stroke={GHOST} strokeWidth={4.5} strokeLinecap="round" />
          {/* Top arm opening up & across in wide arc */}
          <Line x1={96} y1={82} x2={116} y2={38} stroke={PRIMARY} strokeWidth={5.2} strokeLinecap="round" />
          <JointDot cx={96} cy={82} />

          {/* Wide open-book arc arrow */}
          <Path d="M 134 92 Q 144 56 122 36" fill="none" stroke={ARROW} strokeWidth={2.4} strokeLinecap="round" />
          <ArrowHead x={119} y={34} angleDeg={-145} />
          <SvgText x={138} y={44} fontSize={8.5} fontWeight="700" fill={ARROW}>OPEN CHEST</SvgText>
        </G>
      );

    case 'external-rotation-flow':
      return (
        <G>
          {/* Upper torso front view */}
          <Circle cx={130} cy={26} r={10} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Rect x={112} y={40} width={36} height={54} rx={10} fill={PROP_FILL} stroke={INK} strokeWidth={2.2} />
          {/* Elbows tucked at ribs, forearms rotating outward */}
          <Path d="M 112 48 L 106 72 L 74 68" fill="none" stroke={PRIMARY} strokeWidth={5.2} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M 148 48 L 154 72 L 186 68" fill="none" stroke={PRIMARY} strokeWidth={5.2} strokeLinecap="round" strokeLinejoin="round" />
          <JointDot cx={106} cy={72} />
          <JointDot cx={154} cy={72} />

          {/* Outward rotation arrows */}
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
          {/* Upper torso front view */}
          <Circle cx={130} cy={26} r={10} fill={COLORS.white} stroke={INK} strokeWidth={2.2} />
          <Rect x={112} y={40} width={36} height={54} rx={10} fill={PROP_FILL} stroke={INK} strokeWidth={2.2} />
          {/* Stretched arm crossing chest */}
          <Line x1={148} y1={50} x2={92} y2={52} stroke={PRIMARY} strokeWidth={5.5} strokeLinecap="round" />
          {/* Supporting arm gently hooking forearm */}
          <Path d="M 112 52 L 106 72 L 114 48" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />

          {/* Across-chest pull arrow */}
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
  frame: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: '#DCE6E1',
    overflow: 'hidden',
  },
});
