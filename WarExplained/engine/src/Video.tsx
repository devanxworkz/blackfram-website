import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import './lib/fonts';
import {ImageShot} from './shots/ImageShot';
import {MapShot} from './shots/MapShot';
import {PolaroidShot} from './shots/PolaroidShot';
import {BigText, Flash, HandCaption} from './overlay/Overlays';
import type {Shot, Timeline} from './types';

const ShotView: React.FC<{sh: Shot}> = ({sh}) => {
  const d = sh.duration || 1;
  return (
    <AbsoluteFill>
      {sh.type === 'map' && sh.map ? <MapShot m={sh.map} dur={d} /> : null}
      {sh.type === 'polaroid' && sh.polaroid ? <PolaroidShot p={sh.polaroid} dur={d} /> : null}
      {sh.type === 'image' ? <ImageShot src={sh.image} move={sh.move} dur={d} /> : null}
      {sh.type === 'black' ? <AbsoluteFill style={{background: '#000'}} /> : null}
      {sh.caption ? <HandCaption c={sh.caption} /> : null}
      {sh.big ? <BigText b={sh.big} /> : null}
      {sh.flash ? <Flash /> : null}
    </AbsoluteFill>
  );
};

export const Video: React.FC<{timeline: Timeline}> = ({timeline}) => {
  const {fps} = useVideoConfig();
  let acc = 0;
  const seqs = timeline.shots.map((sh) => {
    const from = Math.round(acc * fps);
    acc += sh.duration || 1;
    const to = Math.round(acc * fps);
    return (
      <Sequence key={sh.id} from={from} durationInFrames={Math.max(1, to - from)} name={sh.id}>
        <ShotView sh={sh} />
      </Sequence>
    );
  });
  const snd = timeline.soundtrack || timeline.audio;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {seqs}
      {snd ? <Audio src={staticFile(snd)} /> : null}
    </AbsoluteFill>
  );
};
