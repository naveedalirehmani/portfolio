"use client";

import { useEffect, useState } from "react";

const clamp = (n: number) => Math.min(1, Math.max(0, n));

interface Tracked {
  el: HTMLElement;
  pin: boolean;
  cur: number;
  steps: number;
  kids: HTMLElement[];
  last: number;
}

/**
 * The page's scroll engine. It writes one number, `--p`, onto every element
 * marked `data-fx`, and CSS does the rest.
 *
 *   data-fx          --p runs 0 to 1 as the element crosses the viewport
 *   data-fx="pin"    --p runs 0 to 1 over a tall track with a sticky child
 *   data-steps="7"   also marks descendants `[data-i]` as `.on` / `.now`
 *   data-reveal      gets `.in` the first time it is on screen
 *   data-count       counts up to its number the first time it is on screen
 *
 * `--p` eases toward the scroll position rather than snapping to it, which is
 * what makes the motion feel weighted without taking over the scroll itself.
 */
export function ScrollFX() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items: Tracked[] = [...document.querySelectorAll<HTMLElement>("[data-fx]")].map((el) => ({
      el,
      pin: el.dataset.fx === "pin",
      cur: -1,
      steps: Number(el.dataset.steps ?? 0),
      kids: [...el.querySelectorAll<HTMLElement>("[data-i]")],
      last: -2,
    }));

    const target = (it: Tracked) => {
      const rect = it.el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (it.pin) {
        const distance = rect.height - vh;
        return distance <= 0 ? 0 : clamp(-rect.top / distance);
      }
      return clamp((vh - rect.top) / (vh + rect.height));
    };

    let frame = 0;
    const tick = () => {
      frame = 0;
      let moving = false;
      for (const it of items) {
        const to = target(it);
        const gap = to - it.cur;
        if (it.cur < 0 || reduce || Math.abs(gap) < 0.0004) it.cur = to;
        else {
          it.cur += gap * 0.13;
          moving = true;
        }
        it.el.style.setProperty("--p", it.cur.toFixed(4));
        if (it.steps) {
          const step = Math.min(it.steps - 1, Math.floor(it.cur * it.steps));
          if (step !== it.last) {
            it.last = step;
            for (const kid of it.kids) {
              const i = Number(kid.dataset.i);
              kid.classList.toggle("on", i <= step);
              kid.classList.toggle("now", i === step);
            }
          }
        }
      }
      if (moving) frame = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const count = (el: HTMLElement) => {
      const end = Number(el.dataset.count);
      if (reduce) {
        el.textContent = String(end);
        return;
      }
      const start = performance.now();
      const run = (now: number) => {
        const t = clamp((now - start) / 1600);
        el.textContent = String(Math.round(end * (1 - Math.pow(1 - t, 4))));
        if (t < 1) requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
    };

    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.classList.add("in");
          if (el.dataset.count) count(el);
          seen.unobserve(el);
        }
      },
      { threshold: 0.18 },
    );
    document.querySelectorAll("[data-reveal], [data-count]").forEach((el) => seen.observe(el));

    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, []);

  return null;
}

/** The time in Gilgit, right now. Empty until the page is live, so server and browser agree. */
export function GilgitTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit" });
    const update = () => setTime(format.format(new Date()));
    update();
    const id = window.setInterval(update, 20_000);
    return () => window.clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{time || "--:--"}</span>;
}
