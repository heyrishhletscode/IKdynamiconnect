"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { sectors } from "@/lib/sectors";
import { assetUrl } from "@/lib/site";
import { Icon } from "./icon";

export function Globe({ paused, children }: { paused: boolean; children?: React.ReactNode }) {
  const mount = useRef<HTMLButtonElement>(null);
  const dragged = useRef(false);
  const animationPaused = useRef(paused);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const revealed = expanded || hovered || focused;
  useEffect(() => { animationPaused.current = paused; }, [paused]);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const controller = new AbortController();

    async function init() {
      const [THREE, response] = await Promise.all([
        import("three"),
        fetch(assetUrl("/land-points.json"), { signal: controller.signal })
      ]);
      if (!response.ok) throw new Error("The globe map could not be loaded.");
      const coordinates: unknown = await response.json();
      if (!Array.isArray(coordinates) || coordinates.length % 3 !== 0 || !coordinates.every((value) => typeof value === "number" && Number.isFinite(value))) {
        throw new Error("The globe map has invalid coordinates.");
      }
      if (disposed || !host) return;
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
      const sphereGeometry = new THREE.SphereGeometry(1, 64, 64);
      const sphereMaterial = new THREE.MeshPhongMaterial({
        color: 0x142d9f, shininess: 18, specular: 0x2546b4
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

      const pointGeometry = new THREE.BufferGeometry();
      pointGeometry.setAttribute("position", new THREE.Float32BufferAttribute(coordinates.map((point) => point * 1.007), 3));
      const pointMaterial = new THREE.PointsMaterial({ color: 0xc4d8ff, size: 0.022, sizeAttenuation: true });
      geometries.push(pointGeometry);
      materials.push(pointMaterial);
      world.add(new THREE.Points(pointGeometry, pointMaterial));

      function line(points: InstanceType<typeof THREE.Vector3>[], color: number, opacity: number, parent = world) {
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
        geometries.push(geometry);
        materials.push(material);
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

      const location = (lat: number, lon: number) => new THREE.Vector3(
        Math.cos(lat * Math.PI / 180) * Math.sin(lon * Math.PI / 180),
        Math.sin(lat * Math.PI / 180),
        Math.cos(lat * Math.PI / 180) * Math.cos(lon * Math.PI / 180)
      );
      const hub = location(22, 78);
      const destinations = [[51, 0], [1, 104], [36, 139], [-26, 28], [40, -74], [25, 55]];
      const nodeGeometry = new THREE.SphereGeometry(0.019, 12, 12);
      const nodeMaterial = new THREE.MeshBasicMaterial({ color: 0xf4ed59 });
      geometries.push(nodeGeometry);
      materials.push(nodeMaterial);
      for (const [lat, lon] of destinations) {
        const destination = location(lat, lon);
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
      hubNode.position.copy(hub.multiplyScalar(1.025));
      world.add(hubNode);
      const resize = new ResizeObserver(() => {
        const { width, height } = host.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height);
        camera.aspect = width / height;
        camera.position.z = 4.1 / Math.min(1, camera.aspect);
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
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
      let dirty = true;
      const pointerDown = (event: PointerEvent) => {
        if (event.button !== 0) return;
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
        if (!dragging && !hover && !animationPaused.current) {
          driftTime += delta;
          world.rotation.y = -0.95 + userRotation + Math.sin(driftTime * 0.09) * 0.3;
          dirty = true;
        }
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
        renderer.dispose();
        renderer.domElement.remove();
      };
      setReady(true);
    }
    init().catch((error: unknown) => {
      if (disposed) return;
      console.error("Globe unavailable:", error);
      cleanup?.();
      setFailed(true);
    });
    return () => { disposed = true; controller.abort(); cleanup?.(); };
  }, []);

  return <div className={`globe-experience ${revealed ? "is-revealed" : ""}`}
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
      <div className={`globe-fallback ${ready ? "is-hidden" : ""}`} aria-hidden="true"><div /><div /><div /></div>
      <button ref={mount} className={`globe-canvas ${ready ? "is-ready" : ""}`} type="button"
        aria-label={failed ? "Static globe: explore our sectors" : "Explore our sectors"}
        aria-expanded={revealed} aria-controls="globe-sector-links" aria-describedby="globe-instructions"
        onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
        onClick={(event) => { if (event.detail === 0 || !dragged.current) setExpanded(!expanded); }} />
    </div>
    <span id="globe-instructions" className="visually-hidden">Hover, tap or focus the globe to reveal four sectors. Drag horizontally to rotate. Press Escape to close the choices.</span>
    <div id="globe-sector-links" className="globe-links" aria-label="Explore our four sectors" aria-hidden={!revealed}>
      {sectors.map((sector) => <Link href={`/sectors/${sector.id}`} tabIndex={revealed ? 0 : -1} className={`globe-label globe-label-${sector.id}`} key={sector.id}>
        <span className={`label-icon theme-${sector.id}`}><Icon name={sector.id} /></span><strong>{sector.shortName}</strong><Icon name="arrow" />
      </Link>)}
    </div>
    {failed && <p className="globe-render-notice" role="status">Static globe preview. All sectors remain available.</p>}
    {children}
  </div>;
}
