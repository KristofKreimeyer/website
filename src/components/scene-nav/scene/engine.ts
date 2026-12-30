import {
  ACESFilmicToneMapping,
  OrthographicCamera,
  PCFSoftShadowMap,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three';
import { WORLD_HEIGHT, WORLD_WIDTH } from '../../../data/diorama';

/** `elapsed`: Sekunden seit dem Start; `delta`: Sekunden seit dem vorigen gezeichneten Bild. */
export type FrameFn = (elapsed: number, delta: number) => void;

export interface Engine {
  readonly scene: Scene;
  /** Fordert ein neues Bild an (die Szene zeichnet nur auf Anfrage). */
  invalidate: () => void;
  /** Ruft `fn` vor jedem gezeichneten Bild auf; gibt die Abmeldung zurück. */
  onFrame: (fn: FrameFn) => () => void;
  dispose: () => void;
}

interface Hooks {
  /** Nach dem ersten gezeichneten Bild (nicht schon bei der Erzeugung), damit der Poster nie vor dem Bild verschwindet. */
  onFirstFrame: () => void;
  onContextLost: () => void;
}

/**
 * Renderer, Kamera und Zeichenschleife ohne React. Zeichnet nur auf Anfrage (`invalidate`), mit Pixeldichte 1 bis 2.
 * Die Kamera zeigt bei jeder Größe denselben Weltausschnitt (wie `--u` im CSS).
 */
export function createEngine(host: HTMLElement, hooks: Hooks): Engine {
  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'width:100%;height:100%';
  const canvas = document.createElement('canvas');
  canvas.style.display = 'block';
  wrapper.append(canvas);
  host.append(wrapper);

  const renderer = new WebGLRenderer({ canvas, powerPreference: 'high-performance', antialias: true, alpha: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  canvas.addEventListener('webglcontextlost', hooks.onContextLost, { once: true });

  const scene = new Scene();
  const camera = new OrthographicCamera(0, 0, 0, 0, 0.1, 100);
  camera.position.set(10, 10, 10);
  camera.lookAt(0, 0, 0);

  const callbacks = new Set<FrameFn>();
  const start = performance.now();
  let last = start;
  let raf = 0;
  let disposed = false;
  let first = true;
  let width = 0;
  let height = 0;

  const frame = (now: number) => {
    raf = 0;
    const elapsed = (now - start) / 1000;
    const delta = Math.max(0, (now - last) / 1000);
    last = now;
    for (const fn of [...callbacks]) fn(elapsed, delta);
    if (first) {
      first = false;
      requestAnimationFrame(hooks.onFirstFrame);
    }
    if (width > 0 && height > 0) renderer.render(scene, camera);
  };
  const invalidate = () => {
    if (raf === 0 && !disposed) raf = requestAnimationFrame(frame);
  };

  const resize = () => {
    width = host.offsetWidth;
    height = host.offsetHeight;
    if (width <= 0 || height <= 0) return;
    renderer.setPixelRatio(Math.min(2, Math.max(1, window.devicePixelRatio)));
    renderer.setSize(width, height);
    camera.left = width / -2;
    camera.right = width / 2;
    camera.top = height / 2;
    camera.bottom = height / -2;
    camera.zoom = Math.min(width / WORLD_WIDTH, height / WORLD_HEIGHT);
    camera.updateProjectionMatrix();
    invalidate();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  window.addEventListener('resize', resize);
  resize();

  return {
    scene,
    invalidate,
    onFrame(fn) {
      callbacks.add(fn);
      return () => callbacks.delete(fn);
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('webglcontextlost', hooks.onContextLost);
      callbacks.clear();
      scene.traverse((object: Object3D & { geometry?: BufferGeometry; material?: Material | Material[] }) => {
        object.geometry?.dispose();
        const material = object.material;
        if (Array.isArray(material)) material.forEach((m) => m.dispose());
        else material?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      wrapper.remove();
    },
  };
}
