"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { sectors } from "@/lib/sectors";
import { assetUrl } from "@/lib/site";
import { Icon } from "./icon";

export function Globe({ paused, progress, travelling, onUnavailable, children }: {
  paused: boolean;
  progress: React.RefObject<number>;
  travelling: boolean;
  onUnavailable: () => void;
  children?: React.ReactNode;
}) {
  const mount = useRef<HTMLButtonElement>(null);
  const dragged = useRef(false);
  const animationPaused = useRef(paused);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const revealed = !travelling && (expanded || hovered || focused);
  useEffect(() => { animationPaused.current = paused; }, [paused]);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const textures: import("three").Texture[] = [];
    const controller = new AbortController();

    async function init() {
      const [THREE, response, { createEngravedGlobe, globeLocation, INDIA, smoothRange }] = await Promise.all([
        import("three"),
        fetch(assetUrl("/land-points.json"), { signal: controller.signal }),
        import("@/lib/globe-journey")
      ]);
      if (!response.ok) throw new Error("The globe map could not be loaded.");
      const coordinates: unknown = await response.json();
      if (!Array.isArray(coordinates) || coordinates.length % 3 !== 0 || !coordinates.every((value) => typeof value === "number" && Number.isFinite(value))) {
        throw new Error("The globe map has invalid coordinates.");
      }
      if (disposed || !host) return;
      const engraving = await new THREE.ImageLoader().loadAsync(assetUrl("/brand-engraving.png"));
      if (disposed) return;
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.setAttribute("aria-hidden", "true");
      host.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
      camera.position.z = 4.1;
      const world = new THREE.Group();
      world.rotation.set(0.13, -0.95, -0.12);
      scene.add(world);
      const geometries: InstanceType<typeof THREE.BufferGeometry>[] = [];
      const materials: InstanceType<typeof THREE.Material>[] = [];
      const lineMaterials: { material: InstanceType<typeof THREE.LineBasicMaterial>; opacity: number }[] = [];
      const art = createEngravedGlobe(engraving, coordinates);
      textures.push(art.map, art.bumpMap);
      const sphereGeometry = new THREE.SphereGeometry(1, 64, 64);
      const sphereMaterial = new THREE.MeshPhongMaterial({
        map: art.map, bumpMap: art.bumpMap, bumpScale: 0.055,
        shininess: 20, specular: 0x2546b4, transparent: true
      });
      geometries.push(sphereGeometry);
      materials.push(sphereMaterial);
      world.add(new THREE.Mesh(sphereGeometry, sphereMaterial));

      scene.add(new THREE.AmbientLight(0x9aaeff, 1.5));
      const light = new THREE.DirectionalLight(0xffffff, 2);
      light.position.set(-3, 4, 5);
      scene.add(light);
      const edgeLight = new THREE.DirectionalLight(0x6393ff, 2);
      edgeLight.position.set(3, -2, -1);
      scene.add(edgeLight);

      geometries.push(art.geometry);
      materials.push(art.material);
      const particles = new THREE.Points(art.geometry, art.material);
      particles.frustumCulled = false;
      particles.renderOrder = 2;
      world.add(particles);

      function line(points: InstanceType<typeof THREE.Vector3>[], color: number, opacity: number, parent = world) {
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
        geometries.push(geometry);
        materials.push(material);
        lineMaterials.push({ material, opacity });
        parent.add(new THREE.Line(geometry, material));
      }
      for (let latitude = -60; latitude <= 60; latitude += 20) {
        const phi = latitude * Math.PI / 180;
        line(Array.from({ length: 161 }, (_, i) => {
          const angle = i / 160 * Math.PI * 2;
          return new THREE.Vector3(Math.cos(phi) * Math.sin(angle), Math.sin(phi), Math.cos(phi) * Math.cos(angle)).multiplyScalar(1.003);
        }), 0x9ebeff, 0.19);
      }
      for (let longitude = 0; longitude < 180; longitude += 20) {
        const theta = longitude * Math.PI / 180;
        line(Array.from({ length: 161 }, (_, i) => {
          const angle = i / 160 * Math.PI * 2;
          return new THREE.Vector3(Math.cos(angle) * Math.sin(theta), Math.sin(angle), Math.cos(angle) * Math.cos(theta)).multiplyScalar(1.003);
        }), 0x9ebeff, 0.16);
      }

      const hub = globeLocation(INDIA.latitude, INDIA.longitude);
      const destinations = [[51, 0], [1, 104], [36, 139], [-26, 28], [40, -74], [25, 55]];
      const nodeGeometry = new THREE.SphereGeometry(0.019, 12, 12);
      const nodeMaterial = new THREE.MeshBasicMaterial({ color: 0xf4ed59, transparent: true });
      geometries.push(nodeGeometry);
      materials.push(nodeMaterial);
      for (const [lat, lon] of destinations) {
        const destination = globeLocation(lat, lon);
        const points = Array.from({ length: 81 }, (_, i) => {
          const t = i / 80;
          return hub.clone().lerp(destination, t).normalize().multiplyScalar(1.015 + Math.sin(t * Math.PI) * 0.19);
        });
        line(points, 0xf7ed68, 0.95);
        const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
        node.position.copy(destination.multiplyScalar(1.02));
        world.add(node);
      }
      const hubNode = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 16), nodeMaterial);
      geometries.push(hubNode.geometry);
      hubNode.position.copy(hub.clone().multiplyScalar(1.025));
      world.add(hubNode);
      const pulseGeometry = new THREE.TorusGeometry(0.045, 0.0018, 8, 100);
      const pulseMaterial = new THREE.MeshBasicMaterial({ color: 0xf7e17d, transparent: true, opacity: 0, depthWrite: false });
      const pulse = new THREE.Mesh(pulseGeometry, pulseMaterial);
      pulse.position.copy(hub.clone().multiplyScalar(1.055));
      pulse.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), hub);
      pulse.renderOrder = 3;
      world.add(pulse);
      geometries.push(pulseGeometry);
      materials.push(pulseMaterial);
      const idleRotation = world.quaternion.clone();
      const indiaRotation = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(INDIA.latitude * Math.PI / 180, -INDIA.longitude * Math.PI / 180, 0)
      );
      let baseCameraZ = 4.1;
      let travel = 0;
      let dirty = true;
      const resize = new ResizeObserver(() => {
        const { width, height } = host.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height);
        camera.aspect = width / height;
        baseCameraZ = 4.1 / Math.min(1, camera.aspect);
        art.material.uniforms.uViewport.value = height;
        art.material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
        camera.updateProjectionMatrix();
        dirty = true;
      });
      resize.observe(host);
      let visible = true;
      const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
      visibility.observe(host);
      let dragging = false;
      let lastX = 0;
      let hover = false;
      let frame = 0;
      let lastTime = 0;
      let driftTime = 0;
      let userRotation = 0;
      const pointerDown = (event: PointerEvent) => {
        if (event.button !== 0 || progress.current > 0.03) return;
        dragging = true;
        dragged.current = false;
        lastX = event.clientX;
        host.setPointerCapture(event.pointerId);
      };
      const pointerMove = (event: PointerEvent) => {
        if (!dragging) return;
        const change = (event.clientX - lastX) * 0.006;
        if (Math.abs(event.clientX - lastX) > 2) dragged.current = true;
        world.rotation.y += change;
        userRotation += change;
        dirty = true;
        lastX = event.clientX;
      };
      const pointerUp = () => { dragging = false; };
      const enter = () => { hover = true; };
      const leave = () => { hover = false; dragging = false; };
      const contextLost = (event: Event) => {
        event.preventDefault();
        setReady(false);
        setFailed(true);
        onUnavailable();
        cancelAnimationFrame(frame);
      };
      host.addEventListener("pointerdown", pointerDown);
      host.addEventListener("pointermove", pointerMove);
      host.addEventListener("pointerup", pointerUp);
      host.addEventListener("pointercancel", pointerUp);
      host.addEventListener("pointerenter", enter);
      host.addEventListener("pointerleave", leave);
      renderer.domElement.addEventListener("webglcontextlost", contextLost);
      const animate = (time: number) => {
        frame = requestAnimationFrame(animate);
        const delta = Math.min((time - lastTime) / 1000, 0.04);
        lastTime = time;
        if (document.hidden || !visible) return;
        const previousTravel = travel;
        const target = animationPaused.current ? 0 : progress.current;
        travel = animationPaused.current ? 0 : travel + (target - travel) * (1 - Math.exp(-delta * 10));
        if (Math.abs(target - travel) < 0.0001) travel = target;
        if (travel !== previousTravel) dirty = true;
        if (travel === 0 && !dragging && !hover && !animationPaused.current) {
          driftTime += delta;
          world.rotation.y = -0.95 + userRotation + Math.sin(driftTime * 0.09) * 0.3;
          dirty = true;
        }
        if (travel === 0) idleRotation.copy(world.quaternion);
        const focus = smoothRange(0.015, 0.5, travel);
        const burst = smoothRange(0.36, 0.98, travel);
        world.quaternion.slerpQuaternions(idleRotation, indiaRotation, focus);
        camera.position.z = THREE.MathUtils.lerp(baseCameraZ, 1 + 1.6 / Math.min(1, camera.aspect), focus);
        sphereMaterial.opacity = 1 - smoothRange(0.06, 0.64, burst);
        sphereMaterial.depthWrite = sphereMaterial.opacity > 0.98;
        art.material.uniforms.uBurst.value = burst;
        art.material.uniforms.uOpacity.value = 1 - smoothRange(0.65, 1, burst);
        const networkOpacity = 1 - smoothRange(0.04, 0.4, burst);
        lineMaterials.forEach(({ material, opacity }) => { material.opacity = opacity * networkOpacity; });
        nodeMaterial.opacity = networkOpacity;
        hubNode.scale.setScalar(1);
        pulse.scale.setScalar(1 + burst * 42);
        pulseMaterial.opacity = Math.sin(Math.PI * burst) * (1 - smoothRange(0.65, 1, burst)) * 0.8;
        if (dirty) {
          renderer.render(scene, camera);
          dirty = false;
        }
      };
      frame = requestAnimationFrame(animate);
      cleanup = () => {
        cancelAnimationFrame(frame);
        resize.disconnect();
        visibility.disconnect();
        host.removeEventListener("pointerdown", pointerDown);
        host.removeEventListener("pointermove", pointerMove);
        host.removeEventListener("pointerup", pointerUp);
        host.removeEventListener("pointercancel", pointerUp);
        host.removeEventListener("pointerenter", enter);
        host.removeEventListener("pointerleave", leave);
        renderer.domElement.removeEventListener("webglcontextlost", contextLost);
        geometries.forEach((geometry) => geometry.dispose());
        materials.forEach((material) => material.dispose());
        textures.forEach((texture) => texture.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
      setReady(true);
    }
    init().catch((error: unknown) => {
      if (disposed) return;
      console.error("Globe unavailable:", error);
      cleanup?.();
      if (!cleanup) textures.forEach((texture) => texture.dispose());
      setFailed(true);
      onUnavailable();
    });
    return () => { disposed = true; controller.abort(); cleanup?.(); };
  }, [progress, onUnavailable]);

  return <div className={`globe-experience ${revealed ? "is-revealed" : ""} ${travelling ? "is-travelling" : ""}`}
    onPointerLeave={() => setHovered(false)}
    onFocus={() => setFocused(true)}
    onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) { setFocused(false); setExpanded(false); }
    }}
    onKeyDown={(event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setExpanded(false); setHovered(false); setFocused(false);
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      }
    }}>
    <div className="globe-core">
      <div className="globe-halo" />
      <div className="orbital orbital-one" /><div className="orbital orbital-two" />
      <span className="orbit-dot orbit-dot-one" /><span className="orbit-dot orbit-dot-two" />
      <div className={`globe-fallback ${ready ? "is-hidden" : ""}`} aria-hidden="true"><div /><div /><div /><Image className="fallback-seal fallback-engraving" src={assetUrl("/brand-engraving.png")} width={220} height={220} unoptimized alt="" /></div>
      <button ref={mount} className={`globe-canvas ${ready ? "is-ready" : ""}`} type="button" disabled={travelling}
        aria-label={failed ? "Static globe: explore our sectors" : "Explore our sectors"}
        aria-expanded={revealed} aria-controls="globe-sector-links" aria-describedby="globe-instructions"
        onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
        onClick={(event) => { if (event.detail === 0 || !dragged.current) setExpanded(!expanded); }} />
    </div>
    <span id="globe-instructions" className="visually-hidden">Hover, tap or focus the globe to reveal four sectors. Drag horizontally to rotate. Scroll to travel into India and reveal the company introduction. Press Escape to close the choices.</span>
    <div className="india-caption" aria-hidden="true"><span />INDIA<small>22° N / 78° E</small></div>
    <div id="globe-sector-links" className="globe-links" aria-label="Explore our four sectors" aria-hidden={!revealed}>
      {sectors.map((sector) => <Link href={`/sectors/${sector.id}`} tabIndex={revealed ? 0 : -1} className={`globe-label globe-label-${sector.id} theme-${sector.id}`} key={sector.id}>
        <span className="sector-orbit-icon"><Icon name={sector.id} /></span>
        <span className="globe-label-copy"><strong>{sector.name}</strong><small>{sector.tags.slice(0, 2).join(" / ")}</small></span>
        <span className="sector-orbit-number" aria-hidden="true">{sector.number}</span><Icon name="arrow" />
      </Link>)}
    </div>
    {failed && <p className="globe-render-notice" role="status">Static globe preview. All sectors remain available.</p>}
    {children}
  </div>;
}
