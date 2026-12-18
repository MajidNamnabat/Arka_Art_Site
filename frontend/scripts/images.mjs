import sharp from "sharp";
import { mkdir } from "node:fs/promises";
await mkdir("public/images/thumb", { recursive: true });
for (let i = 0; i < 13; i++) {
  for (const width of i > 0 && i < 4 ? [224, 384, 416] : [224, 384]) {
    await sharp("public/images/" + i + ".webp")
      .resize(width)
      .webp({ quality: 79 })
      .toFile("public/images/thumb/" + i + "-" + width + ".webp");
  }
}
