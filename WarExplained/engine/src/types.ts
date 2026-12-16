export type LonLat = [number, number];

export type Move = {
  /** in = slow push in, out = slow pull back, left/right/up/down = slow pan, still = no move */
  kind?: 'in' | 'out' | 'left' | 'right' | 'up' | 'down' | 'still';
  /** how far: 0.04 subtle ... 0.15 strong (default 0.07) */
  amount?: number;
  /** zoom target for in/out, 0..1 of the frame (default centre) */
  focus?: [number, number];
};

export type Caption = {text: string; start?: number};
export type Big = {text: string; start?: number; pos?: 'center' | 'top' | 'bottom'; size?: number};

export type MapSpec = {
  /** start view [[west, south], [east, north]] in degrees */
  from: [LonLat, LonLat];
  /** end view (the camera flies/zooms from `from` to `to`); omit for a still map */
  to?: [LonLat, LonLat];
  /** seconds the zoom takes (default: 80% of the shot) */
  zoomDur?: number;
  pins?: {at: LonLat; label?: string; start?: number; side?: 'right' | 'left'}[];
  /** red dashed route that draws itself */
  routes?: {points: LonLat[]; start?: number; dur?: number; arrow?: boolean}[];
  /** red hand-drawn ellipse around an area, optional typewriter tag */
  rings?: {at: LonLat; rx: number; ry?: number; label?: string; start?: number}[];
  /** plain labels written on the map (seas, countries) */
  labels?: {at: LonLat; text: string; start?: number; size?: number}[];
  /** countries to tint, by name as in world-atlas (e.g. "Vietnam", "France") */
  tint?: {names: string[]; color?: string; start?: number}[];
  /** dark typewriter tag in the top-left, like a file label */
  tag?: string;
};

export type Polaroid = {
  /** the illustration on the left */
  image?: string;
  /** the real archive photo (public domain) */
  photo: string;
  /** typed label under the photo */
  label: string;
  /** small source line, e.g. "Photo: Wikimedia Commons, public domain" */
  credit?: string;
  /** photo on the right (default) or left */
  side?: 'right' | 'left';
};

export type Shot = {
  id: string;
  type: 'image' | 'map' | 'polaroid' | 'black';
  duration: number;
  lines?: [number, number];
  at?: number;
  image?: string;
  move?: Move;
  caption?: Caption;
  big?: Big;
  map?: MapSpec;
  polaroid?: Polaroid;
  /** flash of white at the cut (explosions, shots) */
  flash?: boolean;
  /** short note for the editor, not rendered */
  note?: string;
};

export type Timeline = {
  fps?: number;
  title?: string;
  audio?: string;
  soundtrack?: string;
  draft?: boolean;
  shots: Shot[];
};
