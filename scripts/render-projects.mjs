// Render exact page regions in the coordinates of the two supplied layouts.
// Requires Poppler (pdftoppm). The generated WebP files are checked in.
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import sharp from "sharp";
const dir = "public/projects/";
mkdirSync("tmp/pdfs", { recursive: true });
async function page(pdf, num, height, regions) {
  const file = "tmp/pdfs/" + pdf + num;
  execFileSync("pdftoppm", [
    "-scale-to",
    String(height * 2),
    "-f",
    String(num),
    "-l",
    String(num),
    "-singlefile",
    "-png",
    dir + pdf + ".pdf",
    file,
  ]);
  const source = sharp(file + ".png");
  for (const [name, x, y, w, h, width] of regions) {
    await source
      .clone()
      .extract({ left: x * 2, top: y * 2, width: w * 2, height: h * 2 })
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 92, smartSubsample: true })
      .toFile(dir + name + ".webp");
  }
}
await page("sv-botanica", 1, 1650, [
  ["entrance", 0, 257, 810, 471, 1620],
  ["gate", 0, 409, 1165, 320, 2000],
  ["location", 0, 825, 1165, 489, 2100],
]);
await page("sv-botanica", 2, 1650, [
  ["botanica-plan", 0, 0, 1165, 1650, 2330],
  ["botanica-preview", 31, 137, 1104, 962, 820],
  ["botanica-park", 556, 399, 389, 391, 778],
  ["botanica-streets", 186, 428, 767, 426, 1534],
]);
await page("hyde-park", 1, 1800, [
  ["hyde-plan", 38, 38, 1333, 1601, 2666],
  ["hyde-preview", 336, 272, 620, 1354, 720],
  ["hyde-streets", 444, 1020, 437, 288, 874],
  ["hyde-commercial", 342, 274, 445, 243, 890],
  ["hyde-areas", 995, 524, 340, 1100, 680],
]);
