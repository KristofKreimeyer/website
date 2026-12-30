import type { NavId } from '../nav';

export type Vec3 = readonly [number, number, number];
export type Tone =
  | 'dirt'
  | 'grass'
  | 'wood'
  | 'metal'
  | 'screen'
  | 'book'
  | 'cream'
  | 'chair'
  | 'cabinet'
  | 'accent'
  | 'lamp'
  | 'leaf'
  | 'leafDark'
  | 'screenLine'
  | 'fur'
  | 'furLight'
  | 'ink'
  | 'plant'
  | 'white'
  | 'inkLight'
  | 'keys'
  | 'checker'
  | 'plankMid'
  | 'plank'
  | 'plankLight'
  | 'plankDark'
  | 'rug'
  | 'rugLight'
  | 'furDark'
  | 'rugAccent'
  | 'pot'
  | 'frame'
  | 'art'
  | 'shelf'
  | 'leafLight';

export interface Box {
  readonly at: Vec3;
  readonly size: Vec3;
  readonly tone?: Tone;
}
export type Anim = { readonly kind: 'breathe' | 'tail' | 'sway' | 'swivel' | 'head' | 'paper' | 'wag'; readonly pivot: Vec3 };

export interface Part {
  readonly id: NavId | null;
  /** Teile ohne Navigationsziel, die bei Hover oder Fokus eines eigenen Elements reagieren (Teilen-Schild). */
  readonly hover?: 'share';
  /** Verschiebung im aktiven Zustand; ohne Angabe hebt sich das Teil um `ACTIVE_LIFT` nach oben. */
  readonly liftBy?: Vec3;
  /** Bewegung des ganzen Teils um einen Drehpunkt (nur 3D). */
  readonly anim?: Anim;
  /** Glatte Fläche statt Voxel (Erdblock). */
  readonly smooth?: boolean;
  readonly tone: Tone;
  readonly boxes: readonly Box[];
}

/** Teil mit optionaler Verschiebung `shift` (alte Koordinaten, nach vorn gerückt); `place` rechnet sie ein. */
export type Source = Part & { readonly shift?: Vec3 };
