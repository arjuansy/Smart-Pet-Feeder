// Avatar hewan (SVG): ras, suasana hati, dan aksesori. Ukuran dasar viewBox 100x106.
import React from 'react';
import Svg, { Path, Ellipse, Circle, Rect } from 'react-native-svg';
import { breedOf } from '../data';

const line = { fill: 'none', stroke: '#222', strokeWidth: 2, strokeLinecap: 'round' };
const heart = x => `M${x} 57C${x - 9} 51 ${x - 8} 43 ${x - 3} 43C${x - 1} 43 ${x} 45 ${x} 46C${x} 45 ${x + 1} 43 ${x + 3} 43C${x + 8} 43 ${x + 9} 51 ${x} 57Z`;

const Eyes = ({ mood }) => {
  if (mood === 'love') return (<><Path d={heart(37)} fill="#f43f5e" /><Path d={heart(63)} fill="#f43f5e" /></>);
  return (
    <>
      <Circle cx="37" cy="50" r="4.5" fill="#222" /><Circle cx="63" cy="50" r="4.5" fill="#222" />
      <Circle cx="38.5" cy="48.5" r="1.5" fill="#fff" /><Circle cx="64.5" cy="48.5" r="1.5" fill="#fff" />
      {mood === 'hungry' && <Path d="M30 40l12 3M70 40l-12 3" stroke="#222" strokeWidth="2.2" strokeLinecap="round" />}
    </>
  );
};

const Mouth = ({ mood }) => {
  if (mood === 'hungry') return <Path d="M42 78q8-6 16 0" {...line} />;
  if (mood === 'thirsty') return (<><Ellipse cx="50" cy="77" rx="6" ry="5" fill="#7a2230" /><Ellipse cx="50" cy="80" rx="3.5" ry="2.2" fill="#ff0088" /></>);
  return <Path d="M42 73q8 6 16 0" {...line} />;
};

const HATS = {
  party: (<><Path d="M39 27L50 2L61 27Z" fill="#f43f5e" /><Circle cx="50" cy="3" r="4" fill="#ffd23f" /><Path d="M43 18l14 3M45 12l10 2" stroke="#fff" strokeWidth="2" /></>),
  chef: (<><Ellipse cx="50" cy="13" rx="17" ry="10" fill="#fff" stroke="#ddd" /><Rect x="38" y="15" width="24" height="11" rx="2" fill="#fff" stroke="#ddd" /></>),
  wizard: (<><Ellipse cx="50" cy="27" rx="22" ry="5" fill="#4c1d95" /><Path d="M38 27Q46 8 54 1Q56 14 62 27Z" fill="#6d28d9" /><Circle cx="51" cy="18" r="2.5" fill="#ffd23f" /></>),
  crown: (<><Path d="M35 27V11L43 19L50 6L57 19L65 11V27Z" fill="#f5c518" stroke="#c99a00" /><Circle cx="50" cy="11" r="2.5" fill="#f43f5e" /></>),
};
const SCARF_COLORS = { sred: '#e11d48', sblue: '#2563eb' };

const Scarf = ({ k }) => {
  if (k === 'bow') return (<><Path d="M50 91L37 84V98Z M50 91L63 84V98Z" fill="#7c3aed" /><Circle cx="50" cy="91" r="3.5" fill="#5b21b6" /></>);
  const c = SCARF_COLORS[k];
  if (!c) return null;
  return (<><Path d="M26 84Q50 96 74 84L76 91Q50 103 24 91Z" fill={c} /><Rect x="58" y="90" width="8" height="14" rx="3" fill={c} /></>);
};

export default function PetFace({ type = 'cat', breed = 'kampung', size = 110, mood = 'happy', eq }) {
  const b = breedOf(type, breed);
  const cat = type === 'cat';
  return (
    <Svg width={size} height={size} viewBox="0 0 100 106">
      {cat ? (
        <><Path d="M16 42L21 8L46 24Z" fill={b.ear} /><Path d="M84 42L79 8L54 24Z" fill={b.ear} /></>
      ) : b.pointy ? (
        <><Path d="M14 44L22 6L48 22Z" fill={b.ear} /><Path d="M86 44L78 6L52 22Z" fill={b.ear} /></>
      ) : (
        <>
          <Ellipse cx="17" cy="52" rx="12" ry="24" fill={b.ear} rotation="14" origin="17, 52" />
          <Ellipse cx="83" cy="52" rx="12" ry="24" fill={b.ear} rotation="-14" origin="83, 52" />
        </>
      )}
      {cat ? (
        <><Ellipse cx="50" cy="57" rx="37" ry="33" fill={b.fur} /><Ellipse cx="50" cy="68" rx="15" ry="11" fill={b.muz} opacity={0.7} /></>
      ) : (
        <><Ellipse cx="50" cy="54" rx="33" ry="31" fill={b.fur} /><Ellipse cx="50" cy="68" rx="19" ry="15" fill={b.muz} /></>
      )}
      <Eyes mood={mood} />
      {cat ? <Path d="M45 63h10l-5 5z" fill="#e58a95" /> : (<><Ellipse cx="50" cy="61" rx="8" ry="5.5" fill="#222" /><Path d="M50 66v7" stroke="#222" strokeWidth="2" /></>)}
      <Mouth mood={mood} />
      {eq && eq.scarf ? <Scarf k={eq.scarf} /> : null}
      {eq && eq.hat ? HATS[eq.hat] || null : null}
    </Svg>
  );
}
