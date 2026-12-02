"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { SectorId } from "@/lib/sectors";
import { assetUrl } from "@/lib/site";
import { Icon } from "./icon";
import { PortalSectorMenu } from "./portal-sector-menu";

export function Globe({ paused, progress, travelling, onUnavailable, children }: {
  paused: boolean;
  progress: React.RefObject<number>;
  travelling: boolean;
  onUnavailable: () => void;
  children?: React.ReactNode;
}) {
  const mount = useRef<HTMLButtonElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLElement>(null);
  const dragged = useRef(false);
  const animationPaused = useRef(paused);
  const interacting = useRef(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const revealed = !travelling && (expanded || hovered || focused);
  useEffect(() => { animationPaused.current = paused; }, [paused]);
  useEffect(() => { interacting.current = revealed; }, [revealed]);
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !container.current?.contains(event.target)) {
        setExpanded(false); setHovered(false); setFocused(false);
      }
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    let disposed = false;
    let resourcesReleased = false;
    let cleanup: (() => void) | undefined;
    const textures: import("three").Texture[] = [];
    let disposeOffice: (() => void) | undefined;
    let disposePerson: (() => void) | undefined;
    const controller = new AbortController();

    async function init() {
      const [THREE, response, { createEngravedGlobe, globeLocation, INDIA, smoothRange }, { createTelecomOffice }, { loadWalkingPerson }] = await Promise.all([
        import("three"),
        fetch(assetUrl("/land-points.json"), { signal: controller.signal }),
        import("@/lib/globe-journey"),
        import("@/lib/telecom-office"),
        import("@/lib/walking-person")
      ]);
      if (!response.ok) throw new Error("The globe map could not be loaded.");
      const coordinates: unknown = await response.json();
      if (!Array.isArray(coordinates) || coordinates.length % 3 !== 0 || !coordinates.every((value) => typeof value === "number" && Number.isFinite(value))) {
        throw new Error("The globe map has invalid coordinates.");
      }
      if (disposed || !host) return;
      const [engraving, surface] = await Promise.all([
        new THREE.ImageLoader().loadAsync(assetUrl("/brand-engraving.png")),
        new THREE.ImageLoader().loadAsync(assetUrl("/globe-surface.png"))
      ]);
      if (disposed) return;
      const person = await loadWalkingPerson(controller.signal);
      disposePerson = person.dispose;
      if (disposed) { disposePerson(); return; }
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.setAttribute("aria-hidden", "true");
      host.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
      camera.position.z = 4.1;
      const world = new THREE.Group();
      world.rotation.set(0.42, -1.50, -0.08);
      scene.add(world);
      const office = createTelecomOffice(person);
      scene.add(office.group);
      disposeOffice = office.dispose;
      const geometries: InstanceType<typeof THREE.BufferGeometry>[] = [];
      const materials: InstanceType<typeof THREE.Material>[] = [];
      const lineMaterials: { material: InstanceType<typeof THREE.LineBasicMaterial>; opacity: number }[] = [];
      const art = createEngravedGlobe(engraving, surface, coordinates);
      textures.push(art.map, art.bumpMap);
      const sphereGeometry = new THREE.SphereGeometry(1, 64, 64);
      const sphereMaterial = new THREE.MeshPhongMaterial({
        map: art.map, bumpMap: art.bumpMap, bumpScale: 0.055,
        shininess: 20, specular: 0x2546b4, transparent: true
      });
      geometries.push(sphereGeometry);
      materials.push(sphereMaterial);
      const globeSurface = new THREE.Mesh(sphereGeometry, sphereMaterial);
      world.add(globeSurface);

      scene.add(new THREE.HemisphereLight(0xffffff, 0x9daec6, 1.8));
      const light = new THREE.DirectionalLight(0xfff8ef, 1.9);
      light.position.set(-3, 4, 5);
      scene.add(light);
      const edgeLight = new THREE.DirectionalLight(0xb6d0ff, 0.8);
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
      for (let latitude = -60; latitude <= 60; latitude += 30) {
        const phi = latitude * Math.PI / 180;
        line(Array.from({ length: 161 }, (_, i) => {
          const angle = i / 160 * Math.PI * 2;
          return new THREE.Vector3(Math.cos(phi) * Math.sin(angle), Math.sin(phi), Math.cos(phi) * Math.cos(angle)).multiplyScalar(1.003);
        }), 0xeffaff, 0.62);
      }
      for (let longitude = 0; longitude < 180; longitude += 30) {
        const theta = longitude * Math.PI / 180;
        line(Array.from({ length: 161 }, (_, i) => {
          const angle = i / 160 * Math.PI * 2;
          return new THREE.Vector3(Math.cos(angle) * Math.sin(theta), Math.sin(angle), Math.cos(angle) * Math.cos(theta)).multiplyScalar(1.003);
        }), 0xeffaff, 0.58);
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
      let viewportWidth = 1080;
      let viewportHeight = 800;
      let officeTime = 0;
      const officeCamera = new THREE.Vector3();
      const portalCamera = new THREE.Vector3();
      const lookTarget = new THREE.Vector3();
      const projected = new THREE.Vector3();
      const portalCenter = new THREE.Vector3();
      const portalRight = new THREE.Vector3();
      const menuBounds = { x: 0, y: 0, radius: 0 };
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      const pickable = [globeSurface, ...office.pickable];
      let highlighted: SectorId | null = null;
      let travel = 0;
      let dirty = true;
      const resize = new ResizeObserver(() => {
        const { width, height } = host.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height);
        viewportWidth = width;
        viewportHeight = height;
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
      let startX = 0;
      let startY = 0;
      let rotatingGlobe = false;
      let hover = false;
      let frame = 0;
      let lastTime = 0;
      let driftTime = 0;
      let userRotation = 0;
      const pick = (event: PointerEvent) => {
        if (progress.current > 0.12) return null;
        const bounds = host.getBoundingClientRect();
        pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1, 1 - (event.clientY - bounds.top) / bounds.height * 2);
        raycaster.setFromCamera(pointer, camera);
        const hit = raycaster.intersectObjects(pickable, false)[0];
        return !hit ? null : hit.object === globeSurface ? { kind: "portal" as const } : office.target(hit.object);
      };
      const updatePointer = (event: PointerEvent) => {
        const target = pick(event);
        const sector = target?.kind === "sector" ? target.id : null;
        if (sector !== highlighted) {
          highlighted = sector;
          office.highlight(sector);
          dirty = true;
        }
        const bounds = host.getBoundingClientRect();
        const inRing = interacting.current && Math.hypot(event.clientX - bounds.left - menuBounds.x, event.clientY - bounds.top - menuBounds.y) < menuBounds.radius + 18;
        if (event.pointerType === "mouse") setHovered(target?.kind === "portal" || inRing);
        host.style.cursor = target ? "pointer" : "grab";
        return target;
      };
      const pointerDown = (event: PointerEvent) => {
        if (event.button !== 0 || progress.current > 0.12) return;
        if (event.pointerType === "mouse") event.preventDefault();
        dragging = true;
        dragged.current = false;
        lastX = event.clientX;
        startX = event.clientX;
        startY = event.clientY;
        rotatingGlobe = pick(event)?.kind === "portal";
        host.setPointerCapture(event.pointerId);
      };
      const pointerMove = (event: PointerEvent) => {
        if (!dragging) { updatePointer(event); return; }
        const change = (event.clientX - lastX) * 0.006;
        if (Math.hypot(event.clientX - startX, event.clientY - startY) > 6) dragged.current = true;
        if (rotatingGlobe) {
          world.rotation.y += change;
          userRotation += change;
          dirty = true;
        }
        lastX = event.clientX;
      };
      const pointerUp = (event: PointerEvent) => {
        const wasDragging = dragging;
        dragging = false;
        if (!wasDragging || dragged.current || progress.current > 0.12) return;
        const target = updatePointer(event);
        if (target?.kind === "sector") window.location.assign(assetUrl(`/sectors/${target.id}/`));
        else if (target?.kind === "portal") setExpanded(true);
        else { setExpanded(false); setHovered(false); setFocused(false); }
      };
      const pointerCancel = () => { dragging = false; };
      const enter = () => { hover = true; };
      const leave = () => {
        hover = false; dragging = false;
        if (highlighted) { highlighted = null; office.highlight(null); dirty = true; }
      };
      const contextLost = (event: Event) => {
        event.preventDefault();
        cleanup?.();
        setReady(false);
        setFailed(true);
        onUnavailable();
      };
      host.addEventListener("pointerdown", pointerDown);
      host.addEventListener("pointermove", pointerMove);
      host.addEventListener("pointerup", pointerUp);
      host.addEventListener("pointercancel", pointerCancel);
      host.addEventListener("pointerenter", enter);
      host.addEventListener("pointerleave", leave);
      renderer.domElement.addEventListener("webglcontextlost", contextLost);
      const animate = (time: number) => {
        frame = requestAnimationFrame(animate);
        if (document.hidden || !visible) { lastTime = time; return; }
        if (time - lastTime < 1000 / 30) return;
        const delta = Math.min((time - lastTime) / 1000, 0.06);
        lastTime = time;
        const previousTravel = travel;
        const target = animationPaused.current ? 0 : progress.current;
        travel = animationPaused.current ? 0 : travel + (target - travel) * (1 - Math.exp(-delta * 10));
        if (Math.abs(target - travel) < 0.0001) travel = target;
        if (travel !== previousTravel) dirty = true;
        const desiredScale = interacting.current && travel < 0.12 ? 1.055 : 1;
        if (Math.abs(world.scale.x - desiredScale) > 0.0001) {
          world.scale.setScalar(animationPaused.current ? desiredScale : THREE.MathUtils.lerp(world.scale.x, desiredScale, 1 - Math.exp(-delta * 12)));
          dirty = true;
        }
        if (travel === 0 && !dragging && !hover && !interacting.current && !animationPaused.current) {
          driftTime += delta;
          world.rotation.y = -1.50 + userRotation + Math.sin(driftTime * 0.09) * 0.18;
          dirty = true;
        }
        if (travel === 0) idleRotation.copy(world.quaternion);
        if (!animationPaused.current && travel < 0.64 && !highlighted && (!interacting.current || travel > 0)) {
          officeTime += delta;
          dirty = true;
        }
        if (!dirty) return;
        const approach = smoothRange(0, 0.58, travel);
        const focus = smoothRange(0.48, 0.76, travel);
        const burst = smoothRange(0.70, 1, travel);
        world.quaternion.slerpQuaternions(idleRotation, indiaRotation, focus);
        const aspectFit = Math.max(0.7, Math.min(1, camera.aspect));
        officeCamera.set(0.9 * aspectFit, -1.45, 8.5 / aspectFit);
        portalCamera.set(0, 0, baseCameraZ);
        camera.position.lerpVectors(officeCamera, portalCamera, approach);
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, 1 + 1.6 / aspectFit, focus);
        camera.position.y *= 1 - focus;
        camera.position.x *= 1 - focus;
        camera.fov = 45 - approach * 9;
        lookTarget.set(0, 0.1 * (1 - approach), 0);
        camera.lookAt(lookTarget);
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
        office.update(travel, officeTime, camera);
        portalCenter.set(0, 0, 0).project(camera);
        portalRight.set(2.46, 0, 0).applyQuaternion(camera.quaternion).project(camera);
        menuBounds.x = (portalCenter.x * 0.5 + 0.5) * viewportWidth;
        menuBounds.y = (-portalCenter.y * 0.5 + 0.5) * viewportHeight;
        projected.set((portalRight.x - portalCenter.x) * viewportWidth * 0.5, (portalRight.y - portalCenter.y) * viewportHeight * 0.5, 0);
        menuBounds.radius = Math.min(Math.max(190, projected.length()), viewportWidth * 0.46, viewportHeight * 0.43);
        if (menu.current) {
          menu.current.style.left = `${menuBounds.x}px`;
          menu.current.style.top = `${menuBounds.y}px`;
          menu.current.style.width = `${menuBounds.radius * 2}px`;
          menu.current.style.height = `${menuBounds.radius * 2}px`;
        }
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
        if (resourcesReleased) return;
        resourcesReleased = true;
        cancelAnimationFrame(frame);
        resize.disconnect();
        visibility.disconnect();
        host.removeEventListener("pointerdown", pointerDown);
        host.removeEventListener("pointermove", pointerMove);
        host.removeEventListener("pointerup", pointerUp);
        host.removeEventListener("pointercancel", pointerCancel);
        host.removeEventListener("pointerenter", enter);
        host.removeEventListener("pointerleave", leave);
        renderer.domElement.removeEventListener("webglcontextlost", contextLost);
        geometries.forEach((geometry) => geometry.dispose());
        materials.forEach((material) => material.dispose());
        textures.forEach((texture) => texture.dispose());
        disposeOffice?.();
        disposeOffice = undefined;
        disposePerson?.();
        disposePerson = undefined;
        menu.current?.removeAttribute("style");
        host.style.cursor = "";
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
      disposeOffice?.();
      disposeOffice = undefined;
      disposePerson?.();
      disposePerson = undefined;
      setFailed(true);
      onUnavailable();
    });
    return () => { disposed = true; controller.abort(); cleanup?.(); };
  }, [progress, onUnavailable]);

  return <div ref={container} className={`globe-experience ${ready ? "is-office" : ""} ${failed ? "is-unavailable" : ""} ${revealed ? "is-revealed" : ""} ${travelling ? "is-travelling" : ""}`}
    onPointerLeave={() => setHovered(false)}
    onFocus={(event) => {
      if (menu.current?.contains(event.target) || event.target.matches(".globe-canvas")) setFocused(true);
    }}
    onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) { setFocused(false); setExpanded(false); }
    }}
    onKeyDown={(event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setExpanded(false); setHovered(false); setFocused(false);
        if (document.activeElement instanceof HTMLElement || document.activeElement instanceof SVGElement) document.activeElement.blur();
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
        onPointerEnter={(event) => { if (!ready && event.pointerType === "mouse") setHovered(true); }}
        onClick={(event) => { if (event.detail === 0 || !ready) setExpanded(true); }} />
    </div>
    <span id="globe-instructions" className="visually-hidden">Explore the light office from low rear tracking angles with a textured, animated human figure. Click an in-scene display to open its sector. Hover, tap or keyboard-focus the globe to reveal four circular sector choices. Scroll through the globe portal to the company homepage. Press Escape to close the ring.</span>
    <div className="india-caption" aria-hidden="true"><span />INDIA<small>22° N / 78° E</small></div>
    <PortalSectorMenu menuRef={menu} open={revealed} />
    {failed && <p className="globe-render-notice" role="status">Static globe preview. All sectors remain available.</p>}
    <a className="office-enter" href="#about"><span />Scroll into the IK world<Icon name="arrow" /></a>
    {children}
  </div>;
}
