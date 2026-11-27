import {
  BufferGeometry, CanvasTexture, Color, Float32BufferAttribute,
  ShaderMaterial, SRGBColorSpace, Vector3
} from "three";

export const INDIA = { latitude: 22, longitude: 78 };
export function globeLocation(latitude: number, longitude: number) {
  const latitudeRadians = latitude * Math.PI / 180;
  const longitudeRadians = longitude * Math.PI / 180;
  return new Vector3(Math.cos(latitudeRadians) * Math.sin(longitudeRadians), Math.sin(latitudeRadians), Math.cos(latitudeRadians) * Math.cos(longitudeRadians));
}
export function smoothRange(start: number, end: number, value: number) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("The engraved globe surface could not be prepared.");
  return { canvas, context };
}

export function createEngravedGlobe(logo: HTMLImageElement, surface: HTMLImageElement, land: number[]) {
  const width = 2048;
  const height = 1024;
  const mask = makeCanvas(width, height);
  const centerX = width * (85 / 360 + 0.25);
  const top = height * (0.5 - 8 / 180) - 110;
  mask.context.drawImage(logo, centerX - 110, top, 220, 220);
  const drawName = (context: CanvasRenderingContext2D, color: string, outline = false) => {
    context.font = "800 54px Manrope, Arial, sans-serif";
    context.textAlign = "center";
    if (outline) {
      context.lineJoin = "round";
      context.lineWidth = 5;
      context.strokeStyle = "#0d247a";
      context.strokeText("IK DYNAMIC CONNECT", centerX, top + 265);
    }
    context.fillStyle = color;
    context.fillText("IK DYNAMIC CONNECT", centerX, top + 265);
  };
  drawName(mask.context, "#ffffff");
  const maskData = mask.context.getImageData(0, 0, width, height).data;
  const tint = (color: string) => {
    const layer = makeCanvas(width, height);
    layer.context.drawImage(mask.canvas, 0, 0);
    layer.context.globalCompositeOperation = "source-in";
    layer.context.fillStyle = color;
    layer.context.fillRect(0, 0, width, height);
    return layer.canvas;
  };
  const color = makeCanvas(width, height);
  color.context.drawImage(surface, 0, 0, width, height);
  color.context.drawImage(tint("#edda5d"), 0, 0);
  drawName(color.context, "#fff17d", true);
  const relief = makeCanvas(width, height);
  relief.context.fillStyle = "#808080";
  relief.context.fillRect(0, 0, width, height);
  relief.context.filter = "blur(1.5px)";
  relief.context.drawImage(tint("#353535"), 0, 0);
  const map = new CanvasTexture(color.canvas);
  map.colorSpace = SRGBColorSpace;
  const bumpMap = new CanvasTexture(relief.canvas);

  // SphereGeometry's longitude starts at -X; sample the same UVs for its surface and dots.
  function logoAt(point: Vector3) {
    const u = ((Math.atan2(point.x, point.z) / (2 * Math.PI) + 0.25) % 1 + 1) % 1;
    const v = 0.5 - Math.asin(Math.max(-1, Math.min(1, point.y))) / Math.PI;
    return maskData[(Math.min(height - 1, Math.floor(v * height)) * width + Math.floor(u * width)) * 4 + 3] / 255;
  }
  const starts: number[] = [];
  const ends: number[] = [];
  const colors: number[] = [];
  const delays: number[] = [];
  const sizes: number[] = [];
  const oceans: number[] = [];
  const origin = globeLocation(INDIA.latitude, INDIA.longitude);
  const landColor = new Color(0xb6cdf8);
  const gold = new Color(0xdfcf75);
  const oceanColor = new Color(0x527dff);
  let seed = 0;
  const noise = () => {
    const value = Math.sin(++seed * 127.1) * 43758.5453;
    return value - Math.floor(value);
  };
  function add(point: Vector3, color: Color, ocean: boolean, branded = false) {
    const distance = point.distanceTo(origin);
    const direction = point.clone().sub(origin);
    if (direction.lengthSq() < 0.0001) direction.set(0.3, 0.5, 0.2);
    direction.normalize();
    const spread = 1.8 + noise() * 3.8;
    const target = point.clone().addScaledVector(direction, spread)
      .addScaledVector(origin, noise() * 1.3);
    starts.push(point.x * 1.009, point.y * 1.009, point.z * 1.009);
    ends.push(target.x, target.y, target.z);
    const tint = ocean && distance < 0.65 ? color.clone().lerp(gold, 1 - distance / 0.65) : color;
    colors.push(tint.r, tint.g, tint.b);
    delays.push(distance * 0.12);
    sizes.push(branded ? 0.012 : ocean ? 0.007 + noise() * 0.012 : 0.009);
    oceans.push(ocean ? 1 : 0);
  }
  for (let index = 0; index < land.length; index += 3) {
    const point = new Vector3(land[index], land[index + 1], land[index + 2]).normalize();
    if (logoAt(point) < 0.15) add(point, landColor, false);
  }
  for (let latitude = -58; latitude < 84; latitude += 1) {
    const step = 1 / Math.cos(latitude * Math.PI / 180);
    for (let longitude = -180; longitude < 180; longitude += step) {
      const point = globeLocation(latitude, longitude);
      if (logoAt(point) > 0.3) add(point, gold, false, true);
    }
  }
  for (let latitude = -78; latitude <= 78; latitude += 3) {
    const step = 3 / Math.cos(latitude * Math.PI / 180);
    for (let longitude = -180; longitude < 180; longitude += step) {
      add(globeLocation(latitude, longitude), oceanColor, true);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(starts, 3));
  geometry.setAttribute("aEnd", new Float32BufferAttribute(ends, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geometry.setAttribute("aDelay", new Float32BufferAttribute(delays, 1));
  geometry.setAttribute("aSize", new Float32BufferAttribute(sizes, 1));
  geometry.setAttribute("aOcean", new Float32BufferAttribute(oceans, 1));
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uBurst: { value: 0 }, uOpacity: { value: 1 },
      uViewport: { value: 800 }, uPixelRatio: { value: 1 }
    },
    vertexShader: `
      attribute vec3 aEnd;
      attribute vec3 color;
      attribute float aDelay;
      attribute float aSize;
      attribute float aOcean;
      uniform float uBurst;
      uniform float uOpacity;
      uniform float uViewport;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float t = clamp((uBurst - aDelay) / (1.0 - aDelay), 0.0, 1.0);
        t = t * t * (3.0 - 2.0 * t);
        vec3 point = mix(position, aEnd, t);
        vec4 mv = modelViewMatrix * vec4(point, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(aSize * uViewport * uPixelRatio * (1.0 + uBurst * 2.5) / max(0.3, -mv.z), 1.0, 18.0);
        vColor = color;
        vAlpha = uOpacity * mix(mix(0.18, 1.0, smoothstep(0.0, 0.2, uBurst)), smoothstep(0.02, 0.22, uBurst), aOcean);
      }`,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float circle = 1.0 - smoothstep(0.28, 0.5, length(gl_PointCoord - 0.5));
        if (circle * vAlpha < 0.01) discard;
        gl_FragColor = vec4(vColor, circle * vAlpha);
        #include <colorspace_fragment>
      }`
  });
  return { map, bumpMap, geometry, material };
}
