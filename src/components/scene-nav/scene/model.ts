import { DirectionalLight, Group, HemisphereLight, type Object3D } from 'three';
import { PARTS, SCENE_OFFSET, activeOffset, isPartActive } from '../../../data/diorama';
import type { NavId } from '../../../data/nav';
import { SPOOLS } from '../../../data/shelf';
import { voxelize } from '../../../data/voxelize';
import type { SceneColors } from '../useSceneColors';
import { createAmbient, createGlass, createLampLight } from './environment';
import { createEngine, type Engine } from './engine';
import { createAnimated, createBlock, createLift, createVoxelPart } from './objects';

/** Höhe, um die die gewählte Spule angehoben sitzt (auch bei reduzierter Bewegung, dann ohne Übergang). */
const SPOOL_LIFT = 0.1;

export interface SceneState {
  colors: SceneColors;
  activeId: NavId | null;
  lift: number;
  /** Teilen-Zeichen unter Zeiger oder Fokus. */
  shareActive: boolean;
  /** Index der gewählten Palette im Filament-Regal und der Spule unter Zeiger oder Fokus. */
  spoolActive: number;
  spoolHover: number | null;
  /** Einmaliges Pulsieren der Spulen beim ersten Besuch. */
  pulse: boolean;
  /** Dauerhaft zeichnen (30 fps). Aus bei reduzierter Bewegung, save-data, verdecktem Tab und offenem Overlay. */
  animate: boolean;
}

export interface SceneHooks {
  onReady: () => void;
  onContextLost: () => void;
  onPulseDone: () => void;
}

export interface SceneModel {
  update: (state: SceneState) => void;
  dispose: () => void;
}

/** Eine Filament-Spule. Gewählt: angehoben und heller Rand; Hover/Fokus: nur Rand. */
function createSpool(engine: Engine, index: number, onPulseDone: () => void) {
  const spool = SPOOLS[index]!;
  const lift = createLift(engine);
  const pulseGroup = new Group();
  lift.group.add(pulseGroup);
  const blocks = spool.boxes.map(({ box, role }) => {
    const block = createBlock(box);
    pulseGroup.add(block.group);
    return { block, role };
  });

  let pulse = false;
  let start: number | null = null;
  engine.onFrame((t) => {
    if (!pulse) {
      pulseGroup.position.y = 0;
      start = null;
      return;
    }
    if (start === null) start = t;
    const local = t - start - index * 0.09;
    pulseGroup.position.y = local > 0 && local < 0.5 ? SPOOL_LIFT * Math.sin((Math.PI * local) / 0.5) : 0;
    if (index === SPOOLS.length - 1 && local >= 0.5) onPulseDone();
  });

  let known: { colors: SceneColors; edge: boolean } | null = null;
  return {
    group: lift.group,
    update(colors: SceneColors, active: boolean, hover: boolean, animate: boolean, doPulse: boolean) {
      pulse = doPulse && animate;
      const edge = active || hover;
      if (!known || known.colors !== colors || known.edge !== edge) {
        known = { colors, edge };
        for (const { block, role } of blocks) {
          block.update(
            role === 'filament' ? spool.color : role === 'hole' ? colors.tone.ink : colors.tone.inkLight,
            role === 'hole' || !edge ? null : colors.active,
          );
        }
        engine.invalidate();
      }
      lift.update(active, animate, [0, SPOOL_LIFT, 0]);
    },
  };
}

/** Baut die Szene mit three.js direkt (ohne React-Renderer) und hält sie über `update` auf dem Stand der Props. */
export function createSceneModel(host: HTMLElement, hooks: SceneHooks): SceneModel {
  const engine = createEngine(host, { onFirstFrame: hooks.onReady, onContextLost: hooks.onContextLost });

  const hemisphere = new HemisphereLight('#ffffff', '#2b2418', 1);
  const sun = new DirectionalLight('#ffffff', 1);
  sun.position.set(-4, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.camera.left = -8;
  sun.shadow.camera.right = 8;
  sun.shadow.camera.top = 8;
  sun.shadow.camera.bottom = -8;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 30;
  engine.scene.add(hemisphere, sun);

  const root = new Group();
  root.position.set(...SCENE_OFFSET);
  engine.scene.add(root);

  const lamp = createLampLight(engine, root);
  const ambient = createAmbient(engine, root);
  const glass = createGlass(root);

  const spools = SPOOLS.map((_, i) => {
    const spool = createSpool(engine, i, () => hooks.onPulseDone());
    root.add(spool.group);
    return spool;
  });

  const parts = PARTS.map((part, index) => {
    const lift = createLift(engine);
    const animated = part.anim ? createAnimated(engine, part.anim) : null;
    const target: Object3D = animated ? animated.inner : lift.group;
    if (animated) lift.group.add(animated.outer);
    const body =
      part.kind === 'smooth'
        ? { blocks: part.boxes.map((box) => ({ box, block: createBlock(box) })) }
        : { voxels: createVoxelPart(engine, voxelize(part.boxes, part.tone, index + 1)) };
    if ('blocks' in body) body.blocks.forEach(({ block }) => target.add(block.group));
    else target.add(body.voxels.group);
    root.add(lift.group);
    return { part, lift, animated, body };
  });

  let ticker = 0;
  let lastColors: SceneState['colors'] | null = null;
  return {
    update(state) {
      const { colors, animate } = state;
      if (lastColors !== colors) {
        lastColors = colors;
        hemisphere.color.set(colors.sky);
        hemisphere.intensity = 0.55 * colors.light;
        sun.color.set(colors.moon);
        sun.intensity = 1.15 * colors.light;
        engine.invalidate();
      }
      lamp.setAnimate(animate);
      ambient.setAnimate(animate);
      glass.update(colors);
      spools.forEach((spool, i) => spool.update(colors, i === state.spoolActive, i === state.spoolHover, animate, state.pulse));
      for (const { part, lift, animated, body } of parts) {
        const active = isPartActive(part, state.activeId, state.shareActive);
        lift.update(active, animate, activeOffset(part, state.lift));
        animated?.setAnimate(animate);
        if ('blocks' in body) {
          for (const { box, block } of body.blocks) block.update(colors.tone[box.tone ?? part.tone], null);
        } else {
          body.voxels.update({ colors, active, animate, smooth: animate });
        }
      }
      // Etwa 30-mal pro Sekunde zeichnen, solange die Animation an ist (sonst nur bei Änderungen).
      if (animate && ticker === 0) ticker = window.setInterval(engine.invalidate, 1000 / 30);
      if (!animate && ticker !== 0) {
        window.clearInterval(ticker);
        ticker = 0;
      }
      engine.invalidate();
    },
    dispose() {
      window.clearInterval(ticker);
      engine.dispose();
    },
  };
}
