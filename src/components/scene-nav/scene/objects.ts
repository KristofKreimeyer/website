import { BoxGeometry, Color, EdgesGeometry, Group, InstancedMesh, LineBasicMaterial, LineSegments, Mesh, MeshLambertMaterial, Object3D } from 'three';
import type { Anim, Box, Tone, Vec3 } from '../../../data/diorama';
import { cellOf, screenPixelOn, VOXEL, type Voxel } from '../../../data/voxelize';
import type { SceneColors } from '../useSceneColors';
import type { Engine } from './engine';

/** Dauer von Hover-Übergängen in Sekunden. */
const FADE = 0.3;
const ease = (p: number) => p * p * (3 - 2 * p);

/** Leuchtende Flächen: Bildschirme und Lampe. */
const GLOW: Partial<Record<Tone, number>> = { screen: 0.45, screenLine: 0.9, lamp: 1.6 };

/**
 * Fortschritt 0..1 zum Ziel; läuft zeitbasiert (auch rückwärts mitten im Übergang) und hält das Zeichnen an, bis er ankommt.
 * Ohne `smooth` springt er sofort. `eased` ist der aktuelle Stand mit Übergangskurve.
 */
function createFade(engine: Engine, step: (eased: number) => void) {
  let p = 0;
  let goal = 0;
  let known: { goal: number; smooth: boolean } | null = null;
  engine.onFrame((_, dt) => {
    if (p === goal) return;
    const d = Math.min(dt, 0.05) / FADE;
    p = goal > p ? Math.min(goal, p + d) : Math.max(goal, p - d);
    step(ease(p));
    if (p !== goal) engine.invalidate();
  });
  return {
    set(target: boolean, smooth: boolean) {
      const g = target ? 1 : 0;
      if (known === null) {
        // erster Aufruf: Zielzustand ohne Übergang
        p = g;
        goal = g;
        known = { goal: g, smooth };
        step(ease(p));
        engine.invalidate();
        return;
      }
      if (known.goal === g && known.smooth === smooth) return;
      known = { goal: g, smooth };
      goal = g;
      if (!smooth) {
        p = g;
        step(ease(p));
      }
      engine.invalidate();
    },
    eased: () => ease(p),
  };
}

/** Hebt ein Objekt sanft an und senkt es wieder. */
export function createLift(engine: Engine) {
  const group = new Group();
  let offset: Vec3 = [0, 0, 0];
  const apply = (e: number) => group.position.set(offset[0] * e, offset[1] * e, offset[2] * e);
  const fade = createFade(engine, apply);
  return {
    group,
    update(active: boolean, smooth: boolean, next: Vec3) {
      const moved = next.some((v, i) => v !== offset[i]);
      offset = next;
      fade.set(active, smooth);
      if (moved) {
        apply(fade.eased());
        engine.invalidate();
      }
    },
  };
}

/** Bewegt ein Teil um einen Drehpunkt: Atmen (Skalierung in y), Schwanzwippen und Wiegen. */
export function createAnimated(engine: Engine, anim: Anim) {
  const outer = new Group();
  outer.position.set(...anim.pivot);
  const inner = new Group();
  inner.position.set(-anim.pivot[0], -anim.pivot[1], -anim.pivot[2]);
  outer.add(inner);
  let animate = false;
  engine.onFrame((t) => {
    const g = outer;
    g.scale.set(1, 1, 1);
    g.rotation.set(0, 0, 0);
    g.position.set(...anim.pivot);
    if (!animate) return;
    if (anim.kind === 'breathe') g.scale.y = 1 + 0.025 * Math.sin(t * 2.2);
    if (anim.kind === 'swivel') g.rotation.y = 0.18 * Math.sin(t * 0.7);
    if (anim.kind === 'head') g.position.x += 0.26 * Math.sin(t * 1.3);
    if (anim.kind === 'paper') g.position.z += 0.05 + 0.05 * Math.sin(t * 1.8);
    if (anim.kind === 'wag') g.rotation.y = 0.6 * Math.sin(t * 8);
    if (anim.kind === 'tail') g.rotation.y = 0.45 * Math.sin(t * 3.1);
    if (anim.kind === 'sway') {
      g.rotation.z = 0.05 * Math.sin(t * 1.4);
      g.rotation.x = 0.03 * Math.sin(t * 1.1 + 1);
    }
  });
  return {
    outer,
    inner,
    setAnimate(on: boolean) {
      animate = on;
    },
  };
}

/** Ein Quader; mit Kantenfarbe zeichnet er seine Umrisse (nur klickbare Objekte). */
export function createBlock(box: Box) {
  const geometry = new BoxGeometry(...box.size);
  const material = new MeshLambertMaterial({ polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const group = new Group();
  group.position.set(...box.at);
  group.add(mesh);
  let edge: LineSegments<EdgesGeometry, LineBasicMaterial> | null = null;
  return {
    group,
    update(color: string, edgeColor: string | null) {
      material.color.set(color);
      if (edgeColor === null) {
        if (edge) edge.visible = false;
        return;
      }
      if (!edge) {
        edge = new LineSegments(new EdgesGeometry(geometry), new LineBasicMaterial({ transparent: true, opacity: 0.5 }));
        group.add(edge);
      }
      edge.visible = true;
      edge.material.color.set(edgeColor);
    },
  };
}

export interface VoxelState {
  colors: SceneColors;
  active: boolean;
  animate: boolean;
  smooth: boolean;
}

/** Eine Instanz-Zeichnung gleichartiger Voxel (je Leuchtart eine). Hover färbt das ganze Objekt. */
function createVoxelMesh(engine: Engine, list: readonly Voxel[], glow: Tone | null, pix: boolean) {
  const material = new MeshLambertMaterial();
  const mesh = new InstancedMesh(new BoxGeometry(VOXEL, VOXEL, VOXEL), material, list.length);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;

  const dummy = new Object3D();
  list.forEach((v, i) => {
    dummy.position.set(v.x, v.y, v.z);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;

  let colors: SceneColors | null = null;
  let animating = false;
  let mix = 0;
  let step = 0;
  const base = new Color();
  const hi = new Color();
  const plain = new Color('#000000');
  const emissiveColor = new Color();

  /** Farbe eines Voxels; Bildschirm-Pixel zeigen Textzeilen, die mit `step` nach unten laufen. */
  const paint = () => {
    if (!colors) return;
    const c = colors;
    list.forEach((v, i) => {
      const tone: Tone = pix ? (screenPixelOn(cellOf(v.x), cellOf(v.y), step) ? 'screenLine' : 'screen') : v.tone;
      base.set(c.tone[tone]).multiplyScalar(v.shade);
      if (mix > 0) {
        hi.set(c.active).multiplyScalar(0.9 + (v.shade - 1) * 0.5);
        base.lerp(hi, mix);
      }
      mesh.setColorAt(i, base);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };
  const applyEmissive = () => {
    if (!colors) return;
    const own = glow === null ? 0 : (GLOW[glow] ?? 0);
    const ownColor = glow === null ? plain : emissiveColor.set(colors.tone[glow]);
    hi.set(colors.active);
    const activeI = glow === null ? 0.12 : 0.25;
    material.emissive.copy(ownColor).lerp(hi, mix);
    material.emissiveIntensity = own + (activeI - own) * mix;
  };

  const fade = createFade(engine, (e) => {
    mix = e;
    paint();
    applyEmissive();
  });

  // Lauftext: nur wenn Animation an ist, etwa dreimal pro Sekunde.
  engine.onFrame((t) => {
    if (!animating) return;
    const next = Math.floor(t * 3);
    if (next === step) return;
    step = next;
    paint();
  });

  return {
    mesh,
    update(state: VoxelState, animate: boolean) {
      const changed = colors !== state.colors || animating !== animate;
      colors = state.colors;
      animating = animate;
      if (changed) {
        paint();
        applyEmissive();
        if (!animate) step = 0;
        engine.invalidate();
      }
      fade.set(state.active, state.smooth);
    },
  };
}

/** Ein Objekt aus Voxeln: je Leuchtart eine Instanz-Zeichnung. */
export function createVoxelPart(engine: Engine, voxels: readonly Voxel[]) {
  const map = new Map<string, Voxel[]>();
  for (const v of voxels) {
    const k = v.pix ? 'pix' : GLOW[v.tone] ? v.tone : 'plain';
    map.set(k, [...(map.get(k) ?? []), v]);
  }
  const group = new Group();
  const meshes = [...map].map(([key, list]) => {
    const m = createVoxelMesh(engine, list, key === 'plain' ? null : key === 'pix' ? 'screen' : (key as Tone), key === 'pix');
    group.add(m.mesh);
    return { key, m };
  });
  return {
    group,
    update(state: VoxelState) {
      for (const { key, m } of meshes) m.update(state, state.animate && key === 'pix');
    },
  };
}
