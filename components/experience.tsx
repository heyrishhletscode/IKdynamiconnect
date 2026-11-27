"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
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
  const visual = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [travelling, setTravelling] = useState(false);
  const onUnavailable = useCallback(() => setUnavailable(true), []);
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
  useEffect(() => {
    const section = visual.current?.closest<HTMLElement>(".globe-gateway");
    const stage = visual.current;
    if (!section || !stage) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        section.dataset.sceneStatic = String(reduced || unavailable);
        const header = document.querySelector(".site-header")?.getBoundingClientRect().height ?? 88;
        const bounds = section.getBoundingClientRect();
        const distance = Math.max(1, bounds.height - (innerHeight - header));
        const value = reduced || unavailable || paused ? 0 : Math.max(0, Math.min(1, (header - bounds.top) / distance));
        progress.current = value;
        setTravelling(value > 0.12);
        section.dataset.journeyPhase = value < 0.025 ? "orbit" : value < 0.48 ? "office" : value < 0.76 ? "india" : value < 0.95 ? "burst" : "introduction";
        stage.style.setProperty("--journey-progress", String(value));
        stage.style.setProperty("--journey-halo", String(1 - Math.min(1, value / 0.4)));
        const caption = Math.min(Math.max(0, Math.min(1, (value - 0.5) / 0.1)), Math.max(0, Math.min(1, (0.8 - value) / 0.08)));
        stage.style.setProperty("--india-caption", String(caption));
        const lighten = Math.max(0, Math.min(1, (value - 0.45) / 0.3));
        section.style.backgroundColor = `rgb(${Math.round(7 + lighten * 243)},${Math.round(20 + lighten * 231)},${Math.round(43 + lighten * 205)})`;
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [paused, reduced, unavailable]);
  return <div ref={visual} className="hero-visual">
    <Globe paused={paused || reduced} progress={progress} travelling={travelling} onUnavailable={onUnavailable}>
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
