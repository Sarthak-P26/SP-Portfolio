export const PHOTO_LIMIT = 10 * 1024 * 1024;
export const PHOTO_MAX_SIDE = 2400;
export const HERO_MAX_BYTES = 3 * 1024 * 1024;

export function photoDecision({ kind, type, size, width, height }) {
  const web = ['image/jpeg', 'image/png', 'image/webp'];
  const allowed = kind === 'hero' ? ['image/png', 'image/webp'] : web;
  const original = size <= HERO_MAX_BYTES && allowed.includes(type);
  const scale = original ? 1 : Math.min(1, PHOTO_MAX_SIDE / Math.max(width, height));
  return { original, scale, outputType: 'image/webp' };
}

// The encoder returns a Blob. Some browsers return PNG when asked for WebP.
export async function encodeHeroWithinLimit(width, height, encoder) {
  const longest = Math.max(width, height);
  if (!(width > 0 && height > 0)) throw new Error('Image dimensions are invalid.');
  const first = Math.min(longest, PHOTO_MAX_SIDE);
  const sides = [...new Set([first, ...[2000, 1600, 1200].filter(side => side < first)])];
  let webpAvailable = true;
  for (const side of sides) {
    const w = Math.max(1, Math.round(width * side / longest));
    const h = Math.max(1, Math.round(height * side / longest));
    if (webpAvailable) {
      for (const quality of [1, 0.95]) {
        let blob;
        try { blob = await encoder(w, h, 'image/webp', quality); }
        catch { webpAvailable = false; break; }
        if (blob?.type !== 'image/webp') { webpAvailable = false; break; }
        if (blob.size <= HERO_MAX_BYTES) return { blob, width: w, height: h, side, format: 'WebP', quality };
      }
    }
    if (!webpAvailable) {
      const blob = await encoder(w, h, 'image/png');
      if (blob?.type !== 'image/png') throw new Error('PNG encoding is unavailable.');
      if (blob.size <= HERO_MAX_BYTES) return { blob, width: w, height: h, side, format: 'PNG' };
    }
  }
  throw new Error('Could not fit the hero cutout within 3 MB without exceeding the size limit.');
}

export function heroEncodingLabel(encoding) {
  if (!encoding) return '';
  const format = encoding.format === 'WebP' && encoding.quality === 1 ? 'lossless WebP' :
    encoding.format === 'WebP' ? 'WebP quality 0.95' : 'lossless PNG';
  return `${encoding.downscaled ? 'Downscaled to' : 'Stored at'} ${encoding.side}px, ${format}, ${(encoding.bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function photoQuality(width, height) {
  const side = Math.max(width, height);
  return side >= 1600 ? 'Excellent' : side >= 1000 ? 'Good' : 'Low';
}

function readData(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the image.'));
    reader.readAsDataURL(blob);
  });
}

function decodeImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => resolve({ image, release: () => URL.revokeObjectURL(url) });
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not decode this image.')); };
    // Modern browsers apply EXIF orientation when decoding an image element.
    image.src = url;
  });
}

function resizeCanvas(source, width, height, targetWidth, targetHeight) {
  let current = source, w = width, h = height;
  while (w !== targetWidth || h !== targetHeight) {
    const nextW = Math.max(targetWidth, Math.floor(w / 2));
    const nextH = Math.max(targetHeight, Math.floor(h / 2));
    const canvas = document.createElement('canvas');
    canvas.width = nextW; canvas.height = nextH;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image processing is unavailable.');
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(current, 0, 0, nextW, nextH);
    current = canvas; w = nextW; h = nextH;
  }
  return current;
}

function encode(canvas, type, quality) {
  return new Promise((resolve, reject) => canvas.toBlob(blob => {
    if (!blob || blob.type !== type) reject(new Error('This browser cannot encode the requested image format.'));
    else resolve(blob);
  }, type, quality));
}

function encodeCanvas(canvas, type, quality) {
  return new Promise((resolve, reject) => canvas.toBlob(blob => {
    if (blob) resolve(blob);
    else reject(new Error('Could not encode the image.'));
  }, type, quality));
}

export async function preparePortfolioPhoto(file, kind) {
  if (kind === 'hero' ? !file.type.startsWith('image/') : !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error(kind === 'hero' ? 'Choose an image for the hero cutout.' : 'Choose a JPEG, PNG or WebP image.');
  }
  if (kind === 'hero' && file.type === 'image/jpeg') throw new Error('Choose a transparent PNG or WebP for the hero cutout.');
  if (file.size > PHOTO_LIMIT) throw new Error('Image exceeds the 10 MB limit.');
  const { image, release } = await decodeImage(file);
  try {
    const width = image.naturalWidth, height = image.naturalHeight;
    if (!width || !height) throw new Error('Image dimensions are invalid.');
    const decision = photoDecision({ kind, type: file.type, size: file.size, width, height });
    const w = Math.max(1, Math.round(width * decision.scale)), h = Math.max(1, Math.round(height * decision.scale));
    let stored = file, finalWidth = w, finalHeight = h, heroEncoding;
    if (!decision.original) {
      if (kind === 'hero') {
        const result = await encodeHeroWithinLimit(width, height, (targetW, targetH, type, quality) => {
          const source = resizeCanvas(image, width, height, targetW, targetH);
          const canvas = document.createElement('canvas');
          canvas.width = targetW; canvas.height = targetH;
          const context = canvas.getContext('2d');
          if (!context) throw new Error('Image processing is unavailable.');
          context.drawImage(source, 0, 0, targetW, targetH);
          return encodeCanvas(canvas, type, quality);
        });
        stored = result.blob; finalWidth = result.width; finalHeight = result.height;
        heroEncoding = { side: result.side, format: result.format, quality: result.quality ?? null, bytes: stored.size,
          downscaled: result.side < Math.max(width, height) };
      } else {
        const canvas = resizeCanvas(image, width, height, w, h);
        stored = await encode(canvas, decision.outputType, 0.95);
      }
    }
    const factor = Math.min(1, 480 / Math.max(finalWidth, finalHeight));
    const tw = Math.max(1, Math.round(finalWidth * factor)), th = Math.max(1, Math.round(finalHeight * factor));
    const thumbCanvas = resizeCanvas(image, width, height, tw, th);
    // Ensure a canvas exists even when the source is already thumbnail-sized.
    const canvas = document.createElement('canvas');
    canvas.width = tw;
    canvas.height = th;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image processing is unavailable.');
    context.imageSmoothingQuality = 'high';
    context.drawImage(thumbCanvas, 0, 0, canvas.width, canvas.height);
    const thumbnail = await encode(canvas, 'image/webp', 0.85);
    return { preview: await readData(stored), thumbnail: await readData(thumbnail),
      fullWidth: finalWidth, fullHeight: finalHeight, fileSize: stored.size, format: stored.type,
      name: file.name, original: decision.original, downscaled: Math.max(finalWidth, finalHeight) < Math.max(width, height), heroEncoding };
  } finally { release(); }
}
