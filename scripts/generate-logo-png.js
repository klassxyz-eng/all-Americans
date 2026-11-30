/**
 * Generates public/logo.png from public/logo.jpg with the dark background
 * made transparent. Run: node scripts/generate-logo-png.js
 */
const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

const ROOT = path.join(__dirname, "..");
const JPG_PATH = path.join(ROOT, "public", "logo.jpg");
const PNG_PATH = path.join(ROOT, "public", "logo.png");

// Pixels with luminance below this (0–255) become transparent (background).
// Higher value removes shadow/halo around the logo; gold/white logo stays opaque.
const DARK_THRESHOLD = 155;

async function main() {
  if (!fs.existsSync(JPG_PATH)) {
    console.error("Missing public/logo.jpg");
    process.exit(1);
  }

  const { data, info } = await sharp(JPG_PATH)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const out = Buffer.alloc(width * height * 4);
  let i = 0;
  let j = 0;
  while (i < data.length) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const luminance = r * 0.299 + g * 0.587 + b * 0.114;
    const isBackground = luminance < DARK_THRESHOLD;
    out[j] = r;
    out[j + 1] = g;
    out[j + 2] = b;
    out[j + 3] = isBackground ? 0 : 255;
    i += channels;
    j += 4;
  }

  await sharp(out, {
    raw: { width, height, channels: 4 },
  })
    .png()
    .toFile(PNG_PATH);

  console.log("Written:", PNG_PATH);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
