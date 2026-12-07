// İkon üretimi: icon.svg -> PNG dosyaları (bir kez çalıştırılır)
import sharp from "sharp";
import { readFileSync } from "fs";
import { join } from "path";

const svg = readFileSync(join(process.cwd(), "public", "icon.svg"));

async function generate() {
  // Standart ikonlar
  await sharp(svg).resize(192, 192).png().toFile(join(process.cwd(), "public", "icon-192.png"));
  await sharp(svg).resize(512, 512).png().toFile(join(process.cwd(), "public", "icon-512.png"));
  // Maskable: %80 güvenli alan içinde kalp
  const maskableSvg = svg.toString().replace(
    /<path([^/]*)\/>/,
    `<g transform="translate(51.2 51.2) scale(0.8)"><path$1/></g>`
  );
  await sharp(Buffer.from(maskableSvg))
    .resize(512, 512)
    .png()
    .toFile(join(process.cwd(), "public", "maskable-512.png"));
  // Apple dokunma ikonu (köşesiz)
  const flatSvg = svg.toString().replace('rx="112"', 'rx="0"');
  await sharp(Buffer.from(flatSvg))
    .resize(180, 180)
    .png()
    .toFile(join(process.cwd(), "public", "apple-touch-icon.png"));
  console.log("Icons generated.");
}

generate().catch((e) => {
  console.error(e);
  process.exit(1);
});
