import {
  BoxGeometry, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3,
  CylinderGeometry, DoubleSide, Group, LineBasicMaterial, Mesh, MeshBasicMaterial,
  MeshPhongMaterial, PlaneGeometry, PointLight, SphereGeometry, SRGBColorSpace,
  TorusGeometry, TubeGeometry, Vector3, GridHelper, type Material, type Texture,
  type Object3D, type PerspectiveCamera
} from "three";
import { sectors, type SectorId } from "./sectors";
import { smoothRange } from "./globe-journey";

export function createTelecomOffice(logo: HTMLImageElement) {
  const group = new Group();
  const geometries: BufferGeometry[] = [];
  const materials: { material: Material; opacity: number }[] = [];
  const textures: Texture[] = [];
  const pickable: Mesh[] = [];
  const stations = new Map<Group, SectorId>();
  const highlights = new Map<SectorId, Group>();
  const keep = <T extends Material>(material: T) => {
    materials.push({ material, opacity: material.opacity });
    material.transparent = true;
    return material;
  };
  const metal = keep(new MeshPhongMaterial({ color: 0x142642, shininess: 48, specular: 0x45678f }));
  const edge = keep(new MeshBasicMaterial({ color: 0x769edb }));
  const gold = keep(new MeshBasicMaterial({ color: 0xf1dc6e }));
  const suit = keep(new MeshPhongMaterial({ color: 0x4a71b8, shininess: 16 }));
  const joints = keep(new MeshPhongMaterial({ color: 0x152643, shininess: 20 }));
  const face = keep(new MeshPhongMaterial({ color: 0xb8cbe5, shininess: 12 }));
  const wire = keep(new MeshBasicMaterial({ color: 0xd5e5ff, wireframe: true, opacity: 0.18, depthWrite: false }));
  function mesh(geometry: BufferGeometry, material: Material, parent = group, x = 0, y = 0, z = 0, grid = false) {
    geometries.push(geometry);
    const object = new Mesh(geometry, material);
    object.position.set(x, y, z);
    parent.add(object);
    pickable.push(object);
    if (grid) {
      const overlay = new Mesh(geometry, wire);
      overlay.scale.setScalar(1.004);
      object.add(overlay);
    }
    return object;
  }
  const box = (width: number, height: number, depth: number, material: Material, parent = group, x = 0, y = 0, z = 0) =>
    mesh(new BoxGeometry(width, height, depth), material, parent, x, y, z);

  box(14, 0.12, 30, metal, group, 0, -2.3, 8);
  const grid = new GridHelper(24, 48, 0x527dac, 0x294663);
  grid.position.set(0, -2.23, 5);
  group.add(grid);
  geometries.push(grid.geometry);
  const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material];
  gridMaterials.forEach((material) => { material.opacity = 0.48; keep(material); });
  box(11, 5.7, 0.15, metal, group, 0, 0.5, -3.5);
  for (const x of [-5.1, 5.1]) {
    box(0.18, 5.8, 24, metal, group, x, 0.55, 6);
    box(0.026, 4.2, 0.04, edge, group, x * 0.985, 0.35, 0.7);
  }
  for (const z of [-2.6, 1.2, 5.1]) {
    box(10, 0.15, 0.2, metal, group, 0, 3.2, z);
    box(8.6, 0.022, 0.03, edge, group, 0, 3.08, z);
  }

  const portal = new Group();
  group.add(portal);
  mesh(new TorusGeometry(1.28, 0.07, 12, 96), metal, portal);
  mesh(new TorusGeometry(1.28, 0.016, 8, 96), gold, portal, 0, 0, 0.07);
  const portalTrack = mesh(new TorusGeometry(1.43, 0.006, 8, 96, Math.PI * 1.55), edge, portal, 0, 0, -0.04);
  box(2.7, 0.16, 1.0, metal, group, 0, -1.51, -0.05);
  box(2.3, 0.025, 0.4, gold, group, 0, -1.415, 0.02);
  for (const x of [-1.15, 1.15]) box(0.14, 0.72, 0.2, metal, group, x, -1.88, 0);
  const portalLabel = document.createElement("canvas");
  portalLabel.width = 768; portalLabel.height = 160;
  const portalContext = portalLabel.getContext("2d");
  if (!portalContext) throw new Error("The globe portal label could not be prepared.");
  portalContext.fillStyle = "#0b1d39"; portalContext.fillRect(0, 0, 768, 160);
  portalContext.fillStyle = "#f2de7c"; portalContext.textAlign = "center";
  portalContext.font = "600 58px Manrope, Arial"; portalContext.fillText("IK WORLD", 384, 78);
  portalContext.fillStyle = "#b5cbed"; portalContext.font = "500 20px Manrope, Arial";
  portalContext.fillText("TELECOM / CLOUD / PEOPLE / FINANCE", 384, 124);
  const portalTexture = new CanvasTexture(portalLabel); portalTexture.colorSpace = SRGBColorSpace;
  textures.push(portalTexture);
  box(2.84, 0.51, 0.08, metal, group, 0, 1.75, -0.04);
  mesh(new PlaneGeometry(2.72, 0.47), keep(new MeshBasicMaterial({ map: portalTexture })), group, 0, 1.75, 0.005);

  const paths = [-0.7, 0.7].map((offset) => new CatmullRomCurve3([
    new Vector3(offset, -2.215, 10), new Vector3(offset, -2.215, 5),
    new Vector3(offset * 1.8, -2.215, 1.5), new Vector3(offset, -2.215, -0.2)
  ]));
  paths.forEach((curve) => mesh(new TubeGeometry(curve, 48, 0.009, 5, false), edge));
  const pulses = paths.flatMap((curve) => Array.from({ length: 4 }, (_, index) => ({
    curve, index, object: mesh(new SphereGeometry(0.03, 8, 8), gold)
  })));

  function panelTexture(index: number) {
    const sector = sectors[index];
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 640;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("The telecom office displays could not be prepared.");
    context.fillStyle = "#0e2142";
    context.fillRect(0, 0, 512, 640);
    context.strokeStyle = "#2a4772";
    context.lineWidth = 1;
    for (let y = 130; y < 640; y += 34) {
      context.beginPath(); context.moveTo(28, y); context.lineTo(484, y); context.stroke();
    }
    context.fillStyle = "#f0df7e";
    context.font = "600 18px Manrope, Arial";
    context.fillText(`IK / SECTOR ${sector.number}`, 32, 43);
    context.fillStyle = "#edf3ff";
    context.font = "600 38px Manrope, Arial";
    if (sector.id === "fintech") {
      context.fillText("Banking &", 32, 103); context.fillText("Fintech", 32, 147);
    } else {
      context.fillText(sector.name, 32, 108);
    }
    context.strokeStyle = "#85b1ff";
    context.lineWidth = 4;
    if (sector.id === "telecom") {
      for (const radius of [48, 88, 128]) {
        context.beginPath(); context.arc(256, 310, radius, Math.PI * 1.15, Math.PI * 1.85); context.stroke();
      }
      context.beginPath(); context.moveTo(256, 310); context.lineTo(205, 420); context.lineTo(307, 420); context.closePath(); context.stroke();
    } else if (sector.id === "cloud") {
      context.beginPath(); context.roundRect(132, 278, 248, 116, 48); context.stroke();
      for (const x of [185, 256, 327]) {
        context.beginPath(); context.moveTo(x, 400); context.lineTo(x, 438); context.stroke();
        context.strokeRect(x - 16, 442, 32, 24);
      }
    } else if (sector.id === "consultancy") {
      for (const [x, y] of [[256, 250], [165, 310], [347, 310]]) {
        context.beginPath(); context.arc(x, y, 24, 0, Math.PI * 2); context.stroke();
        context.beginPath(); context.roundRect(x - 34, y + 38, 68, 90, 24); context.stroke();
      }
    } else {
      context.beginPath(); context.roundRect(118, 268, 276, 160, 18); context.stroke();
      context.fillStyle = "#85b1ff"; context.fillRect(120, 306, 272, 14); context.fillRect(148, 375, 44, 8);
    }
    context.font = "500 22px Manrope, Arial";
    context.fillStyle = "#b5c8e6";
    sector.tags.forEach((tag, line) => context.fillText(tag, 32, 526 + line * 35));
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    textures.push(texture);
    return texture;
  }
  const layouts = [
    [-3.1, -0.25, 2.0, 0.28], [-3.2, 1.35, -1.9, 0.25],
    [3.2, -0.25, 2.0, -0.28], [3.2, 1.35, -1.9, -0.25]
  ];
  layouts.forEach(([x, y, z, angle], index) => {
    const station = new Group();
    station.position.set(x, y, z);
    station.rotation.y = angle;
    group.add(station);
    stations.set(station, sectors[index].id);
    box(1.74, 2.2, 0.15, metal, station);
    const screen = keep(new MeshBasicMaterial({ map: panelTexture(index) }));
    mesh(new PlaneGeometry(1.6, 2.0), screen, station, 0, 0, 0.082);
    box(1.55, 0.018, 0.025, gold, station, 0, 1.08, 0.1);
    const stemHeight = y + 1.1;
    box(0.12, stemHeight, 0.12, metal, station, 0, -2.2 + stemHeight / 2 - y, 0);
    box(1.1, 0.08, 0.7, metal, group, x, -2.2, z);
    const highlight = new Group();
    station.add(highlight);
    box(1.7, 0.024, 0.024, gold, highlight, 0, 1.025, 0.115);
    box(1.7, 0.024, 0.024, gold, highlight, 0, -1.025, 0.115);
    box(0.024, 2.05, 0.024, gold, highlight, -0.84, 0, 0.115);
    box(0.024, 2.05, 0.024, gold, highlight, 0.84, 0, 0.115);
    highlight.visible = false;
    highlights.set(sectors[index].id, highlight);
  });
  for (const x of [-4.3, 4.3]) {
    box(0.7, 2.6, 0.7, metal, group, x, -0.9, -2.1);
    for (let index = 0; index < 6; index++) {
      box(0.53, 0.18, 0.02, joints, group, x, -1.95 + index * 0.36, -1.735);
      mesh(new SphereGeometry(0.018, 6, 6), index % 3 ? edge : gold, group, x - 0.2, -1.95 + index * 0.36, -1.71);
    }
  }
  const light = new PointLight(0x77a2ff, 8, 11, 2);
  light.position.set(-2, 1.2, 3);
  group.add(light);
  const portalLight = new PointLight(0xe9dc8b, 5, 7, 2);
  portalLight.position.set(0, 0.8, 1.8);
  group.add(portalLight);

  const person = new Group();
  person.position.set(-1.35, -2.25, 5.3);
  group.add(person);
  const torso = new Group();
  person.add(torso);
  const chest = mesh(new CapsuleGeometry(0.30, 0.46, 6, 16), suit, torso, 0, 0.55, 0, true);
  chest.scale.set(1.15, 1, 0.72);
  const pelvis = mesh(new CapsuleGeometry(0.22, 0.15, 5, 14), joints, torso, 0, 0.05, 0, true);
  pelvis.scale.set(1.4, 0.8, 0.85);
  mesh(new CylinderGeometry(0.075, 0.085, 0.16, 12), face, torso, 0, 1.08, 0);
  const head = mesh(new SphereGeometry(0.20, 24, 16), face, torso, 0, 1.31, -0.015, true);
  head.scale.set(0.84, 1.15, 0.9);
  mesh(new SphereGeometry(0.202, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), joints, torso, 0, 1.34, 0);
  mesh(new SphereGeometry(0.052, 10, 10), face, torso, 0, 1.30, -0.18);
  mesh(new TorusGeometry(0.21, 0.018, 8, 32, Math.PI), joints, torso, 0, 1.30, 0);
  for (const x of [-0.205, 0.205]) box(0.06, 0.15, 0.11, joints, torso, x, 1.29, 0);
  const mic = new CatmullRomCurve3([new Vector3(-0.22, 1.28, 0), new Vector3(-0.24, 1.2, -0.19), new Vector3(-0.09, 1.19, -0.24)]);
  mesh(new TubeGeometry(mic, 16, 0.012, 5, false), joints, torso);
  const logoTexture = new CanvasTexture(logo);
  logoTexture.colorSpace = SRGBColorSpace;
  textures.push(logoTexture);
  mesh(new PlaneGeometry(0.23, 0.25), keep(new MeshBasicMaterial({ map: logoTexture, transparent: true, side: DoubleSide })), torso, 0, 0.65, 0.221);
  for (const x of [-0.24, 0.24]) box(0.045, 0.35, 0.035, gold, torso, x, 0.77, 0.20);

  const legs = [-1, 1].map((side) => {
    const hip = new Group();
    hip.position.x = side * 0.17;
    person.add(hip);
    mesh(new CapsuleGeometry(0.115, 0.42, 5, 12), suit, hip, 0, -0.325, 0, true);
    const knee = new Group(); knee.position.y = -0.65; hip.add(knee);
    mesh(new SphereGeometry(0.105, 12, 10), joints, knee);
    mesh(new CapsuleGeometry(0.092, 0.436, 5, 12), suit, knee, 0, -0.31, 0, true);
    const ankle = new Group(); ankle.position.y = -0.62; knee.add(ankle);
    box(0.23, 0.15, 0.42, joints, ankle, 0, 0, -0.08);
    box(0.235, 0.028, 0.43, edge, ankle, 0, -0.064, -0.08);
    return { hip, knee, ankle, side };
  });
  const arms = [-1, 1].map((side) => {
    const shoulder = new Group(); shoulder.position.set(side * 0.39, 0.88, 0); torso.add(shoulder);
    shoulder.rotation.z = side * -0.08;
    mesh(new SphereGeometry(0.13, 14, 10), suit, shoulder, 0, 0, 0, true);
    mesh(new CapsuleGeometry(0.09, 0.29, 5, 12), suit, shoulder, 0, -0.235, 0, true);
    const elbow = new Group(); elbow.position.y = -0.47; shoulder.add(elbow);
    elbow.rotation.x = -0.18;
    mesh(new CapsuleGeometry(0.075, 0.27, 5, 12), suit, elbow, 0, -0.21, 0, true);
    mesh(new SphereGeometry(0.095, 12, 10), face, elbow, 0, -0.45, 0);
    return { shoulder, elbow, side };
  });
  const shadow = mesh(new PlaneGeometry(1.15, 0.72), keep(new MeshBasicMaterial({ color: 0x020914, opacity: 0.45, depthWrite: false })), group, -1.35, -2.218, 5.3);
  shadow.rotation.x = -Math.PI / 2;

  function update(progress: number, time: number, camera: PerspectiveCamera) {
    const fit = Math.max(0.7, Math.min(1, camera.aspect));
    const followDistance = 2.55;
    const personZ = Math.max(-0.5, camera.position.z - followDistance);
    const distance = Math.max(0, 8.5 / fit - followDistance - personZ);
    const phase = distance / 1.2;
    const hipHeight = 1.28 + Math.sin(phase * Math.PI * 4) * 0.022;
    const halfView = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect);
    const framing = camera.aspect < 0.85 ? 1.42 : 0.99;
    const rearAngle = Math.atan2(camera.position.x, camera.position.z) + halfView * framing;
    person.position.set(camera.position.x - Math.tan(rearAngle) * followDistance, -2.25, personZ);
    torso.position.y = hipHeight;
    torso.rotation.y = Math.sin(phase * Math.PI * 2) * 0.055;
    for (const { hip, knee, ankle, side } of legs) {
      const cycle = (phase + (side > 0 ? 0.5 : 0)) % 1;
      const swing = Math.max(0, (cycle - 0.6) / 0.4);
      const footZ = cycle < 0.6 ? -0.36 + cycle / 0.6 * 0.72 : 0.36 - smoothRange(0, 1, swing) * 0.72;
      const footY = 0.09 + Math.sin(swing * Math.PI) * 0.24;
      const reach = Math.min(1.269, Math.hypot(hipHeight - footY, footZ));
      const base = Math.atan2(-footZ, hipHeight - footY);
      const upper = Math.acos(Math.max(-1, Math.min(1, (0.65 ** 2 + reach ** 2 - 0.62 ** 2) / (2 * 0.65 * reach))));
      const bend = -(Math.PI - Math.acos(Math.max(-1, Math.min(1, (0.65 ** 2 + 0.62 ** 2 - reach ** 2) / (2 * 0.65 * 0.62)))));
      hip.position.y = hipHeight;
      hip.rotation.x = base + upper;
      knee.rotation.x = bend;
      ankle.rotation.x = -hip.rotation.x - bend;
    }
    arms.forEach(({ shoulder, elbow, side }) => {
      shoulder.rotation.x = Math.sin(phase * Math.PI * 2 + (side > 0 ? Math.PI : 0)) * 0.38;
      elbow.rotation.x = -0.18 - Math.max(0, shoulder.rotation.x) * 0.45;
    });
    shadow.position.x = person.position.x;
    shadow.position.z = person.position.z;
    portalTrack.rotation.z = time * 0.05;
    pulses.forEach(({ curve, index, object }) => object.position.copy(curve.getPoint((time * 0.055 + index / 4) % 1)));
    const opacity = 1 - smoothRange(0.38, 0.64, progress);
    materials.forEach(({ material, opacity: base }) => {
      material.opacity = base * opacity;
      material.depthWrite = material.opacity > 0.98 && !(material instanceof LineBasicMaterial);
    });
    light.intensity = 8 * opacity;
    portalLight.intensity = 5 * opacity;
    group.visible = opacity > 0;
  }
  return {
    group, pickable, update,
    target(object: Object3D): { kind: "portal" } | { kind: "sector"; id: SectorId } | null {
      for (let node: Object3D | null = object; node; node = node.parent) {
        if (node === portal) return { kind: "portal" };
        const id = node instanceof Group ? stations.get(node) : undefined;
        if (id) return { kind: "sector", id };
      }
      return null;
    },
    highlight(id: SectorId | null) {
      highlights.forEach((object, sector) => { object.visible = sector === id; });
    },
    dispose() {
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach(({ material }) => material.dispose());
      textures.forEach((texture) => texture.dispose());
    }
  };
}
