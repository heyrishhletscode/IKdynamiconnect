import {
  AnimationMixer, Box3, Group, LoadingManager, Mesh, MeshStandardMaterial, SkinnedMesh, Texture,
  type BufferGeometry, type Material, type Skeleton
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { assetUrl } from "./site";

export type WalkingPerson = Awaited<ReturnType<typeof loadWalkingPerson>>;

export async function loadWalkingPerson(signal: AbortSignal) {
  const response = await fetch(assetUrl("/people/office-walker.glb"), { signal });
  if (!response.ok) throw new Error("The walking character could not be loaded.");
  const manager = new LoadingManager();
  let textureFailed = false;
  manager.onError = () => { textureFailed = true; };
  const asset = await new GLTFLoader(manager).parseAsync(await response.arrayBuffer(), "");
  const model = asset.scene;
  const mixer = new AnimationMixer(model);
  const materials = new Set<Material>();
  const geometries = new Set<BufferGeometry>();
  const textures = new Set<Texture>();
  const skeletons = new Set<Skeleton>();
  const pickable: Mesh[] = [];
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.frustumCulled = false;
    pickable.push(object);
    geometries.add(object.geometry);
    if (object instanceof SkinnedMesh) skeletons.add(object.skeleton);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      materials.add(material);
      for (const value of Object.values(material)) if (value instanceof Texture) textures.add(value);
      if (material instanceof MeshStandardMaterial && material.name === "Sam | original top") material.color.setHex(0x354a68);
    }
  });
  let released = false;
  const dispose = () => {
    if (released) return;
    released = true;
    mixer.stopAllAction();
    mixer.uncacheRoot(model);
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    skeletons.forEach((skeleton) => skeleton.dispose());
    textures.forEach((texture) => {
      if (typeof ImageBitmap !== "undefined" && texture.image instanceof ImageBitmap) texture.image.close();
      texture.dispose();
    });
  };
  if (signal.aborted) { dispose(); throw signal.reason; }
  if (textureFailed) { dispose(); throw new Error("The character's embedded textures could not be decoded."); }
  const walk = asset.animations.find((clip) => /walk/i.test(clip.name));
  if (!walk || !skeletons.size) { dispose(); throw new Error("The character is missing its walking rig or animation."); }
  model.rotation.y = Math.PI;
  const bounds = new Box3().setFromObject(model);
  const height = bounds.max.y - bounds.min.y;
  if (!Number.isFinite(height) || height <= 0) { dispose(); throw new Error("The character has invalid dimensions."); }
  const scale = 2.55 / height;
  model.position.x -= (bounds.min.x + bounds.max.x) / 2;
  model.position.y -= bounds.min.y;
  model.position.z -= (bounds.min.z + bounds.max.z) / 2;
  const normalized = new Group();
  normalized.scale.setScalar(scale);
  normalized.add(model);
  const group = new Group();
  group.add(normalized);
  mixer.clipAction(walk).play();
  const fades = [...materials].map((material) => ({
    material, opacity: material.opacity, transparent: material.transparent, depthWrite: material.depthWrite
  }));
  return {
    group, pickable, dispose,
    setOpacity(opacity: number) {
      for (const original of fades) {
        const { material } = original;
        const transparent = original.transparent || opacity < 1;
        if (material.transparent !== transparent) {
          material.transparent = transparent;
          material.needsUpdate = true;
        }
        material.opacity = original.opacity * opacity;
        material.depthWrite = original.depthWrite && opacity > 0.98;
      }
    },
    update(distance: number) {
      // The source loop is authored in place at 1.7 m/s; scrub by actual travel, including reverse scroll.
      mixer.setTime(Math.max(0, distance) / (1.7 * scale));
    }
  };
}
