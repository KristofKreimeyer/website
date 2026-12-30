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

interface PartBase {
  /** Bewegung des ganzen Teils um einen Drehpunkt (nur 3D). */
  readonly anim?: Anim;
  readonly tone: Tone;
  readonly boxes: readonly Box[];
}

/** Klickbares Navigationsobjekt; hebt sich bei Hover oder Fokus um `ACTIVE_LIFT` nach oben. */
export interface NavPart extends PartBase {
  readonly kind: 'nav';
  readonly id: NavId;
}

/** Teilen-Zeichen: reagiert auf Hover oder Fokus eines eigenen Elements und tritt um `liftBy` aus der Wand. */
export interface SharePart extends PartBase {
  readonly kind: 'share';
  readonly liftBy: Vec3;
}

/** Glatte Fläche statt Voxel (Erdblock, Boden, Teppich). */
export interface SmoothPart extends PartBase {
  readonly kind: 'smooth';
}

/** Dekoration ohne Navigationsziel. */
export interface DecorPart extends PartBase {
  readonly kind: 'decor';
}

export type Part = NavPart | SharePart | SmoothPart | DecorPart;

/** Teil mit optionaler Verschiebung `shift` (alte Koordinaten, nach vorn gerückt); `place` rechnet sie ein. */
export type Source = Part & { readonly shift?: Vec3 };
