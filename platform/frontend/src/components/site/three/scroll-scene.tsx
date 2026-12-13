"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import type { SiteScene } from "./scene-kit";
import { readMode, readServerMode, subscribeNoop } from "./webgl-mode";

gsap.registerPlugin(ScrollTrigger);

const SCENES = {
  scatter: () => import("./scatter-scene").then((m) => m.createScatterScene),
  ring: () => import("./ring-scene").then((m) => m.createRingScene),
};

/**
 * A decorative three.js scene scrubbed by its section's scroll and tilted by
 * the pointer. Under reduced motion, without WebGL, or if the scene fails, it
 * renders `fallback` (or nothing) instead of a canvas.
 */
export function ScrollScene({
  scene,
  className,
  caption,
  fallback = null,
  start = "top 75%",
  end = "bottom 60%",
}: {
  scene: keyof typeof SCENES;
  className?: string;
  /** Shown under the canvas only while the 3D scene renders */
  caption?: string;
  fallback?: ReactNode;
  start?: string;
  end?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detected = useSyncExternalStore(subscribeNoop, readMode, readServerMode);
  const [failed, setFailed] = useState(false);
  const mode = failed ? "static" : detected;

  useEffect(() => {
    if (mode !== "3d") return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    let instance: SiteScene | null = null;
    let cancelled = false;
    const cleanups: (() => void)[] = [];

    SCENES[scene]()
      .then((create) => {
        if (cancelled) return;
        try {
          instance = create(canvas);
        } catch {
          setFailed(true);
          return;
        }
        const s = instance;

        const ro = new ResizeObserver(() => s.resize(wrap.clientWidth, wrap.clientHeight));
        ro.observe(wrap);
        cleanups.push(() => ro.disconnect());

        const trigger = ScrollTrigger.create({
          trigger: wrap.closest("section") ?? wrap,
          start,
          end,
          onUpdate: (self) => s.setProgress(self.progress),
          onRefresh: (self) => s.setProgress(self.progress),
        });
        cleanups.push(() => trigger.kill());

        const onPointer = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          s.setPointer(
            (event.clientX / window.innerWidth) * 2 - 1,
            (event.clientY / window.innerHeight) * 2 - 1,
          );
        };
        window.addEventListener("pointermove", onPointer, { passive: true });
        cleanups.push(() => window.removeEventListener("pointermove", onPointer));
      })
      .catch(() => setFailed(true));

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
      instance?.dispose();
    };
  }, [mode, scene, start, end]);

  if (mode === "static") return fallback;
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div ref={wrapRef} aria-hidden="true" className="relative min-h-0 flex-1">
        <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      </div>
      {caption && <p className="px-4 text-center text-xs text-muted-foreground">{caption}</p>}
    </div>
  );
}
