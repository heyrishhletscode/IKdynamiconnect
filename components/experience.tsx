"use client";

import { useEffect, useState } from "react";
import { Globe } from "./globe";
import { Icon } from "./icon";

export function HeroExperience() {
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.motion = paused || reduced ? "paused" : "running";
    return () => { delete document.documentElement.dataset.motion; };
  }, [paused, reduced]);
  return <div className="hero-visual">
    <Globe paused={paused || reduced}>
      <button className="motion-control" disabled={reduced} onClick={() => setPaused(!paused)} aria-label={reduced ? "Reduced motion enabled" : paused ? "Resume page motion" : "Pause page motion"}><Icon name={paused || reduced ? "play" : "pause"} /><span>{reduced ? "Reduced motion" : paused ? "Resume motion" : "Pause motion"}</span></button>
    </Globe>
  </div>;
}

export function ScrollProgress() {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const maximum = root.scrollHeight - window.innerHeight;
        root.style.setProperty("--scroll-progress", `${maximum > 0 ? window.scrollY / maximum : 0}`);
        root.style.setProperty("--hero-shift", `${Math.min(window.scrollY * 0.12, 70)}px`);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      root.style.removeProperty("--hero-shift");
      root.style.removeProperty("--scroll-progress");
    };
  }, []);
  return <div className="scroll-progress" aria-hidden="true" />;
}
