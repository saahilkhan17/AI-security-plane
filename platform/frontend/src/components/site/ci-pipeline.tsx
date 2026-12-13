"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CircleCheck } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

type ProviderId = "github" | "jenkins" | "gitlab";

const PROVIDERS: Record<
  ProviderId,
  { name: string; planned: boolean; file: string; job: string; snippet: string }
> = {
  github: {
    name: "GitHub Actions",
    planned: false,
    file: ".github/workflows/aiscp-security.yml",
    job: "aiscp-security.yml · no checkout · permissions: {}",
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
    job: "one pipeline stage · no workspace checkout",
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
    job: "one .pre job · no repository code run",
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

type Lane = "ci" | "plane";
type Kind = "step" | "finding" | "passed" | "merge";
interface RunStep {
  at: string;
  lane: Lane;
  kind: Kind;
  title: string;
  detail: string;
  /** The control-plane lane forks off here */
  fork?: boolean;
}

function runFor(provider: (typeof PROVIDERS)[ProviderId]): RunStep[] {
  return [
    { at: "+0.0s", lane: "ci", kind: "step", title: "Push to main", detail: "a41f9c2 · 3 files changed" },
    {
      at: "+0.4s",
      lane: "ci",
      kind: "step",
      title: `${provider.name} runs the trigger job`,
      detail: provider.job,
    },
    {
      at: "+1.1s",
      lane: "ci",
      kind: "step",
      fork: true,
      title: "Push handed to the control plane",
      detail: "POST /api/v1/ci/push → 202 queued",
    },
    {
      at: "+1.2s",
      lane: "ci",
      kind: "step",
      title: "Your build, tests and deploy carry on",
      detail: "the trigger never gates your pipeline",
    },
    {
      at: "+2.0s",
      lane: "plane",
      kind: "step",
      title: "Incremental scan",
      detail: "diff since the last scanned commit · 3 files",
    },
    {
      at: "+6.4s",
      lane: "plane",
      kind: "finding",
      title: "Finding: SQL injection",
      detail: "CWE-89 · checkout.ts:142 · high",
    },
    {
      at: "you ask",
      lane: "plane",
      kind: "step",
      title: "Fix proposed by the model",
      detail: "treated as untrusted until checked",
    },
    {
      at: "+38s",
      lane: "plane",
      kind: "passed",
      title: "Deterministic checks",
      detail: "scope guard passed · static re-scan passed · tests not run",
    },
    {
      at: "you approve",
      lane: "plane",
      kind: "step",
      title: "Pull request on its own branch",
      detail: "aiscp/fix-cwe-89-checkout",
    },
    {
      at: "you merge",
      lane: "ci",
      kind: "merge",
      title: "The fix rejoins main",
      detail: "nothing merges without you",
    },
  ];
}

const FORK_AT = 2;
const MERGE_AT = 9;
// Lane centres inside the 3.5rem gutter
const LANE_X: Record<Lane, string> = { ci: "left-[11px]", plane: "left-[39px]" };

function Node({ step, reached }: { step: RunStep; reached: boolean }) {
  const filled =
    step.kind === "finding"
      ? "border-[var(--status-error)] bg-[var(--status-error)]"
      : step.kind === "passed" || step.kind === "merge"
        ? "border-[var(--status-ok)] bg-[var(--status-ok)]"
        : "border-[var(--ink-950)] bg-[var(--ink-950)]";
  return (
    <span
      className={cn(
        "absolute top-[15px] z-10 -translate-x-1/2 rounded-full border-2 transition-colors duration-300",
        step.kind === "merge" ? "size-4 top-[13px]" : "size-3",
        step.lane === "ci" ? "left-[12px]" : "left-[40px]",
        reached ? filled : "border-[var(--ink-300)] bg-card",
      )}
    />
  );
}

function Gutter({ index, reached }: { index: number; reached: (i: number) => boolean }) {
  const line = (on: boolean) => (on ? "bg-[var(--ink-950)]" : "bg-[var(--ink-200)]");
  const inPlane = index > FORK_AT && index < MERGE_AT;
  return (
    <>
      {/* Main lane runs the full height */}
      <span className={cn("absolute top-0 bottom-0 w-0.5", LANE_X.ci, line(reached(index)))} />
      {inPlane && (
        <span className={cn("absolute top-0 bottom-0 w-0.5", LANE_X.plane, line(reached(index)))} />
      )}
      {index === FORK_AT && (
        <>
          <span className={cn("absolute top-[20px] left-[12px] h-0.5 w-7", line(reached(index)))} />
          <span
            className={cn("absolute top-[20px] bottom-0 w-0.5", LANE_X.plane, line(reached(index)))}
          />
        </>
      )}
      {index === MERGE_AT && (
        <>
          <span className={cn("absolute top-0 h-[21px] w-0.5", LANE_X.plane, line(reached(index)))} />
          <span className={cn("absolute top-[20px] left-[12px] h-0.5 w-7", line(reached(index)))} />
        </>
      )}
    </>
  );
}

export function CiPipeline() {
  const [providerId, setProviderId] = useState<ProviderId>("github");
  const provider = PROVIDERS[providerId];
  const run = runFor(provider);
  // Static resting state is the finished run; scroll scrubs it when motion is allowed.
  const [reachedCount, setReachedCount] = useState(run.length);
  const listRef = useRef<HTMLOListElement>(null);
  const tabRefs = useRef(new Map<ProviderId, HTMLButtonElement>());
  const baseId = useId();

  useEffect(() => {
    const list = listRef.current;
    if (!list || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const total = run.length;
    const trigger = ScrollTrigger.create({
      trigger: list,
      start: "top 75%",
      end: "bottom 60%",
      onUpdate: (self) => setReachedCount(Math.round(self.progress * total)),
    });
    setReachedCount(Math.round(trigger.progress * total));
    return () => trigger.kill();
  }, [run.length]);

  const reached = (i: number) => i < reachedCount;
  const done = reachedCount >= run.length;
  const latest = run[Math.max(0, reachedCount - 1)];

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = ORDER[(ORDER.indexOf(providerId) + step + ORDER.length) % ORDER.length] ?? "github";
    setProviderId(next);
    tabRefs.current.get(next)?.focus();
  };

  return (
    <div className="grid gap-14 lg:grid-cols-12">
      <div className="flex flex-col gap-6 lg:col-span-5">
        <div
          role="tablist"
          aria-label="CI system"
          className="flex w-fit flex-wrap gap-1 rounded-[12px] border bg-[var(--ink-100)] p-1"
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
                  "inline-flex min-h-10 items-center gap-2 rounded-[8px] px-3 text-sm font-medium transition-[background-color,color,transform] duration-200 ease-[var(--site-ease-out)] active:scale-[0.97]",
                  selected
                    ? "bg-card text-foreground shadow-[0_1px_2px_rgba(23,23,22,0.08)]"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {p.name}
                {p.planned && (
                  <span className="rounded-[5px] border px-1.5 py-px text-[11px] leading-4 font-normal text-muted-foreground">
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
          <pre className="site-data overflow-x-auto p-4 text-xs leading-5 text-[var(--ink-800)]">
            <code>{provider.snippet}</code>
          </pre>
        </div>

        <ul className="flex flex-col gap-3 text-[15px] leading-6 text-muted-foreground">
          <li>
            <span className="font-medium text-foreground">No checkout.</span> Repository code
            never runs in the trigger job.
          </li>
          <li>
            <span className="font-medium text-foreground">No token permissions.</span> The job
            holds only a per-repository trigger token, rotated on reinstall.
          </li>
          <li>
            <span className="font-medium text-foreground">Never in your way.</span> Findings land
            in the dashboard; your build is not gated.
          </li>
        </ul>
      </div>

      <figure className="flex flex-col gap-3 lg:col-span-7">
        <div className="overflow-hidden rounded-[14px] border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
            <span className="text-sm font-medium">
              Run on <span className="site-data">main</span> ·{" "}
              <span className="site-data text-muted-foreground">a41f9c2</span>
            </span>
            <span aria-live="polite" className="inline-flex items-center gap-2 text-xs">
              {done ? (
                <>
                  <CircleCheck aria-hidden="true" className="size-3.5 text-[var(--status-ok)]" />
                  Merged by you
                </>
              ) : (
                <>
                  <span
                    aria-hidden="true"
                    className="site-pulse-dot size-2 rounded-full bg-[var(--ink-950)]"
                  />
                  <span className="text-muted-foreground">
                    {reachedCount === 0 ? "Waiting for a push" : latest?.title}
                  </span>
                </>
              )}
            </span>
          </div>

          <div className="flex gap-5 border-b px-4 py-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-3 w-0.5 bg-[var(--ink-950)]" />
              {provider.name}
              {provider.planned && " (planned)"}
            </span>
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="ml-3 h-3 w-0.5 bg-[var(--ink-950)]" />
              AI Security Control Plane
            </span>
          </div>

          <ol ref={listRef} className="px-4 py-3">
            {run.map((step, index) => (
              <li
                key={step.title}
                className="relative grid grid-cols-[3.5rem_1fr_auto] items-start gap-x-3"
              >
                <div aria-hidden="true" className="relative self-stretch">
                  <Gutter index={index} reached={reached} />
                  <Node step={step} reached={reached(index)} />
                </div>
                <div className="flex min-w-0 flex-col gap-0.5 py-2.5">
                  <span
                    className={cn(
                      "text-[15px] leading-6 font-medium transition-colors duration-300",
                      !reached(index) && "text-muted-foreground",
                    )}
                  >
                    {step.title}
                  </span>
                  <span className="site-data truncate text-xs text-muted-foreground">
                    {step.detail}
                  </span>
                </div>
                <span className="site-data py-3 text-xs text-muted-foreground tabular-nums">
                  {step.at}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <figcaption className="text-xs text-muted-foreground">
          Example data · one push, from your CI to a merged fix. Scroll to run it.
        </figcaption>
      </figure>
    </div>
  );
}
