// Hand-drawn style line art for Ojakh: torn-paper edges, a dragonfly,
// leafy sprigs, a divider and small illustrations for each kind of dish.
// Everything is a thin stroke so it reads like ink in a field journal.
import Svg, { Circle, G, Path } from 'react-native-svg';

// Torn paper edge. `from` is the colour above the tear, `to` the colour
// below it. A thin lighter `fringe` shows the paper fibres along the tear.
// The jagged line is fixed (seeded), so it looks the same on every render.
function jagged(seed, base, amp, step = 6, width = 400) {
  let x = 0;
  let s = seed;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  let d = `M0 ${base}`;
  while (x < width) {
    x = Math.min(width, x + step * (0.6 + rand() * 0.8));
    const y = base + (rand() - 0.5) * amp * 2 + Math.sin(x / 37) * amp * 0.6;
    d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

const TORN = {
  fringe: jagged(7, 7, 2.6) + ' L400 18 L0 18 Z',
  paper: jagged(19, 9.5, 2.4, 5) + ' L400 18 L0 18 Z',
};

export const TornEdge = ({ from = 'transparent', to, fringe, height = 16, flip = false, style }) => (
  <Svg
    width='100%'
    height={height}
    viewBox='0 0 400 18'
    preserveAspectRatio='none'
    style={[{ backgroundColor: from }, flip ? { transform: [{ scaleY: -1 }] } : null, style]}
    pointerEvents='none'>
    {fringe ? <Path d={TORN.fringe} fill={fringe} /> : null}
    <Path d={TORN.paper} fill={to} />
  </Svg>
);

// A strip of paper tape, for pinning photos and notes.
export const Tape = ({ color, width = 54, rotate = -6, style }) => (
  <Svg
    width={width}
    height={18}
    viewBox='0 0 54 18'
    preserveAspectRatio='none'
    style={[{ transform: [{ rotate: `${rotate}deg` }] }, style]}
    pointerEvents='none'>
    <Path
      d='M1 3 L4 1 L8 3 L13 1 L19 2.5 L26 1 L33 2.5 L40 1 L46 3 L50 1 L53 3 L52 9 L53 15 L49 17 L44 15.5 L38 17 L31 15.5 L24 17 L17 15.5 L11 17 L5 15.5 L1 17 L2 10 Z'
      fill={color}
      opacity={0.85}
    />
  </Svg>
);

// Dragonfly in ink line, after the reference with the glowing dragonflies.
export const Dragonfly = ({ color, size = 64, style }) => (
  <Svg width={size} height={size} viewBox='0 0 64 64' style={style} pointerEvents='none'>
    <G fill='none' stroke={color} strokeWidth={1.2} strokeLinecap='round' strokeLinejoin='round'>
      <Path d='M32 16 L32 58' strokeWidth={1.6} />
      <Circle cx={32} cy={13} r={3} />
      <Path d='M31 20 C22 10 6 8 4 14 C3 19 18 22 31 22' />
      <Path d='M33 20 C42 10 58 8 60 14 C61 19 46 22 33 22' />
      <Path d='M31 25 C22 26 8 32 9 37 C11 41 24 33 31 27' />
      <Path d='M33 25 C42 26 56 32 55 37 C53 41 40 33 33 27' />
      <Path d='M12 15 C18 16 24 18 30 21 M52 15 C46 16 40 18 34 21' strokeWidth={0.7} />
      <Path d='M13 35 C18 32 24 29 30 26 M51 35 C46 32 40 29 34 26' strokeWidth={0.7} />
      <Path d='M30 32 h4 M30 38 h4 M30 44 h4 M30 50 h4' strokeWidth={0.7} />
    </G>
  </Svg>
);

// A leafy sprig, drawn growing up and to the right.
export const Sprig = ({ color, size = 56, flip = false, style }) => (
  <Svg
    width={size}
    height={size}
    viewBox='0 0 56 56'
    style={[flip ? { transform: [{ scaleX: -1 }] } : null, style]}
    pointerEvents='none'>
    <G fill='none' stroke={color} strokeWidth={1.2} strokeLinecap='round' strokeLinejoin='round'>
      <Path d='M8 54 C14 40 20 28 34 14 C38 10 44 6 50 4' />
      <Path d='M17 38 C10 36 6 30 6 24 C12 26 16 31 17 38 Z' />
      <Path d='M19 36 C24 30 31 29 36 31 C32 36 26 38 19 36 Z' />
      <Path d='M27 24 C21 20 19 14 21 8 C26 12 28 18 27 24 Z' />
      <Path d='M30 21 C35 17 42 17 46 20 C42 24 36 24 30 21 Z' />
      <Path d='M42 9 C40 5 41 2 44 0' />
      <Circle cx={50} cy={4} r={1.6} fill={color} />
      <Circle cx={45} cy={11} r={1.1} fill={color} />
    </G>
  </Svg>
);

// A fern frond for headers.
export const Fern = ({ color, size = 80, style }) => (
  <Svg width={size * 0.6} height={size} viewBox='0 0 48 80' style={style} pointerEvents='none'>
    <G fill='none' stroke={color} strokeWidth={1.1} strokeLinecap='round'>
      <Path d='M24 78 C24 56 24 30 22 4' strokeWidth={1.4} />
      {[10, 18, 26, 34, 42, 50, 58].map((y, i) => {
        const w = 6 + i * 2.2;
        return (
          <G key={y}>
            <Path d={`M24 ${y + 6} C${24 - w * 0.6} ${y + 2} ${24 - w} ${y} ${24 - w} ${y - 2}`} />
            <Path d={`M24 ${y + 6} C${24 + w * 0.6} ${y + 2} ${24 + w} ${y} ${24 + w} ${y - 2}`} />
          </G>
        );
      })}
    </G>
  </Svg>
);

// A small divider: two sprig strokes around a four-point star.
export const Divider = ({ color, width = 120, style }) => (
  <Svg width={width} height={14} viewBox='0 0 120 14' style={style} pointerEvents='none'>
    <G fill='none' stroke={color} strokeWidth={1.1} strokeLinecap='round'>
      <Path d='M4 7 H48 M72 7 H116' />
      <Path d='M14 7 C17 3 21 3 24 4 M24 7 C27 11 31 11 34 10 M96 7 C99 3 103 3 106 4 M86 7 C89 11 93 11 96 10' />
    </G>
    <Path d='M60 1 L61.6 5.4 L66 7 L61.6 8.6 L60 13 L58.4 8.6 L54 7 L58.4 5.4 Z' fill={color} />
  </Svg>
);

// Four-point sparkle.
export const Sparkle = ({ color, size = 12, style }) => (
  <Svg width={size} height={size} viewBox='0 0 12 12' style={style} pointerEvents='none'>
    <Path d='M6 0 L7.3 4.7 L12 6 L7.3 7.3 L6 12 L4.7 7.3 L0 6 L4.7 4.7 Z' fill={color} />
  </Svg>
);

// ---- Category illustrations -------------------------------------------

function kindOf(category = '') {
  const c = String(category).toLowerCase();
  if (/նախաճաշ|breakfast|ձու/.test(c)) return 'egg';
  if (/ապուր|soup|սուպ|շոռ/.test(c)) return 'soup';
  if (/աղցան|salad|սալաթ/.test(c)) return 'salad';
  if (/քաղցր|քանցր|dessert|sweet|թխուածք|տորթ|cake/.test(c)) return 'sweet';
  if (/հաց|bread|լաւաշ|խմոր/.test(c)) return 'bread';
  if (/ըմպել|drink|թէյ|սուրճ|tea|coffee/.test(c)) return 'cup';
  return 'pot';
}

const Steam = ({ x, color }) => (
  <Path
    d={`M${x} 26 C${x - 4} 22 ${x + 4} 18 ${x} 14 C${x - 4} 10 ${x + 3} 7 ${x} 4`}
    stroke={color}
    strokeWidth={1.1}
    fill='none'
    strokeLinecap='round'
  />
);

const drawings = {
  egg: (c) => (
    <G fill='none' stroke={c} strokeWidth={1.3} strokeLinecap='round' strokeLinejoin='round'>
      <Path d='M28 52 C22 38 40 30 54 34 C68 30 84 40 78 52 C82 64 64 70 54 66 C42 70 24 64 28 52 Z' />
      <Circle cx={54} cy={50} r={9} />
      <Path d='M50 46 C52 44 55 44 57 45' />
      <Path d='M84 52 H104' strokeWidth={2.2} />
    </G>
  ),
  soup: (c) => (
    <G fill='none' stroke={c} strokeWidth={1.3} strokeLinecap='round' strokeLinejoin='round'>
      <Path d='M24 42 H96 C94 58 80 68 60 68 C40 68 26 58 24 42 Z' />
      <Path d='M44 68 L46 74 H74 L76 68' />
      <Steam x={46} color={c} />
      <Steam x={60} color={c} />
      <Steam x={74} color={c} />
      <Path d='M88 30 L104 18' strokeWidth={1.8} />
    </G>
  ),
  salad: (c) => (
    <G fill='none' stroke={c} strokeWidth={1.3} strokeLinecap='round' strokeLinejoin='round'>
      <Path d='M26 46 H94 C92 60 78 68 60 68 C42 68 28 60 26 46 Z' />
      <Path d='M36 46 C32 36 38 28 46 26 C48 34 44 42 36 46 Z' />
      <Path d='M50 46 C52 34 60 28 68 28 C66 38 60 44 50 46 Z' />
      <Path d='M70 46 C74 38 82 36 88 38 C84 44 78 46 70 46 Z' />
      <Circle cx={58} cy={40} r={3} />
      <Circle cx={80} cy={30} r={2} />
    </G>
  ),
  sweet: (c) => (
    <G fill='none' stroke={c} strokeWidth={1.3} strokeLinecap='round' strokeLinejoin='round'>
      <Path d='M40 30 H80 V68 C80 72 76 74 72 74 H48 C44 74 40 72 40 68 Z' />
      <Path d='M36 24 H84 V30 H36 Z' />
      <Path d='M48 46 C52 42 58 42 62 46 C66 50 72 50 74 46' />
      <Path d='M48 58 H72' />
      <Path d='M90 40 C94 34 102 34 104 40 C102 46 94 46 90 40 Z' />
      <Path d='M97 34 C97 30 99 28 102 27' />
    </G>
  ),
  bread: (c) => (
    <G fill='none' stroke={c} strokeWidth={1.3} strokeLinecap='round' strokeLinejoin='round'>
      <Path d='M22 56 C22 36 98 36 98 56 C98 64 22 64 22 56 Z' />
      <Path d='M40 44 L46 52 M56 42 L62 50 M72 44 L78 52' />
      <Path d='M30 30 C34 24 40 22 46 24' />
    </G>
  ),
  cup: (c) => (
    <G fill='none' stroke={c} strokeWidth={1.3} strokeLinecap='round' strokeLinejoin='round'>
      <Path d='M38 38 H78 V60 C78 68 72 72 64 72 H52 C44 72 38 68 38 60 Z' />
      <Path d='M78 44 C88 44 90 58 78 58' />
      <Path d='M30 74 H86' />
      <Steam x={52} color={c} />
      <Steam x={64} color={c} />
    </G>
  ),
  pot: (c) => (
    <G fill='none' stroke={c} strokeWidth={1.3} strokeLinecap='round' strokeLinejoin='round'>
      <Path d='M30 40 H90 V64 C90 70 86 72 80 72 H40 C34 72 30 70 30 64 Z' />
      <Path d='M26 40 H94 M30 46 H22 M90 46 H98' />
      <Path d='M54 36 C54 32 66 32 66 36' />
      <Path d='M60 32 C58 22 62 14 70 10 M64 20 C70 18 74 20 76 24 M62 26 C56 24 52 26 50 30' />
    </G>
  ),
};

// The art shown on a recipe that has no photo.
export const CategoryArt = ({ category, background, line, style, height = 110 }) => {
  const kind = kindOf(category);
  return (
    <Svg width='100%' height={height} viewBox='0 0 120 84' style={[{ backgroundColor: background }, style]}>
      {drawings[kind](line)}
      <Path d='M12 12 L13.2 15.8 L17 17 L13.2 18.2 L12 22 L10.8 18.2 L7 17 L10.8 15.8 Z' fill={line} opacity={0.7} />
      <Circle cx={106} cy={70} r={1.6} fill={line} opacity={0.6} />
      <Circle cx={100} cy={76} r={1} fill={line} opacity={0.6} />
    </Svg>
  );
};
