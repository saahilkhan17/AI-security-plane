import { ArrowRight, GitPullRequest } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { AuthorityTable } from "@/components/site/authority-table";
import { CiPipeline } from "@/components/site/ci-pipeline";
import { CommitGraphHero, GetStartedLink } from "@/components/site/graph/commit-graph-hero";
import { isAppEnabled } from "@/lib/app-mode";
import { ProductDemo } from "@/components/site/demo/product-demo";
import { FitStrip } from "@/components/site/fit-strip";
import { HorizontalScroll } from "@/components/site/motion/horizontal-scroll";
import { PipelineRail } from "@/components/site/pipeline-rail";
import { ScrollScene } from "@/components/site/three/scroll-scene";
import { VerdictChip } from "@/components/site/verdict-chip";
import { cn } from "@/lib/utils";

const PROBLEMS = [
  {
    title: "Fragmented tooling",
    body: "Scanners, trackers, and chat threads each hold a piece of the truth. Nobody owns the path from alert to fix.",
    answer: "One queue for every repository, scan and finding",
  },
  {
    title: "Alert fatigue",
    body: "Findings arrive without evidence or context, so teams triage by interruption instead of by risk.",
    answer: "Each finding cites its rule, severity and exact lines",
  },
  {
    title: "Manual remediation",
    body: "Reproduction, patching, and re-checking fall on whoever is free, usually the person who least needs another task.",
    answer: "The model drafts the patch; deterministic checks judge it",
  },
  {
    title: "Slow resolution",
    body: "Weeks pass between a finding and a shipped fix, while the vulnerable code stays live.",
    answer: "Detection to a reviewable pull request in one pipeline",
  },
] as const;

function MockShell({ children }: { children: ReactNode }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-48 flex-col justify-center gap-2.5 overflow-hidden border-b bg-[var(--ink-100)] p-5 group-data-[pinned=true]/hs:h-40 group-data-[pinned=true]/hs:py-3"
    >
      {children}
    </div>
  );
}

function MockRow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-[10px] border bg-card px-3 py-2.5 shadow-[0_1px_2px_rgba(23,23,22,0.05)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

function Dot({ className }: { className: string }) {
  return <span className={cn("size-2 shrink-0 rounded-full", className)} />;
}

const CAPABILITIES: { title: string; body: string; visual: ReactNode }[] = [
  {
    title: "Connect and sync repositories",
    body: "Validate a GitHub token, discover repositories, and keep them in sync from one list. No code executes to connect them.",
    visual: (
      <MockShell>
        {["octocat/web-store", "octocat/api-service", "octocat/billing-worker"].map((repo) => (
          <MockRow key={repo}>
            <span className="site-data truncate text-xs">{repo}</span>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-status-ok">
              <Dot className="bg-status-ok" />
              Synced
            </span>
          </MockRow>
        ))}
      </MockShell>
    ),
  },
  {
    title: "Scan on demand, incrementally from CI",
    body: "Run a full scan when you need one. Install the CI workflow and pushes trigger incremental scans of what changed.",
    visual: (
      <MockShell>
        <MockRow>
          <span className="inline-flex items-center gap-2 text-xs">
            <Dot className="site-pulse-dot bg-[var(--ink-950)]" />
            Full scan running
          </span>
          <span className="rounded-[6px] border px-2 py-0.5 text-xs text-muted-foreground">
            Cancel
          </span>
        </MockRow>
        <div className="h-1.5 overflow-hidden rounded-full bg-[var(--ink-200)]">
          <div className="h-full w-2/3 rounded-full bg-[var(--ink-950)]" />
        </div>
        <p className="site-data px-1 text-xs text-muted-foreground">1,284 files · pattern rules</p>
      </MockShell>
    ),
  },
  {
    title: "Triage findings with their evidence",
    body: "Every finding carries severity, category, and the exact lines it cites. Filter by repo or severity, ignore noise with a reason.",
    visual: (
      <MockShell>
        {[
          { file: "checkout.ts:142", tag: "CWE-89", dot: "bg-severity-high" },
          { file: "config.ts:8", tag: "Secret", dot: "bg-severity-critical" },
          { file: "upload.ts:57", tag: "CWE-73", dot: "bg-severity-medium" },
        ].map((row) => (
          <MockRow key={row.file}>
            <span className="inline-flex min-w-0 items-center gap-2 text-xs">
              <Dot className={row.dot} />
              <span className="site-data truncate">{row.file}</span>
            </span>
            <span className="site-data shrink-0 text-xs text-muted-foreground">{row.tag}</span>
          </MockRow>
        ))}
      </MockShell>
    ),
  },
  {
    title: "Generate a remediation proposal",
    body: "The model proposes replacement text for one file. The platform, never the model, builds the diff you review.",
    visual: (
      <MockShell>
        <div className="site-data overflow-hidden rounded-[10px] border bg-card py-1.5 text-xs leading-6">
          <p className="bg-[var(--site-diff-del-bg)] px-3 whitespace-nowrap">
            - query(&quot;...email = &apos;&quot; + req.params.email + &apos;&quot;)
          </p>
          <p className="bg-[var(--site-diff-add-bg)] px-3 whitespace-nowrap">
            + query(&quot;...email = $1&quot;, [req.params.email])
          </p>
        </div>
        <p className="px-1 text-xs text-muted-foreground">
          Single-file proposal · platform-built diff
        </p>
      </MockShell>
    ),
  },
  {
    title: "Validate before you are asked to trust it",
    body: "Scope guards and a static re-scan check the patched content. Each verdict says what ran, and what did not.",
    visual: (
      <MockShell>
        <MockRow>
          <span className="text-xs">Scope guard</span>
          <VerdictChip verdict="PASSED" />
        </MockRow>
        <MockRow>
          <span className="text-xs">Static re-scan</span>
          <VerdictChip verdict="PASSED" />
        </MockRow>
        <MockRow>
          <span className="text-xs">Test execution</span>
          <VerdictChip verdict="NOT_APPLICABLE" />
        </MockRow>
      </MockShell>
    ),
  },
  {
    title: "Publish a pull request, merge on your click",
    body: "Accepted fixes publish on their own branch with checks attached. Merging verifies the head SHA, and waits for you.",
    visual: (
      <MockShell>
        <MockRow>
          <span className="inline-flex min-w-0 items-center gap-2 text-xs">
            <GitPullRequest aria-hidden="true" className="size-3.5 shrink-0 text-status-ok" />
            <span className="site-data truncate">aiscp/fix-a1b2c3d4-a1</span>
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">Ready for review</span>
        </MockRow>
        <div className="flex gap-2 px-1">
          <span className="inline-flex h-8 items-center rounded-[8px] bg-[var(--ink-950)] px-3 text-xs font-medium text-[var(--ink-50)]">
            Merge
          </span>
          <span className="inline-flex h-8 items-center rounded-[8px] border bg-card px-3 text-xs text-muted-foreground">
            View on GitHub
          </span>
        </div>
      </MockShell>
    ),
  },
];

const FIRST_RUN = ["Connect a repository", "Run a scan", "Review the proposed fix"] as const;

function SectionHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2
      id={id}
      className="max-w-3xl text-4xl leading-[1.05] font-medium tracking-[-0.03em] text-balance sm:text-5xl"
    >
      {children}
    </h2>
  );
}

export default function ProductPage() {
  return (
    <>
      <CommitGraphHero />

      <FitStrip />

      {/* Problem: a full-bleed band where scroll files scattered findings into one queue */}
      <section aria-labelledby="problem-heading" className="border-b">
        <div className="mx-auto w-full max-w-7xl px-4 pt-24 sm:px-6 lg:pt-32">
          <h2
            id="problem-heading"
            className="max-w-4xl text-5xl leading-[1.02] font-medium tracking-[-0.035em] text-balance sm:text-6xl lg:text-7xl"
          >
            Security work is scattered.{" "}
            <span className="text-muted-foreground">Remediation is slow.</span>
          </h2>
        </div>
        <ScrollScene
          scene="scatter"
          className="h-[18rem] w-full sm:h-[24rem] lg:h-[28rem]"
          start="top 70%"
          end="top 5%"
          caption="Findings from four tools, filed by scroll into one queue, most severe first."
        />
        <div className="mx-auto w-full max-w-7xl px-4 pt-12 pb-24 sm:px-6 lg:pb-32">
          <ul className="grid gap-y-10 border-t sm:grid-cols-2 lg:grid-cols-4">
            {PROBLEMS.map((problem) => (
              <li
                key={problem.title}
                className="flex flex-col gap-3 pt-8 sm:pr-8 lg:border-l lg:px-6 lg:first:border-l-0 lg:first:pl-0"
              >
                <h3 className="flex items-center gap-3 text-lg leading-7 font-medium">
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-full border-2 border-[var(--ink-400)]"
                  />
                  {problem.title}
                </h3>
                <p className="text-[15px] leading-6 text-muted-foreground">{problem.body}</p>
                <p className="mt-auto flex items-start gap-2 pt-3 text-[15px] leading-6 font-medium">
                  <ArrowRight aria-hidden="true" className="mt-1 size-4 shrink-0" />
                  {problem.answer}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Workflow: the eight stages as a graph */}
      <section aria-labelledby="workflow-heading" className="border-b bg-card">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-14 px-4 py-24 sm:px-6 lg:grid-cols-12 lg:py-32">
          <div className="lg:col-span-5">
            <div className="flex flex-col gap-6 lg:sticky lg:top-32">
              <SectionHeading id="workflow-heading">
                One pipeline, from detection to merge
              </SectionHeading>
              <p className="max-w-md text-lg leading-7 text-muted-foreground">
                Eight stages in one dashboard. The model proposes; deterministic checks and your
                review decide. The fix travels on its own branch and only rejoins main through
                you.
              </p>
              <Link
                href="/product/how-it-works"
                className="inline-flex min-h-11 w-fit items-center text-[15px] font-medium underline decoration-[var(--ink-300)] transition-colors duration-200 hover:decoration-[var(--ink-950)]"
              >
                Read every stage in detail
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <PipelineRail />
          </div>
        </div>
      </section>

      <ProductDemo />

      {/* Capabilities: a sideways pass over the real surfaces, each a card with its text inside */}
      <section aria-labelledby="capabilities-heading" className="border-b">
        <HorizontalScroll
          className="py-24 lg:py-16 lg:data-[pinned=true]:py-8"
          header={
            <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-5 px-4 pb-12 sm:px-6 lg:grid-cols-12 lg:items-end lg:pb-10 group-data-[pinned=true]/hs:pb-6">
              {/* Pinned, the heading drops to one line so the whole section fits the screen. */}
              <div className="lg:col-span-7 group-data-[pinned=true]/hs:[&_h2]:text-4xl">
                <SectionHeading id="capabilities-heading">
                  Capabilities, in the interface they live in
                </SectionHeading>
              </div>
              <p className="max-w-md text-[15px] leading-6 text-muted-foreground lg:col-span-4 lg:col-start-9">
                Not a feature list. The actual surfaces you work in, from connecting a repository
                to merging its fix.
              </p>
            </div>
          }
        >
          {CAPABILITIES.map((capability, index) => (
            <article
              key={capability.title}
              className="flex flex-col overflow-hidden rounded-[14px] border bg-card lg:w-[26rem] lg:shrink-0"
            >
              {capability.visual}
              <div className="flex flex-1 flex-col gap-2 p-6 group-data-[pinned=true]/hs:p-5">
                <span className="site-data text-xs text-muted-foreground">
                  {String(index + 1).padStart(2, "0")} / {String(CAPABILITIES.length).padStart(2, "0")}
                </span>
                <h3 className="text-lg leading-7 font-medium text-balance">{capability.title}</h3>
                <p className="text-[15px] leading-6 text-muted-foreground">{capability.body}</p>
              </div>
            </article>
          ))}
        </HorizontalScroll>
      </section>

      {/* CI/CD: the one inverted band, where the platform sits in an existing pipeline */}
      <section aria-labelledby="ci-heading" className="site-band-ink">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-14 px-4 py-24 sm:px-6 lg:py-32">
          <div className="flex max-w-3xl flex-col gap-5">
            <SectionHeading id="ci-heading">Plugs into the pipeline you already run</SectionHeading>
            <p className="text-lg leading-7 text-muted-foreground">
              Your CI keeps building, testing and deploying. One extra job tells the control plane
              what changed; the scan, the fix and the pull request happen on the platform, not in
              your runner.
            </p>
          </div>
          <CiPipeline />
        </div>
      </section>

      {/* Architecture: who holds each decision */}
      <section aria-labelledby="architecture-heading" className="border-b bg-card">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-14 px-4 py-24 sm:px-6 lg:grid-cols-12 lg:py-32">
          <div className="flex flex-col gap-6 lg:col-span-4">
            <SectionHeading id="architecture-heading">A control plane, not a pile of bots</SectionHeading>
            <p className="text-lg leading-7 text-muted-foreground">
              One deterministic orchestrator owns every state transition. The model only ever
              proposes; the platform checks, and you decide.
            </p>
            <Link
              href="/product/architecture"
              className="inline-flex h-11 w-fit items-center rounded-[10px] border border-[var(--ink-300)] px-4 text-[15px] font-medium transition-[border-color,transform] duration-200 ease-[var(--site-ease-out)] hover:border-[var(--ink-950)] active:scale-[0.98]"
            >
              Read the architecture
            </Link>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <AuthorityTable />
          </div>
        </div>
      </section>

      {/* Close: the merge ring the hero left open, closed by scroll */}
      <section aria-labelledby="close-heading" className="overflow-hidden">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-8 px-4 py-24 text-center sm:px-6 lg:py-32">
          <ScrollScene
            scene="ring"
            start="top 85%"
            end="center 60%"
            className="pointer-events-none -my-6 size-[15rem] sm:size-[18rem]"
            fallback={
              <span
                aria-hidden="true"
                className="block size-[10rem] rounded-full border-[3px] border-[var(--ink-950)] sm:size-[13rem]"
              />
            }
          />
          <h2
            id="close-heading"
            className="max-w-4xl text-5xl leading-[1.02] font-medium tracking-[-0.035em] text-balance sm:text-6xl lg:text-7xl"
          >
            Secure your code. Automate the path to remediation.
          </h2>
          <p className="max-w-xl text-lg leading-7 text-pretty text-muted-foreground">
            Connect a repository and run your first scan. Proposals are validated
            deterministically, and nothing merges without you.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <GetStartedLink />
            {isAppEnabled() && (
              <Link
                href="/product/how-it-works"
                className="inline-flex h-12 items-center rounded-[10px] border border-[var(--ink-300)] px-5 text-[15px] font-medium transition-[border-color,transform] duration-200 ease-[var(--site-ease-out)] hover:border-[var(--ink-950)] active:scale-[0.98]"
              >
                See how it works
              </Link>
            )}
          </div>
          <ol
            aria-label="Your first run"
            className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[15px] text-muted-foreground"
          >
            {FIRST_RUN.map((step, index) => (
              <li key={step} className="inline-flex items-center gap-3">
                {index > 0 && <ArrowRight aria-hidden="true" className="size-4" />}
                {step}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
