"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Globe } from "./globe";
import { Icon } from "./icon";

const motionChange = "ik-page-motion-change";
const motionToggle = "ik-page-motion-toggle";
function subscribeMotion(listener: () => void) {
  window.addEventListener(motionChange, listener);
  return () => window.removeEventListener(motionChange, listener);
}
function motionSnapshot() {
  return `${document.documentElement.dataset.motion}:${document.documentElement.dataset.reducedMotion}`;
}

export function IntroductionMotionControl() {
  const state = useSyncExternalStore(subscribeMotion, motionSnapshot, () => "running:false");
  const reduced = state.endsWith(":true");
  const paused = state.startsWith("paused:");
  return <button className="intro-motion-toggle" disabled={reduced}
    aria-label={reduced ? "Introduction reduced motion enabled" : paused ? "Resume introduction motion" : "Pause introduction motion"}
    aria-pressed={paused}
    onClick={() => window.dispatchEvent(new Event(motionToggle))}>
    <Icon name={paused ? "play" : "pause"} /><span>{reduced ? "Reduced motion" : paused ? "Resume motion" : "Pause motion"}</span>
  </button>;
}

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
    document.documentElement.dataset.reducedMotion = String(reduced);
    window.dispatchEvent(new Event(motionChange));
    return () => {
      delete document.documentElement.dataset.motion;
      delete document.documentElement.dataset.reducedMotion;
    };
  }, [paused, reduced]);
  useEffect(() => {
    const toggle = () => { if (!reduced) setPaused((value) => !value); };
    window.addEventListener(motionToggle, toggle);
    return () => window.removeEventListener(motionToggle, toggle);
  }, [reduced]);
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
        root.style.setProperty("--globe-passage", `${Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)))}`);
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
      root.style.removeProperty("--globe-passage");
      root.style.removeProperty("--scroll-progress");
    };
  }, []);
  return <div className="scroll-progress" aria-hidden="true" />;
}
