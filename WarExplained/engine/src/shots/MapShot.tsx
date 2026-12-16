import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {geoArea, geoMercator, geoPath} from 'd3-geo';
import {feature, mesh} from 'topojson-client';
import world from 'world-atlas/countries-50m.json';
import world10 from 'world-atlas/countries-10m.json';
import {HAND, TYPE} from '../lib/fonts';
import {clamp, ease, easeOut} from '../lib/anim';
import type {LonLat, MapSpec} from '../types';

const W = 1920, H = 1080;
const LAND = '#e9e4d7', SEA = '#cfd8db', BORDER = '#56534d', RED = '#d4342c';
// Some Natural Earth polygons (tiny islands, rings near the poles or the date line) come out "inside-out" for d3's spherical
// geometry, which then fills the whole screen with land on close views. Reverse any polygon whose area is over a hemisphere.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fixWinding = (f: any) => {
  const g = f.geometry; if (!g) return f;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fixPoly = (poly: any[]) => (geoArea({type: 'Polygon', coordinates: poly} as never) > 2 * Math.PI ? poly.map((r: any[]) => r.slice().reverse()) : poly);
  if (g.type === 'Polygon') g.coordinates = fixPoly(g.coordinates);
  if (g.type === 'MultiPolygon') g.coordinates = g.coordinates.map(fixPoly);
  return f;
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const load = (t: any) => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  countries: ((feature(t, t.objects.countries) as any).features as any[]).map(fixWinding),
  borders: mesh(t, t.objects.countries, (a: unknown, b: unknown) => a !== b),
  land: mesh(t, t.objects.countries, (a: unknown, b: unknown) => a === b),
});
const D50 = load(world);
let D10: ReturnType<typeof load> | null = null;   // fine coastlines for close views (small islands like Oahu or Midway)
const fine = () => (D10 ??= load(world10));

/** A view = Mercator rotated to the box's middle longitude (so boxes may cross the date line: east can be > 180), a scale and
 *  the latitude at the screen centre. */
type View = {rot: number; k: number; lat: number; w: number};
const viewOf = (b: [LonLat, LonLat]): View => {
  const mid = (b[0][0] + b[1][0]) / 2;
  const pts = [b[0], b[1], [b[0][0], b[1][1]], [b[1][0], b[0][1]], [mid, b[0][1]], [mid, b[1][1]]];
  const p = geoMercator().rotate([-mid, 0]).fitExtent([[0, 0], [W, H]], {type: 'Feature', properties: {}, geometry: {type: 'MultiPoint', coordinates: pts}} as never);
  const c = p.invert!([W / 2, H / 2]) as LonLat;
  return {rot: mid, k: p.scale(), lat: c[1], w: Math.abs(b[1][0] - b[0][0])};
};

/** Minimal beige map (Natural Earth borders, drawn in code): the camera zooms from `from` to `to`, then red pins drop with
 *  handwritten labels, red routes draw themselves, red rings circle areas. */
export const MapShot: React.FC<{m: MapSpec; dur: number}> = ({m, dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const v0 = useMemo(() => viewOf(m.from), [m.from]);
  const v1 = useMemo(() => (m.to ? viewOf(m.to) : v0), [m.to, v0]);
  // zoom fast enough that pins, routes and labels have time to finish inside the shot
  const zd = m.zoomDur ?? Math.min(dur * 0.55, 2.2);
  const z = ease(t / Math.max(0.3, zd));
  const k = Math.exp(Math.log(v0.k) + (Math.log(v1.k) - Math.log(v0.k)) * z);
  const rot = v0.rot + (v1.rot - v0.rot) * z;
  const lat = v0.lat + (v1.lat - v0.lat) * z;
  const proj = geoMercator().rotate([-rot, 0]).center([0, lat]).scale(k).translate([W / 2, H / 2]).clipExtent([[-40, -40], [W + 40, H + 40]]);
  const path = geoPath(proj);
  const D = Math.min(v0.w, v1.w) < 25 || (m.to && v1.w < 25 && z > 0.3) ? fine() : D50;
  const {countries, borders, land} = D;
  const sw = 1.6;
  return (
    <AbsoluteFill style={{background: SEA}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {countries.map((cf, i) => <path key={'c' + i} d={path(cf) || ''} fill={LAND} stroke="none" />)}
        {(m.tint || []).map((g, i) => {
          const a = clamp((t - (g.start ?? 0.3)) / 0.5);
          return countries.filter((cf) => g.names.includes(cf.properties.name)).map((cf, j) => (
            <path key={`${i}-${j}`} d={path(cf) || ''} fill={g.color ?? '#c9a28f'} opacity={0.75 * a} />
          ));
        })}
        <path d={path(land) || ''} fill="none" stroke={BORDER} strokeWidth={sw * 1.1} strokeLinejoin="round" />
        <path d={path(borders) || ''} fill="none" stroke={BORDER} strokeWidth={sw} strokeLinejoin="round" opacity={0.9} />
        {(m.rings || []).map((r, i) => {
          const p = proj(r.at); if (!p) return null;
          const a = clamp((t - (r.start ?? zd * 0.8)) / 0.5);
          const rx = r.rx, ry = r.ry ?? r.rx * 0.62;
          return (
            <g key={'r' + i}>
              <ellipse cx={p[0]} cy={p[1]} rx={rx} ry={ry} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="14 9"
                pathLength={1000} style={{strokeDashoffset: (1 - a) * 1000}} opacity={a > 0 ? 1 : 0} transform={`rotate(-8 ${p[0]} ${p[1]})`} />
            </g>
          );
        })}
        {(m.routes || []).map((r, i) => {
          const pts = r.points.map((q) => proj(q)).filter(Boolean) as [number, number][];
          if (pts.length < 2) return null;
          const rs = r.start ?? zd * 0.7; const a = clamp((t - rs) / (r.dur ?? Math.max(0.5, Math.min(1.4, dur - rs - 0.4))));
          const d = 'M ' + pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L ');
          const last = pts[pts.length - 1], prev = pts[pts.length - 2];
          const ang = (Math.atan2(last[1] - prev[1], last[0] - prev[0]) * 180) / Math.PI;
          return (
            <g key={'rt' + i}>
              <mask id={`rm${i}`}><path d={d} stroke="#fff" strokeWidth={14} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - a} /></mask>
              <path d={d} stroke={RED} strokeWidth={6} fill="none" strokeDasharray="16 10" strokeLinecap="round" mask={`url(#rm${i})`} />
              {r.arrow !== false && a > 0.98 ? (
                <path d="M -18 -12 L 4 0 L -18 12" stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round"
                  transform={`translate(${last[0]} ${last[1]}) rotate(${ang})`} />
              ) : null}
            </g>
          );
        })}
        {(m.labels || []).map((l, i) => {
          const p = proj(l.at); if (!p) return null;
          const a = clamp((t - (l.start ?? 0.2)) / 0.5);
          return <text key={'l' + i} x={p[0]} y={p[1]} textAnchor="middle" fontFamily={HAND} fontSize={l.size ?? 34} fill="#6d6a63" opacity={a * 0.9} letterSpacing={6}>{l.text}</text>;
        })}
      </svg>
      {(m.pins || []).map((pn, i) => {
        const p = proj(pn.at); if (!p) return null;
        const st = pn.start ?? zd * 0.85 + i * 0.3;
        const a = clamp((t - st) / 0.35);
        if (a <= 0) return null;
        const drop = (1 - easeOut(a)) * -60;
        const chars = Math.floor(clamp((t - st - 0.15) / 0.4) * (pn.label?.length ?? 0));
        const left = pn.side === 'left';
        return (
          <div key={'p' + i} style={{position: 'absolute', left: p[0], top: p[1]}}>
            <svg width={60} height={90} style={{position: 'absolute', left: -14, top: -62 + drop, overflow: 'visible'}}>
              <line x1={14} y1={26} x2={14} y2={62} stroke="#555" strokeWidth={3} strokeLinecap="round" />
              <circle cx={14} cy={18} r={15} fill={RED} stroke="#7d1712" strokeWidth={2} />
              <circle cx={9} cy={13} r={4.5} fill="#ff9a8f" />
            </svg>
            {pn.label ? (
              <div style={{position: 'absolute', top: -40, [left ? 'right' : 'left']: 34, whiteSpace: 'nowrap', fontFamily: HAND, fontSize: 46,
                color: '#2b2925', letterSpacing: 3}}>{pn.label.slice(0, chars)}</div>
            ) : null}
          </div>
        );
      })}
      {(m.rings || []).map((r, i) => {
        const p = proj(r.at); if (!p || !r.label) return null;
        const a = clamp((t - (r.start ?? zd * 0.8) - 0.35) / 0.3);
        return a > 0 ? (
          <div key={'rl' + i} style={{position: 'absolute', left: p[0] + r.rx * 0.2, top: p[1] - (r.ry ?? r.rx * 0.62) - 30, background: '#1d1b19', color: '#f2eee4',
            fontFamily: TYPE, fontSize: 26, padding: '6px 14px', letterSpacing: 2, opacity: a, whiteSpace: 'nowrap'}}>{r.label}</div>
        ) : null;
      })}
      {m.tag ? (
        <div style={{position: 'absolute', left: 70, top: 64, background: '#1d1b19', color: '#f2eee4', fontFamily: TYPE, fontSize: 30, padding: '8px 18px',
          letterSpacing: 3, opacity: clamp(t / 0.4)}}>{m.tag}</div>
      ) : null}
    </AbsoluteFill>
  );
};
