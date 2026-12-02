import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const input = process.argv[2];
if (!input) throw new Error("Pass the downloaded CC0 walking-person GLB as the first argument.");
const source = await fs.readFile(input);
if (source.readUInt32LE(0) !== 0x46546c67 || source.readUInt32LE(4) !== 2 || source.readUInt32LE(8) !== source.length) {
  throw new Error("The character must be a complete glTF 2.0 binary file.");
}
const jsonLength = source.readUInt32LE(12);
const document = JSON.parse(source.toString("utf8", 20, 20 + jsonLength));
const binary = source.subarray(28 + jsonLength);
if (document.buffers.length !== 1 || document.buffers[0].uri || document.images.some((image) => image.uri || image.bufferView === undefined)) {
  throw new Error("The character must have one embedded buffer and embedded images only.");
}
const imageViews = new Set(document.images.map((image) => image.bufferView));
const normalImages = new Set(document.materials.flatMap((material) =>
  material.normalTexture ? [document.textures[material.normalTexture.index].source] : []));
const alphaImages = new Set(document.materials.flatMap((material) =>
  material.alphaMode && material.alphaMode !== "OPAQUE" && material.pbrMetallicRoughness?.baseColorTexture
    ? [document.textures[material.pbrMetallicRoughness.baseColorTexture.index].source] : []));
const parts = [];
let offset = 0;
for (const [index, view] of document.bufferViews.entries()) {
  let data = binary.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength);
  if (imageViews.has(index)) {
    const imageIndex = document.images.findIndex((image) => image.bufferView === index);
    const normal = normalImages.has(imageIndex);
    const keepAlpha = alphaImages.has(imageIndex);
    const size = normal ? 512 : 1024;
    const pipeline = sharp(data).resize({ width: size, height: size, fit: "inside", withoutEnlargement: true });
    data = normal || keepAlpha
      ? await pipeline.png({ compressionLevel: 9 }).toBuffer()
      : await pipeline.removeAlpha().jpeg({ quality: 88 }).toBuffer();
    document.images[imageIndex].mimeType = normal || keepAlpha ? "image/png" : "image/jpeg";
  }
  view.byteOffset = offset;
  view.byteLength = data.length;
  const padding = Buffer.alloc((4 - data.length % 4) % 4);
  parts.push(data, padding);
  offset += data.length + padding.length;
}
document.buffers[0].byteLength = offset;
const json = Buffer.from(JSON.stringify(document));
const paddedJson = Buffer.concat([json, Buffer.alloc((4 - json.length % 4) % 4, 0x20)]);
const header = Buffer.alloc(20);
header.writeUInt32LE(0x46546c67, 0);
header.writeUInt32LE(2, 4);
header.writeUInt32LE(28 + paddedJson.length + offset, 8);
header.writeUInt32LE(paddedJson.length, 12);
header.writeUInt32LE(0x4e4f534a, 16);
const binaryHeader = Buffer.alloc(8);
binaryHeader.writeUInt32LE(offset, 0);
binaryHeader.writeUInt32LE(0x004e4942, 4);
const output = path.resolve(import.meta.dirname, "..", "public", "people", "office-walker.glb");
await fs.mkdir(path.dirname(output), { recursive: true });
const result = Buffer.concat([header, paddedJson, binaryHeader, ...parts]);
await fs.writeFile(output, result);
console.log(`Prepared office-walker.glb: ${source.length} -> ${result.length} bytes; original mesh, rig and motion preserved.`);
