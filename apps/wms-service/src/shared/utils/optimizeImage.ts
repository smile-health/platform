import sharp from "sharp";

/**
 * Optimizes an image buffer efficiently without noticeable quality loss.
 * - Converts to WebP (lossy ~quality 85)
 * - Removes EXIF metadata
 * - Resizes large images (> 3500px width)
 *
 * Bisa disetel lewat env untuk mengukur kurva ukuran/latensi tanpa deploy ulang.
 * Default-nya sama dengan nilai yang dipakai sebelumnya, kecuali effort.
 */
const MAX_WIDTH = Number(process.env.MANIFEST_MAX_WIDTH) || 3500;
const QUALITY = Number(process.env.MANIFEST_WEBP_QUALITY) || 85;
// effort 6 -> 4 (default libwebp). Tingkat 6 kira-kira dua kali lipat waktu
// encode dibanding 4, tapi hanya menghemat ~2-3% ukuran file.
const EFFORT = Number(process.env.MANIFEST_WEBP_EFFORT) || 4;

export async function optimizeImage(buffer: Buffer): Promise<Buffer> {
  // Dulu ada sharp(buffer).metadata() terpisah untuk memutuskan perlu resize
  // atau tidak. withoutEnlargement sudah menjamin gambar yang lebih sempit dari
  // MAX_WIDTH tidak diperbesar, jadi cek itu mubazir dan hanya menambah satu
  // instance sharp plus satu kali parse header atas buffer yang sama.
  return sharp(buffer)
    .rotate() // fix EXIF orientation
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .toFormat("webp", {
      quality: QUALITY,
      effort: EFFORT,
      smartSubsample: true, // better color accuracy for photos
    })
    .toBuffer();
}
