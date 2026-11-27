import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const publicDir = path.join(root, "public");
await fs.mkdir(publicDir, { recursive: true });

if (process.argv[2]) {
  const circle = Buffer.from('<svg width="740" height="740"><circle cx="370" cy="370" r="367" fill="white"/></svg>');
  const logo = await sharp(process.argv[2])
    .extract({ left: 6, top: 5, width: 740, height: 740 })
    .composite([{ input: circle, blend: "dest-in" }])
    .png()
    .toBuffer();
  await sharp(logo).resize(160, 160).png().toFile(path.join(publicDir, "brand-logo.png"));
  const seal = await sharp(process.argv[2]).resize(512, 512, { fit: "fill" }).png().toBuffer();
  const sealMask = Buffer.from('<svg width="512" height="512"><circle cx="256" cy="256" r="254" fill="white"/></svg>');
  await sharp(seal).composite([{ input: sealMask, blend: "dest-in" }]).png().toFile(path.join(publicDir, "brand-seal.png"));
}

const land = JSON.parse(await fs.readFile(path.join(publicDir, "world-land.geojson"), "utf8"));
const polygons = land.features.flatMap((feature) => feature.geometry.type === "Polygon"
  ? [feature.geometry.coordinates]
  : feature.geometry.coordinates);
const bounded = polygons.map((rings) => ({
  rings,
  minX: Math.min(...rings[0].map((point) => point[0])),
  maxX: Math.max(...rings[0].map((point) => point[0])),
  minY: Math.min(...rings[0].map((point) => point[1])),
  maxY: Math.max(...rings[0].map((point) => point[1]))
}));
function inRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const points = [];
for (let lat = -58; lat < 84; lat += 1.15) {
  const step = 1.15 / Math.cos(lat * Math.PI / 180);
  for (let lon = -180; lon < 180; lon += step) {
    if (!bounded.some(({ rings, minX, maxX, minY, maxY }) =>
      lon >= minX && lon <= maxX && lat >= minY && lat <= maxY &&
      inRing(lon, lat, rings[0]) && !rings.slice(1).some((ring) => inRing(lon, lat, ring)))) continue;
    const phi = lat * Math.PI / 180;
    const theta = lon * Math.PI / 180;
    points.push(
      Number((Math.cos(phi) * Math.sin(theta)).toFixed(5)),
      Number(Math.sin(phi).toFixed(5)),
      Number((Math.cos(phi) * Math.cos(theta)).toFixed(5))
    );
  }
}
await fs.writeFile(path.join(publicDir, "land-points.json"), JSON.stringify(points));
console.log(`Prepared ${points.length / 3} land points and brand asset.`);
