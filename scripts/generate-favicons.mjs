import sharp from "sharp";
import fs from "fs";
import path from "path";

const SOURCE_IMAGE = "C:/Users/HomeLab/.gemini/antigravity/brain/a3f9ab31-16ea-41d0-9ddb-7e528a55e3f9/.user_uploaded/media_1793972516883_18c7a894.png";

/**
 * Packs multiple PNG buffers into a single valid Windows/Web .ico file buffer.
 */
function packPngsToIco(pngEntries) {
  const count = pngEntries.length;
  // ICONDIR header: 6 bytes
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // Reserved
  header.writeUInt16LE(1, 2); // Type 1 = Icon
  header.writeUInt16LE(count, 4); // Count of images

  let offset = 6 + count * 16;
  const directoryEntries = [];

  for (const entry of pngEntries) {
    const dir = Buffer.alloc(16);
    dir.writeUInt8(entry.width >= 256 ? 0 : entry.width, 0); // Width
    dir.writeUInt8(entry.height >= 256 ? 0 : entry.height, 1); // Height
    dir.writeUInt8(0, 2); // Color count (0 = >=8bpp)
    dir.writeUInt8(0, 3); // Reserved
    dir.writeUInt16LE(1, 4); // Color planes
    dir.writeUInt16LE(32, 6); // Bits per pixel
    dir.writeUInt32LE(entry.buffer.length, 8); // Size of image data
    dir.writeUInt32LE(offset, 12); // Offset of image data
    directoryEntries.push(dir);
    offset += entry.buffer.length;
  }

  return Buffer.concat([
    header,
    ...directoryEntries,
    ...pngEntries.map((e) => e.buffer),
  ]);
}

async function run() {
  console.log("==> Reading source image from:", SOURCE_IMAGE);
  if (!fs.existsSync(SOURCE_IMAGE)) {
    throw new Error(`Source image not found at ${SOURCE_IMAGE}`);
  }

  // Trim transparent borders to get the exact circular bounding box
  const trimmedBuffer = await sharp(SOURCE_IMAGE).trim().toBuffer();
  const trimmedMeta = await sharp(trimmedBuffer).metadata();
  console.log(`==> Trimmed logo dimensions: ${trimmedMeta.width}x${trimmedMeta.height}`);

  /**
   * Generates a square PNG of `size`x`size` with the circular logo centered.
   * A small padding ratio (e.g. 3%) ensures anti-aliased circular edges never clip
   * in circular masks applied by Google Search or browser tabs.
   */
  async function makeSquareIcon(size, paddingRatio = 0.03) {
    const innerSize = Math.max(1, Math.round(size * (1 - paddingRatio * 2)));
    const resizedInner = await sharp(trimmedBuffer)
      .resize(innerSize, innerSize, {
        fit: "contain",
        kernel: sharp.kernel.lanczos3,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .toBuffer();

    return sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([{ input: resizedInner, gravity: "center" }])
      .png({ compressionLevel: 9 })
      .toBuffer();
  }

  console.log("==> Generating individual PNG sizes...");
  const png16 = await makeSquareIcon(16, 0.02);
  const png32 = await makeSquareIcon(32, 0.02);
  const png48 = await makeSquareIcon(48, 0.03); // Google Search Recommended Multiple
  const png96 = await makeSquareIcon(96, 0.03);
  const png180 = await makeSquareIcon(180, 0.04); // Apple Touch Icon
  const png192 = await makeSquareIcon(192, 0.04); // Android PWA
  const png512 = await makeSquareIcon(512, 0.03); // High-res Master / PWA

  // Pack 16, 32, 48 into favicon.ico
  console.log("==> Packing multi-resolution favicon.ico (16, 32, 48)...");
  const icoBuffer = packPngsToIco([
    { width: 16, height: 16, buffer: png16 },
    { width: 32, height: 32, buffer: png32 },
    { width: 48, height: 48, buffer: png48 },
  ]);

  // Target directories
  const publicDir = path.resolve("public");
  const appDir = path.resolve("src/app");

  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
  if (!fs.existsSync(appDir)) fs.mkdirSync(appDir, { recursive: true });

  // Write to public/
  fs.writeFileSync(path.join(publicDir, "favicon.ico"), icoBuffer);
  fs.writeFileSync(path.join(publicDir, "favicon-16x16.png"), png16);
  fs.writeFileSync(path.join(publicDir, "favicon-32x32.png"), png32);
  fs.writeFileSync(path.join(publicDir, "favicon-48x48.png"), png48);
  fs.writeFileSync(path.join(publicDir, "favicon-96x96.png"), png96);
  fs.writeFileSync(path.join(publicDir, "apple-touch-icon.png"), png180);
  fs.writeFileSync(path.join(publicDir, "icon-192x192.png"), png192);
  fs.writeFileSync(path.join(publicDir, "icon-512x512.png"), png512);

  // Write Next.js App Router metadata files to src/app/
  fs.writeFileSync(path.join(appDir, "favicon.ico"), icoBuffer);
  fs.writeFileSync(path.join(appDir, "icon.png"), png512);
  fs.writeFileSync(path.join(appDir, "apple-icon.png"), png180);

  // Write site.webmanifest
  const manifest = {
    name: "ENIGMA Producciones",
    short_name: "ENIGMA",
    description: "Producción integral y técnica de eventos en Cartagena de Indias.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0a08",
    theme_color: "#0b0a08",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any maskable",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any maskable",
      },
    ],
  };
  fs.writeFileSync(path.join(publicDir, "site.webmanifest"), JSON.stringify(manifest, null, 2));

  console.log("==> All favicons, ICO, and manifest generated successfully!");
}

run().catch((err) => {
  console.error("Error generating favicons:", err);
  process.exit(1);
});
