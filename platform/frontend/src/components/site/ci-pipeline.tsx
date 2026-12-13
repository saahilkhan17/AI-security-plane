"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CircleCheck } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

type ProviderId = "github" | "jenkins" | "gitlab";

const PROVIDERS: Record<
  ProviderId,
  { name: string; planned: boolean; file: string; trigger: string; snippet: string }
> = {
  github: {
    name: "GitHub Actions",
    planned: false,
    file: ".github/workflows/aiscp-security.yml",
    trigger: "permissions: {}",
    snippet: `on:
  push:
    branches: ["main"]
permissions: {}
jobs:
  trigger-scan:
    runs-on: ubuntu-latest
    timeout-minutes: 2
    steps:
      - name: Trigger incremental scan
        run: |
          curl --fail-with-body --max-time 30 --retry 3 \\
            -X POST "$AISCP_URL" \\
            -H "Authorization: Bearer $AISCP_TRIGGER_TOKEN" \\
            -d '{"before":"…","after":"…","ref":"…"}'`,
  },
  jenkins: {
    name: "Jenkins",
    planned: true,
    file: "Jenkinsfile",
    trigger: "one stage, planned",
    snippet: `// Planned: not available yet. Sketch of the intended shape.
stage('AI Security Control Plane') {
  when { branch 'main' }
  steps {
    withCredentials([string(credentialsId: 'aiscp-trigger',
                            variable: 'AISCP_TRIGGER_TOKEN')]) {
      sh '''curl --fail-with-body -X POST "$AISCP_URL" \\
        -H "Authorization: Bearer $AISCP_TRIGGER_TOKEN" \\
        -d "{\\"after\\":\\"$GIT_COMMIT\\"}"'''
    }
  }
}`,
  },
  gitlab: {
    name: "GitLab CI",
    planned: true,
    file: ".gitlab-ci.yml",
    trigger: "one .pre job, planned",
    snippet: `# Planned: not available yet. Sketch of the intended shape.
aiscp-trigger:
  stage: .pre
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - >
      curl --fail-with-body -X POST "$AISCP_URL"
      -H "Authorization: Bearer $AISCP_TRIGGER_TOKEN"
      -d "{\\"after\\":\\"$CI_COMMIT_SHA\\"}"`,
  },
};
const ORDER: ProviderId[] = ["github", "jenkins", "gitlab"];

// Diagram space: a 1000 x 320 box. Your CI runs along lane A; the control
// plane forks off at the trigger onto lane B and merges back into main.
const A_Y = 100;
const B_Y = 220;
const A_PATH = "M50 100 L950 100";
const B_PATH = "M150 100 C200 100 200 220 250 220 L800 220 C850 220 850 100 900 100 L950 100";
/** Scroll share at which lane B starts drawing, and the share it spans */
const B_START = 0.1;
const B_SPAN = 0.86;

type Kind = "step" | "finding" | "passed" | "merge";
interface Stop {
  x: number;
  lane: "a" | "b";
  kind: Kind;
  title: string;
  detail: string;
  align?: "end";
}

function stopsFor(provider: (typeof PROVIDERS)[ProviderId]): Stop[] {
  return [
    { x: 50, lane: "a", kind: "step", title: "Push to main", detail: "a41f9c2" },
    { x: 150, lane: "a", kind: "step", title: "Trigger job", detail: provider.trigger },
    { x: 250, lane: "a", kind: "step", title: "Build", detail: "your job" },
    { x: 350, lane: "a", kind: "step", title: "Test", detail: "your job" },
    { x: 450, lane: "a", kind: "step", title: "Deploy", detail: "never gated" },
    { x: 350, lane: "b", kind: "step", title: "Incremental scan", detail: "3 changed files" },
    { x: 450, lane: "b", kind: "finding", title: "Finding", detail: "CWE-89 · high" },
    { x: 550, lane: "b", kind: "step", title: "Fix proposed", detail: "untrusted" },
    { x: 650, lane: "b", kind: "passed", title: "Checks", detail: "tests not run" },
    { x: 750, lane: "b", kind: "step", title: "Pull request", detail: "own branch" },
    {
      x: 950,
      lane: "a",
      kind: "merge",
      title: "You merge",
      detail: "only by you",
      align: "end",
    },
  ];
}

/** Scroll progress at which a stop's node is reached */
function reachAt(stop: Stop): number {
  if (stop.lane === "a") return (stop.x - 50) / 900;
  return B_START + ((stop.x - 150) / 750) * B_SPAN;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function Node({ stop, reached }: { stop: Stop; reached: boolean }) {
  const fill =
    stop.kind === "finding"
      ? "border-[var(--status-error)] bg-[var(--status-error)]"
      : stop.kind === "passed" || stop.kind === "merge"
        ? "border-[var(--status-ok)] bg-[var(--status-ok)]"
        : "border-foreground bg-foreground";
  return (
    <span
      aria-hidden="true"
      style={{ left: `${stop.x / 10}%`, top: `${((stop.lane === "a" ? A_Y : B_Y) / 320) * 100}%` }}
      className={cn(
        "absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-colors duration-300",
        stop.kind === "merge" ? "size-5" : "size-3.5",
        reached ? fill : "border-[var(--band-rail)] bg-background",
      )}
    />
  );
}

function Label({ stop, reached }: { stop: Stop; reached: boolean }) {
  const above = stop.lane === "a";
  return (
    <div
      style={{
        left: `${stop.x / 10}%`,
        top: `${(((above ? A_Y - 22 : B_Y + 22) / 320) * 100).toFixed(2)}%`,
      }}
      className={cn(
        "absolute flex w-36 flex-col gap-0.5",
        above ? "-translate-y-full" : "",
        stop.align === "end"
          ? "-translate-x-[calc(100%-0.75rem)] items-end text-right"
          : "-translate-x-1/2 items-center text-center",
      )}
    >
      <span
        className={cn(
          "text-sm leading-5 font-medium transition-colors duration-300",
          !reached && "text-muted-foreground",
        )}
      >
        {stop.title}
      </span>
      <span className="site-data text-xs text-muted-foreground">{stop.detail}</span>
    </div>
  );
}

function Lane({ d, draw }: { d: string; draw: number }) {
  return (
    <>
      <path d={d} fill="none" stroke="var(--band-rail)" strokeWidth={2} />
      <path
        d={d}
        fill="none"
        stroke="var(--foreground)"
        strokeWidth={3}
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - draw}
      />
    </>
  );
}

function Guarantee({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li className="flex flex-col gap-1.5 border-t pt-5">
      <span className="text-lg leading-7 font-medium">{title}</span>
      <span className="text-[15px] leading-6 text-muted-foreground">{children}</span>
    </li>
  );
}

/** The CI/CD band: one push across your pipeline and the control plane. */
export function CiPipeline() {
  const [providerId, setProviderId] = useState<ProviderId>("github");
  const provider = PROVIDERS[providerId];
  const stops = stopsFor(provider);
  // Resting state is the finished run; scroll scrubs it when motion is allowed.
  const [progress, setProgress] = useState(1);
  const diagramRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef(new Map<ProviderId, HTMLButtonElement>());
  const baseId = useId();

  useEffect(() => {
    const diagram = diagramRef.current;
    if (!diagram || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const trigger = ScrollTrigger.create({
      trigger: diagram,
      start: "top 80%",
      end: "bottom 35%",
      onUpdate: (self) => setProgress(Math.round(self.progress * 200) / 200),
    });
    setProgress(Math.round(trigger.progress * 200) / 200);
    return () => trigger.kill();
  }, []);

  const reached = (stop: Stop) => progress >= reachAt(stop) - 0.001;
  const done = progress >= 1;
  const latest = [...stops].sort((a, b) => reachAt(b) - reachAt(a)).find(reached);

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = ORDER[(ORDER.indexOf(providerId) + step + ORDER.length) % ORDER.length] ?? "github";
    setProviderId(next);
    tabRefs.current.get(next)?.focus();
  };

  return (
    <div className="flex flex-col gap-16">
      <figure className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <span>
              Run on <span className="site-data">main</span>{" "}
              <span className="site-data text-muted-foreground">a41f9c2</span>
            </span>
            <span className="text-muted-foreground">
              Top lane: {provider.name}
              {provider.planned && " (planned)"} · bottom lane: AI Security Control Plane
            </span>
          </div>
          <span aria-live="polite" className="inline-flex items-center gap-2 text-sm">
            {done ? (
              <>
                <CircleCheck aria-hidden="true" className="size-4 text-[var(--status-ok)]" />
                Merged by you
              </>
            ) : (
              <>
                <span aria-hidden="true" className="site-pulse-dot size-2 rounded-full bg-foreground" />
                <span className="text-muted-foreground">{latest?.title ?? "Waiting for a push"}</span>
              </>
            )}
          </span>
        </div>

        <div className="site-scroll-x -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div ref={diagramRef} className="relative aspect-[1000/320] min-w-[68rem]">
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 320"
              className="absolute inset-0 size-full overflow-visible"
            >
              <Lane d={A_PATH} draw={progress} />
              <Lane d={B_PATH} draw={clamp01((progress - B_START) / B_SPAN)} />
            </svg>
            <ol aria-label="One push, step by step">
              {stops.map((stop) => (
                <li key={`${stop.lane}-${stop.x}`}>
                  <Node stop={stop} reached={reached(stop)} />
                  <Label stop={stop} reached={reached(stop)} />
                </li>
              ))}
            </ol>
          </div>
        </div>
        <figcaption className="text-xs text-muted-foreground">
          Example data · one push, from your CI to a merged fix.
        </figcaption>
      </figure>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <div
            role="tablist"
            aria-label="CI system"
            className="flex w-fit flex-wrap gap-1 rounded-[12px] border bg-card p-1"
          >
            {ORDER.map((id) => {
              const p = PROVIDERS[id];
              const selected = id === providerId;
              return (
                <button
                  key={id}
                  ref={(el) => {
                    if (el) tabRefs.current.set(id, el);
                  }}
                  type="button"
                  role="tab"
                  id={`${baseId}-tab-${id}`}
                  aria-selected={selected}
                  aria-controls={`${baseId}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setProviderId(id)}
                  onKeyDown={onTabKey}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-2 rounded-[8px] px-3 text-sm font-medium transition-[background-color,color,transform] duration-200 ease-[var(--site-ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] active:scale-[0.97]",
                    selected
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {p.name}
                  {p.planned && (
                    <span
                      className={cn(
                        "rounded-[5px] border px-1.5 py-px text-[11px] leading-4 font-normal",
                        selected ? "border-background/30" : "",
                      )}
                    >
                      Planned
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div
            id={`${baseId}-panel`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${providerId}`}
            className="overflow-hidden rounded-[14px] border bg-card"
          >
            <div className="flex items-center justify-between gap-3 border-b px-4 py-2.5">
              <span className="site-data truncate text-xs">{provider.file}</span>
              {provider.planned ? (
                <span className="shrink-0 text-xs text-muted-foreground">Planned · sketch</span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-[var(--status-ok)]">
                  <CircleCheck aria-hidden="true" className="size-3.5" />
                  Available · installed for you
                </span>
              )}
            </div>
            <pre className="site-data site-scroll-x overflow-x-auto p-4 text-xs leading-5 text-[var(--ink-200)]">
              <code>{provider.snippet}</code>
            </pre>
          </div>
        </div>

        <ul className="flex flex-col gap-6 lg:col-span-4 lg:col-start-9">
          <Guarantee title="No checkout">Repository code never runs in the trigger job.</Guarantee>
          <Guarantee title="No token permissions">
            The job holds only a per-repository trigger token, rotated on reinstall.
          </Guarantee>
          <Guarantee title="Never in your way">
            Findings land in the dashboard. Your build, tests and deploy are not gated.
          </Guarantee>
        </ul>
      </div>
    </div>
  );
}
