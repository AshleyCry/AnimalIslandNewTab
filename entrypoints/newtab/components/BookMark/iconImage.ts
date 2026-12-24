export const ICON_SIZE = 128;
export const ICON_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
];

export function validCustomIcon(value: unknown): value is string {
  // Only accept the local raster format produced below, including on JSON import.
  return (
    typeof value === "string" &&
    value.length < 100_000 &&
    /^data:image\/(?:webp|png);base64,[a-zA-Z0-9+/]+=*$/.test(value)
  );
}

async function decode(blob: Blob) {
  const src = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = src;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight)
      throw new Error("Empty icon");
    return image;
  } finally {
    URL.revokeObjectURL(src);
  }
}

export async function measureIcon(blob: Blob) {
  const image = await decode(blob);
  // Reserve the highest score for a decodable vector, regardless of its viewBox.
  return blob.type.split(";")[0] === "image/svg+xml"
    ? Number.MAX_SAFE_INTEGER
    : Math.min(image.naturalWidth, image.naturalHeight);
}

export async function prepareCustomIcon(file: File) {
  if (!ICON_TYPES.includes(file.type) || file.size > 5 * 1024 * 1024)
    throw new Error("Unsupported image");
  const image = await decode(file);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = ICON_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const scale = ICON_SIZE / Math.max(image.naturalWidth, image.naturalHeight);
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    image,
    (ICON_SIZE - width) / 2,
    (ICON_SIZE - height) / 2,
    width,
    height,
  );
  const data = canvas.toDataURL("image/webp", 0.95);
  if (!validCustomIcon(data)) throw new Error("Invalid icon");
  return data;
}
