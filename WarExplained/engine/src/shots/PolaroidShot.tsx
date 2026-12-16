import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {TYPE} from '../lib/fonts';
import {clamp, ease, easeOut, lerp} from '../lib/anim';
import type {Polaroid} from '../types';

/** Cream paper background, the illustration framed on one side, a real archive photo as a taped polaroid on the other
 *  (typed label + small source credit). The whole layout drifts in slowly. */
export const PolaroidShot: React.FC<{p: Polaroid; dur: number}> = ({p, dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const drift = ease(t / Math.max(0.5, dur));
  const inP = easeOut(clamp((t - 0.05) / 0.45));
  const right = (p.side ?? 'right') === 'right';
  const ill = p.image ? (
    <div style={{position: 'absolute', top: 150, [right ? 'left' : 'right']: 25, width: 1130, height: 760, overflow: 'hidden',
      border: '3px solid #2a2622', boxShadow: '0 10px 30px rgba(0,0,0,0.25)', transform: `scale(${lerp(1, 1.025, drift)})`}}>
      <Img src={staticFile(p.image)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </div>
  ) : null;
  const rot = right ? 3.2 : -3.2;
  const xIn = (1 - inP) * (right ? 260 : -260);
  return (
    <AbsoluteFill style={{background: '#f2eee4'}}>
      {ill}
      <div style={{position: 'absolute', top: 160, [right ? 'right' : 'left']: 60, width: 640, background: '#fbfaf6', padding: '26px 26px 18px',
        boxShadow: '0 18px 40px rgba(0,0,0,0.30)', transform: `translateX(${xIn}px) rotate(${rot}deg)`, opacity: inP}}>
        <div style={{position: 'absolute', top: -22, left: '50%', marginLeft: -70, width: 140, height: 44, background: 'rgba(222,205,160,0.85)',
          transform: 'rotate(-3deg)'}} />
        <div style={{width: '100%', height: 560, overflow: 'hidden', background: '#ddd'}}>
          <Img src={staticFile(p.photo)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(0.15) contrast(1.05)'}} />
        </div>
        <div style={{fontFamily: TYPE, fontSize: 38, color: '#22201d', textAlign: 'center', marginTop: 22, letterSpacing: 2}}>{p.label}</div>
        <div style={{fontFamily: 'Arial, sans-serif', fontSize: 15, color: '#8a857c', textAlign: 'right', marginTop: 16}}>
          {p.credit ?? 'Photo: Wikimedia Commons, public domain'}
        </div>
      </div>
    </AbsoluteFill>
  );
};
