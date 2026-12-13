"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

/**
 * On wide screens with motion allowed, pins its section and turns vertical
 * scroll into a sideways pass over the track, with a progress hairline under
 * it. Everywhere else the track is an ordinary wrapping layout, so every panel
 * is reachable without the effect.
 */
export function HorizontalScroll({
  header,
  children,
  className,
}: {
  header: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const bar = barRef.current;
    if (!section || !track || !bar) return;

    const mm = gsap.matchMedia();
    // Pinned, the compact layout fits 600px of height: below that the whole section could not
    // stay in view, so it stays an ordinary grid instead of cropping its heading or cards.
    mm.add(
      "(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)",
      () => {
        section.dataset.pinned = "true";
        let settled = 0;
        const distance = () => Math.max(track.scrollWidth - section.clientWidth, 0);
        // Stops where each card's left edge meets the first card's: scroll comes to rest on whole cards.
        const stops = () => {
          const cards = Array.from(track.children) as HTMLElement[];
          const first = cards[0]?.offsetLeft ?? 0;
          const d = distance() || 1;
          return [...cards.map((c) => Math.min((c.offsetLeft - first) / d, 1)), 1];
        };
        gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top+=64",
            // A longer lock than the travel distance slows the pass so each card can be read.
            end: () => `+=${distance() * 1.6}`,
            pin: true,
            scrub: 0.5,
            snap: {
              // Decide from the card it last rested on, not GSAP's direction, which flips while
              // the snap itself scrolls and would bounce it back: past it moves on to the next
              // whole card, short of it goes back to the previous one.
              snapTo: (value: number, self?: ScrollTrigger) => {
                const p = self?.progress ?? value;
                const all = stops();
                if (p > settled + 0.001) return all.find((x) => x >= p - 0.001) ?? 1;
                if (p < settled - 0.001) return all.findLast((x) => x <= p + 0.001) ?? 0;
                return settled;
              },
              onComplete: (self: ScrollTrigger) => {
                settled = self.progress;
              },
              duration: { min: 0.2, max: 0.6 },
              delay: 0.15,
              ease: "power1.inOut",
            },
            invalidateOnRefresh: true,
            onEnter: () => {
              settled = 0;
            },
            onEnterBack: () => {
              settled = 1;
            },
            onUpdate: (self) => {
              bar.style.transform = `scaleX(${self.progress})`;
            },
          },
        });
        return () => {
          section.dataset.pinned = "false";
        };
      },
    );
    return () => mm.revert();
  }, []);

  return (
    <div
      ref={sectionRef}
      data-pinned="false"
      className={cn("group/hs flex flex-col overflow-hidden", className)}
    >
      {header}
      <div
        ref={trackRef}
        className="grid grid-cols-1 gap-6 px-4 sm:px-6 md:grid-cols-2 group-data-[pinned=true]/hs:flex group-data-[pinned=true]/hs:w-max group-data-[pinned=true]/hs:gap-8 group-data-[pinned=true]/hs:pr-[20vw] lg:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]"
      >
        {children}
      </div>
      <div className="mx-auto mt-6 hidden h-px w-full max-w-7xl bg-[var(--ink-150)] px-6 group-data-[pinned=true]/hs:block">
        <div ref={barRef} className="h-px origin-left scale-x-0 bg-[var(--ink-950)]" />
      </div>
    </div>
  );
}
