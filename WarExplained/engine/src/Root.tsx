import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import type {Timeline} from './types';

const empty: Timeline = {fps: 30, shots: [{id: 's1', type: 'image', duration: 2}]};

export const Root: React.FC = () => (
  <Composition
    id="Video"
    component={Video}
    width={1920}
    height={1080}
    fps={30}
    durationInFrames={60}
    defaultProps={{timeline: empty}}
    calculateMetadata={({props}) => {
      const tl = (props as {timeline: Timeline}).timeline;
      const fps = tl.fps || 30;
      const total = tl.shots.reduce((s, sh) => s + (sh.duration || 1), 0);
      return {fps, durationInFrames: Math.max(1, Math.round(total * fps)), width: 1920, height: 1080};
    }}
  />
);
