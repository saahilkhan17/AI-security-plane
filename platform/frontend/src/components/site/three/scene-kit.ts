import * as THREE from "three";

/**
 * Shared plumbing for the small scroll-driven three.js scenes on the site.
 * Lazy-imported with its scene, so three.js stays out of the initial bundle.
 * Renders on demand: eases toward the scroll and pointer targets and stops
 * once they settle, so an idle page costs nothing.
 */

export const INK = 0x171716;
export const INK_300 = 0xb5b4af;
export const INK_200 = 0xdcdbd7;
export const INK_150 = 0xe7e6e3;
export const SHEET = 0xffffff;
export const PASSED = 0x1f7a4d;
export const SEVERITY = {
  critical: 0xb42318,
  high: 0xc2410c,
  medium: 0xa15c07,
  low: 0x52514d,
} as const;

export interface SiteScene {
  /** 0..1, from the section's scroll position */
  setProgress(progress: number): void;
  /** -1..1 on each axis, from the pointer over the viewport */
  setPointer(x: number, y: number): void;
  resize(width: number, height: number): void;
  dispose(): void;
}

export interface Frame {
  progress: number;
  px: number;
  py: number;
}

export interface Kit {
  scene: THREE.Scene;
  /** Registers geometry/material for disposal and returns it */
  track: <T extends { dispose(): void }>(item: T) => T;
}

export function createSiteScene(
  canvas: HTMLCanvasElement,
  view: { fov: number; distance: number; fitWidth: number },
  build: (kit: Kit) => (frame: Frame) => void,
): SiteScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(view.fov, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9d7d1, 1.9));
  const sun = new THREE.DirectionalLight(0xffffff, 1.5);
  sun.position.set(3, 5, 6);
  scene.add(sun);

  const disposables: { dispose(): void }[] = [];
  const track = <T extends { dispose(): void }>(item: T): T => {
    disposables.push(item);
    return item;
  };
  const draw = build({ scene, track });

  const target: Frame = { progress: 0, px: 0, py: 0 };
  const current: Frame = { progress: 0, px: 0, py: 0 };
  let frame = 0;
  let disposed = false;

  const render = () => {
    frame = 0;
    let moving = false;
    for (const key of ["progress", "px", "py"] as const) {
      const delta = target[key] - current[key];
      if (Math.abs(delta) > 1e-4) {
        current[key] += delta * 0.12;
        moving = true;
      } else {
        current[key] = target[key];
      }
    }
    draw(current);
    renderer.render(scene, camera);
    if (moving && !disposed) frame = requestAnimationFrame(render);
  };
  const kick = () => {
    if (!frame && !disposed) frame = requestAnimationFrame(render);
  };

  return {
    setProgress(progress) {
      target.progress = Math.min(1, Math.max(0, progress));
      kick();
    },
    setPointer(x, y) {
      target.px = x;
      target.py = y;
      kick();
    },
    resize(width, height) {
      if (!width || !height) return;
      const aspect = width / height;
      camera.aspect = aspect;
      // Pull back on narrow canvases so the full layout width stays in view.
      const halfTan = Math.tan(THREE.MathUtils.degToRad(view.fov / 2));
      camera.position.set(0, 0, Math.max(view.distance, view.fitWidth / (2 * halfTan * aspect)));
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      kick();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (v: number) => v * v * (3 - 2 * v);
