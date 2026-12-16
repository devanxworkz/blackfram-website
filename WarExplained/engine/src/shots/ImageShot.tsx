import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ease, lerp} from '../lib/anim';
import type {Move} from '../types';

/** One illustration filling the frame with a slow camera move (Ken Burns), like the reference: almost never still. */
export const ImageShot: React.FC<{src?: string; move?: Move; dur: number}> = ({src, move, dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = ease(f / Math.max(1, dur * fps));
  const k = move?.kind ?? 'in';
  const a = move?.amount ?? 0.07;
  let s0 = 1.02, s1 = 1.02 + a, x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  if (k === 'out') { s0 = 1.02 + a; s1 = 1.02; }
  if (k === 'still') { s0 = s1 = 1.02; }
  const pan = a * 0.5 * 100; // % of the frame
  if (k === 'left') { s0 = s1 = 1.04 + a; x0 = pan / 2; x1 = -pan / 2; }
  if (k === 'right') { s0 = s1 = 1.04 + a; x0 = -pan / 2; x1 = pan / 2; }
  if (k === 'up') { s0 = s1 = 1.04 + a; y0 = pan / 2; y1 = -pan / 2; }
  if (k === 'down') { s0 = s1 = 1.04 + a; y0 = -pan / 2; y1 = pan / 2; }
  const fx = (move?.focus?.[0] ?? 0.5) * 100, fy = (move?.focus?.[1] ?? 0.5) * 100;
  if (!src) return <AbsoluteFill style={{background: '#2b2a27'}} />;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#111'}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transformOrigin: `${fx}% ${fy}%`,
        transform: `translate(${lerp(x0, x1, t)}%, ${lerp(y0, y1, t)}%) scale(${lerp(s0, s1, t)})`}} />
    </AbsoluteFill>
  );
};
