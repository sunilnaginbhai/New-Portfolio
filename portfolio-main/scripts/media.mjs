import sharp from "sharp";
import { mkdir } from "node:fs/promises";

await mkdir("public/media",{recursive:true});
await sharp("public/assets/images/sunil-portrait.webp").resize(192).webp({quality:86}).toFile("public/media/sunil-patel.webp");
for(const theme of ["light","dark"]) {
  for(const width of [720,1440]) {
    await sharp("public/banner-"+theme+(theme==="light"?".jpg":".webp"))
      .resize(width).webp({quality:78}).toFile("public/media/meadow-"+theme+"-"+width+".webp");
  }
}
