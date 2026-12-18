import sharp from "sharp";

// Preserve the full-resolution originals for reports and the game. The portfolio
// only needs web-sized derivatives for these decorative previews.
for (const [name, source, width] of [
  ["midnight-icon", "midnight-alibi/assets/icon-512.png", 112],
  ["book", "midnight-alibi/assets/book-cover.webp", 460],
  ["manor", "midnight-alibi/assets/manor-night.webp", 1120],
  ["kitchen", "brand/vulpen-3d.jpg", 1200],
  ["plan", "brand/vulpen-plan.jpg", 1200],
  ["dashboard", "brand/foxtrail-dashboard.webp", 1280],
  ["vulpen-icon", "brand/vulpen-design-640.webp", 144],
]) {
  await sharp("public/" + source).resize({ width, withoutEnlargement: true })
    .webp({ quality: name === "dashboard" ? 86 : 80 }).toFile("public/brand/" + name + ".webp");
}
