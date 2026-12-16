import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {HAND, COMIC} from '../lib/fonts';
import {clamp, easeOut, pop} from '../lib/anim';
import type {Big, Caption} from '../types';

/** Handwritten caption at the top (dates, names, places): dark marker letters with a cream halo,
 *  then a red underline draws itself from left to right. */
export const HandCaption: React.FC<{c: Caption}> = ({c}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps - (c.start ?? 0.15);
  if (t < 0) return null;
  const a = easeOut(t / 0.25);
  const u = clamp((t - 0.2) / 0.45);
  const len = c.text.length;
  const size = len > 24 ? 92 : len > 16 ? 108 : 124;
  const w = Math.min(1750, len * size * 0.47 + 40);
  return (
    <div style={{position: 'absolute', top: 38, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: a,
      transform: `translateY(${(1 - a) * -18}px) rotate(-1.6deg)`}}>
      <div style={{position: 'relative'}}>
        <div style={{fontFamily: HAND, fontSize: size, color: '#1f1d1b', letterSpacing: 2, whiteSpace: 'nowrap',
          WebkitTextStroke: `${size * 0.085}px #1f1d1b`, paintOrder: 'stroke fill',
          textShadow: '0 0 2px #f6efdc, 0 0 4px #f6efdc, 3px 3px 0 #f6efdc, -3px -3px 0 #f6efdc, 3px -3px 0 #f6efdc, -3px 3px 0 #f6efdc, 0 4px 0 #f6efdc, 0 -4px 0 #f6efdc, 4px 0 0 #f6efdc, -4px 0 0 #f6efdc, 5px 5px 0 #f6efdc, -5px 5px 0 #f6efdc, 5px -5px 0 #f6efdc, -5px -5px 0 #f6efdc'}}>
          {c.text}
        </div>
        <svg width={w} height={30} style={{position: 'absolute', left: '50%', marginLeft: -w / 2, bottom: -10, overflow: 'visible'}}>
          <path d={`M 6 16 C ${w * 0.3} 8, ${w * 0.6} 24, ${w - 6} 12`} stroke="#d4342c" strokeWidth={7} strokeLinecap="round" fill="none"
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - u} />
        </svg>
      </div>
    </div>
  );
};

/** Big yellow comic word or number (chapter titles, key numbers): pops in with a small overshoot. */
export const BigText: React.FC<{b: Big}> = ({b}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps - (b.start ?? 0.1);
  if (t < 0) return null;
  const s = pop(t / 0.32);
  const len = b.text.length;
  const size = b.size ?? Math.round(Math.min(300, 1900 / Math.max(3, len * 0.62)));
  const top = b.pos === 'top' ? '6%' : b.pos === 'bottom' ? '64%' : '50%';
  const ty = b.pos === 'top' || b.pos === 'bottom' ? '0' : '-50%';
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, transform: `translateY(${ty})`, display: 'flex', justifyContent: 'center'}}>
      <div style={{fontFamily: COMIC, fontSize: size, lineHeight: 1.0, color: '#ffd21f', textAlign: 'center', maxWidth: 1750,
        transform: `scale(${s}) scaleX(0.86) scaleY(1.12)`, WebkitTextStroke: `${Math.max(10, size * 0.075)}px #161412`, paintOrder: 'stroke fill',
        filter: 'drop-shadow(0 8px 0 rgba(0,0,0,0.55)) drop-shadow(0 0 14px rgba(0,0,0,0.25))', letterSpacing: 1}}>
        {b.text}
      </div>
    </div>
  );
};

export const Flash: React.FC = () => {
  const f = useCurrentFrame();
  const o = clamp(1 - f / 6);
  return o > 0 ? <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: o * 0.85}} /> : null;
};
