"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import { layoutLabels } from "@/components/site/graph/label-layout";
import { LogTicker } from "@/components/site/log-ticker";
import {
  readMode,
  readServerMode,
  subscribeNoop,
  type Mode,
} from "@/components/site/three/webgl-mode";
import { isAppEnabled } from "@/lib/app-mode";
import { cn } from "@/lib/utils";

import {
  BRANCH_NAME,
  GRAPH_NODES,
  LABEL_META,
  branchDrawFor,
  type GraphNode,
} from "./graph-data";

const FIX_NODE_IDS = GRAPH_NODES.filter((n) => n.lane === "fix").map((n) => n.id);
import { GraphFallback } from "./graph-fallback";
import type { GraphScene } from "./graph-scene";

gsap.registerPlugin(ScrollTrigger);

/** When chips collide, the higher number stays: the story's beats outrank its bookkeeping. */
const LABEL_PRIORITY: Record<string, number> = {
  finding: 10,
  merge: 9,
  proposal: 8,
  tests: 7,
  scan: 6,
  repo: 3,
  scope: 2,
  rescan: 1,
};
/** Stem lengths: fix-lane labels alternate between two rows a full chip height apart. */
const STEM_SHORT = 12;
const STEM_LONG = 40;
/** No label chip may hang below this many px above the graph box's bottom edge. */
const BOTTOM_CLEARANCE = 12;

const DOT: Record<GraphNode["kind"], string> = {
  commit: "bg-[var(--ink-800)]",
  finding: "bg-[var(--status-error)]",
  proposal: "bg-[var(--ink-950)]",
  passed: "bg-[var(--status-ok)]",
  neutral: "border-2 border-[var(--ink-400)] bg-transparent",
  merge: "border-2 border-[var(--ink-950)] bg-transparent",
};

/**
 * Primary action, shared by the hero and the close. A marketing-only build has no app to sign
 * in to, so the primary action becomes the walkthrough instead of /login.
 */
export function GetStartedLink({ className }: { className?: string }) {
  const appEnabled = isAppEnabled();
  return (
    <Link
      href={appEnabled ? "/login" : "/product/how-it-works"}
      className={cn(
        "group inline-flex h-12 items-center gap-2 rounded-[10px] bg-[var(--ink-950)] px-5 text-[15px] font-medium text-[var(--ink-50)] transition-[background-color,transform] duration-200 ease-[var(--site-ease-out)] hover:bg-[var(--ink-800)] active:scale-[0.98]",
        className,
      )}
    >
      {appEnabled ? "Get started" : "See how it works"}
      <ArrowRight
        aria-hidden="true"
        className="size-4 transition-transform duration-200 ease-[var(--site-ease-out)] group-hover:translate-x-0.5"
      />
    </Link>
  );
}

function HeroCopy({ children }: { children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <h1
        id="hero-heading"
        className="site-enter max-w-[15ch] text-[2.5rem] leading-[1.04] font-medium tracking-[-0.035em] text-balance sm:text-[3.5rem] lg:text-[3.25rem] xl:text-[4.25rem]"
      >
        Secure your code. Automate the path to remediation.
      </h1>
      <p
        className="site-enter max-w-md text-lg leading-7 text-muted-foreground"
        style={{ animationDelay: "90ms" }}
      >
        Scan your GitHub repositories, let a model propose a fix for each finding, check it with
        deterministic guards, and open the pull request only when you approve it.
      </p>
      <div
        className="site-enter flex flex-wrap items-center gap-x-6 gap-y-3"
        style={{ animationDelay: "180ms" }}
      >
        <GetStartedLink />
        {isAppEnabled() && (
          <Link
            href="/product/how-it-works"
            className="inline-flex min-h-11 items-center text-[15px] font-medium underline decoration-[var(--ink-300)] transition-colors duration-200 hover:decoration-[var(--ink-950)]"
          >
            Explore the platform
          </Link>
        )}
      </div>
      {children}
    </div>
  );
}

/**
 * First viewport: the product's mechanism as a 3D commit graph. A finding
 * forks off main; scroll draws the fix branch commit by commit; the merge
 * stays a hollow ring because only you can close it.
 */
export function CommitGraphHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef(new Map<string, HTMLDivElement>());
  const detected = useSyncExternalStore(subscribeNoop, readMode, readServerMode);
  // Set only from async failure paths (scene creation or chunk load failed).
  const [failed, setFailed] = useState(false);
  const mode: Mode = failed ? "static" : detected;
  const setMode = (next: Mode) => setFailed(next === "static");

  useEffect(() => {
    if (mode !== "3d") return;
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const section = sectionRef.current;
    const graph = graphRef.current;
    if (!canvas || !stage || !section || !graph) return;

    let scene: GraphScene | null = null;
    let cancelled = false;
    const cleanups: (() => void)[] = [];

    import("./graph-scene")
      .then(({ createGraphScene }) => {
        if (cancelled) return;
        try {
          scene = createGraphScene(canvas);
        } catch {
          setMode("static");
          return;
        }
        const s = scene;

        const narrow = () => stage.clientWidth < 768;
        // Fix-lane labels hang below their node: leave room for stem and chip in the box.
        const LABEL_FLOOR = 76;
        // Chip widths only change with breakpoint and font load: measure then, not per frame.
        const widths = new Map<string, number>();
        const chips = new Map<string, HTMLElement>();
        const measure = () => {
          for (const [id, el] of labelRefs.current) {
            const chip = el.querySelector<HTMLElement>("[data-chip]");
            if (chip) chips.set(id, chip);
            widths.set(id, chip?.offsetWidth ?? 0);
          }
        };
        s.onFrame(() => {
          const maxY = graph.clientHeight - LABEL_FLOOR;
          const projected = s.projected().map((p) => {
            const node = GRAPH_NODES.find((n) => n.id === p.id);
            const below = node?.lane === "fix";
            return {
              ...p,
              y: Math.min(p.y, maxY),
              below,
              stem: below && FIX_NODE_IDS.indexOf(p.id) % 2 === 1 ? STEM_LONG : STEM_SHORT,
            };
          });
          const placements = layoutLabels(
            projected.map((p) => ({
              id: p.id,
              x: p.x,
              y: p.y,
              width: widths.get(p.id) ?? 0,
              below: p.below,
              stem: p.stem,
              priority: LABEL_PRIORITY[p.id] ?? 0,
            })),
            graph.clientWidth,
            { floor: graph.clientHeight - BOTTOM_CLEARANCE },
          );
          for (const p of projected) {
            const el = labelRefs.current.get(p.id);
            if (!el) continue;
            const place = placements.get(p.id);
            el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
            el.dataset.reached = String(p.reached);
            el.dataset.fits = String(place?.visible ?? false);
            const chip = chips.get(p.id);
            if (chip) chip.style.transform = `translateX(${place?.shift ?? 0}px)`;
          }
        });

        const resize = () => {
          s.resize(graph.clientWidth, graph.clientHeight);
          measure();
        };
        void document.fonts.ready.then(() => {
          if (!cancelled) measure();
        });
        const ro = new ResizeObserver(resize);
        ro.observe(graph);
        resize();
        cleanups.push(() => ro.disconnect());

        // A short lead-in on load starts the fork; scroll takes over from there.
        const intro = { draw: 0 };
        let scrollDraw = 0;
        const apply = () => s.setDraw(Math.max(intro.draw, scrollDraw));
        const introTween = gsap.to(intro, {
          draw: 0.08,
          duration: 1.6,
          delay: 0.5,
          ease: "power3.out",
          onUpdate: apply,
        });
        const trigger = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            scrollDraw = branchDrawFor(self.progress);
            apply();
          },
        });
        cleanups.push(() => {
          introTween.kill();
          trigger.kill();
        });

        const onPointer = (event: PointerEvent) => {
          if (narrow()) return;
          const rect = graph.getBoundingClientRect();
          s.setPointer(
            ((event.clientX - rect.left) / rect.width) * 2 - 1,
            ((event.clientY - rect.top) / rect.height) * 2 - 1,
          );
        };
        window.addEventListener("pointermove", onPointer, { passive: true });
        cleanups.push(() => window.removeEventListener("pointermove", onPointer));
      })
      .catch(() => setMode("static"));

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
      scene?.dispose();
    };
  }, [mode]);

  const description = (
    <ol className="sr-only">
      {GRAPH_NODES.map((node) => (
        <li key={node.id}>
          {node.title}: {node.meta}
        </li>
      ))}
    </ol>
  );

  if (mode === "static") {
    return (
      <section aria-labelledby="hero-heading" className="border-b">
        <div className="mx-auto w-full max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:pt-24">
          <HeroCopy />
          <figure className="mt-14 flex flex-col gap-3">
            <GraphFallback />
            <figcaption className="text-xs text-muted-foreground">
              Example data · branch <span className="site-data">{BRANCH_NAME}</span>
            </figcaption>
          </figure>
        </div>
        <LogTicker />
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="relative h-[190svh] border-b"
    >
      <div
        ref={stageRef}
        className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col overflow-hidden"
      >
        <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col gap-8 px-4 pt-16 sm:px-6 lg:flex-row lg:items-center lg:gap-12 lg:pt-0">
          <div className="shrink-0 lg:w-[30rem] xl:w-[36rem]">
            <HeroCopy>{description}</HeroCopy>
          </div>
          {/* Bleeds to the viewport edge on the right (both sides below lg); fades in on its left at lg. */}
          <div
            ref={graphRef}
            className="relative -mx-4 min-h-40 flex-1 self-stretch sm:-mx-6 lg:mx-0 lg:-mr-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] lg:[mask-image:linear-gradient(to_right,transparent,black_18%)]"
          >
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="absolute inset-0 size-full"
              data-testid="commit-graph"
            />

            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              {GRAPH_NODES.map((node) => {
                const below = node.lane === "fix";
                // Fix-lane nodes sit close together: alternate their labels in two rows.
                const lowered = below && FIX_NODE_IDS.indexOf(node.id) % 2 === 1;
                const secondary = node.id === "scope" || node.id === "rescan" || node.id === "repo";
                return (
                  <div
                    key={node.id}
                    ref={(el) => {
                      if (el) labelRefs.current.set(node.id, el);
                      else labelRefs.current.delete(node.id);
                    }}
                    data-reached="pending"
                    className={cn(
                      "group/label absolute top-0 left-0 opacity-0 transition-opacity duration-500 ease-[var(--site-ease-out)] data-[fits=false]:invisible data-[reached=false]:opacity-35 data-[reached=true]:opacity-100",
                      secondary && "max-md:hidden",
                    )}
                  >
                    <div
                      className={cn(
                        "absolute left-0 flex -translate-x-1/2 flex-col items-center",
                        below ? "top-6" : "bottom-6 flex-col-reverse",
                      )}
                    >
                      <span
                        className="w-px bg-[var(--ink-300)]"
                        style={{ height: lowered ? STEM_LONG : STEM_SHORT }}
                      />
                      <span
                        data-chip
                        className="mt-1 mb-1 flex items-center gap-1.5 rounded-md bg-[var(--ink-50)]/85 px-2 py-1 whitespace-nowrap"
                      >
                        <span className={cn("size-2 shrink-0 rounded-full", DOT[node.kind])} />
                        <span className="text-[13px] leading-4 font-medium">{node.title}</span>
                        {LABEL_META.has(node.id) && (
                          <span className="site-data hidden text-xs leading-4 text-muted-foreground sm:inline">
                            {node.meta}
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <p className="pointer-events-none absolute inset-x-0 top-4 mx-auto w-full max-w-7xl px-4 text-right text-xs text-muted-foreground sm:px-6">
          Example data · branch <span className="site-data">{BRANCH_NAME}</span>
        </p>
        <LogTicker />
      </div>
    </section>
  );
}
