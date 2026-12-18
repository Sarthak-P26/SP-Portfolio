// Selects, resizes, and previews images using photo, screenshot, or logo presets.
import { useEffect, useState } from 'react';
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const presets = {
  photo: { maxWidth: 1400, maxHeight: Infinity, quality: 0.85, thumbnailWidth: 480, thumbnailHeight: Infinity },
  screenshot: { maxWidth: 1800, maxHeight: Infinity, quality: 0.92, thumbnailWidth: 480, thumbnailHeight: Infinity },
  logo: { maxWidth: 256, maxHeight: Infinity, quality: 0.95, thumbnailWidth: 256, thumbnailHeight: Infinity }
};
function dataSize(dataUrl) {
  const data = dataUrl.split(',', 2)[1] || '';
  return dataUrl.includes(';base64') ? Math.floor(data.length * 3 / 4) - (data.endsWith('==') ? 2 : data.endsWith('=') ? 1 : 0) : new TextEncoder().encode(decodeURIComponent(data)).length;
}
function dimensions(url) {
  return new Promise(resolve => { const img = new Image(); img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight }); img.onerror = () => resolve({ width: 0, height: 0 }); img.src = url; });
}
function makeWebImage(file, maxWidth, maxHeight, quality) {
  return new Promise((resolve, reject) => {
    const image = new Image(); const objectUrl = URL.createObjectURL(file);
    image.onload = () => {
      const scale = Math.min(1, maxWidth / image.width, maxHeight / image.height);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale)); canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);
      canvas.toBlob(blob => {
        if (!blob) { reject(new Error('Could not process this image.')); return; }
        const mime = blob.type === 'image/webp' ? 'image/webp' : 'image/png';
        const dataUrl = canvas.toDataURL(mime, quality);
        resolve({ blob, url: URL.createObjectURL(blob), dataUrl, mime, width: canvas.width, height: canvas.height });
      }, 'image/webp', quality);
    };
    image.onerror = () => { URL.revokeObjectURL(objectUrl); reject(new Error('Could not read this image. Try another file.')); };
    image.src = objectUrl;
  });
}

export async function prepareScreenshot(file) {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
  if (file.size > MAX_FILE_SIZE) throw new Error('Each image must be 10 MB or smaller.');
  const image = await makeWebImage(file, presets.screenshot.maxWidth, presets.screenshot.maxHeight, presets.screenshot.quality);
  URL.revokeObjectURL(image.url);
  return image.dataUrl;
}
export default function ImagePicker({ label = 'Image', hint, error, initialImage, initialThumbnail, onChange, onBusyChange, kind = 'photo', maxHeight, maxWidth, showThumbnail = true }) {
  const preset = presets[kind] || presets.photo;
  const fullMaxWidth = maxWidth ?? preset.maxWidth;
  const fullMaxHeight = maxHeight ?? preset.maxHeight;
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    if (!initialImage) { setImage(null); return () => { active = false; }; }
    Promise.all([dimensions(initialImage), showThumbnail ? dimensions(initialThumbnail || initialImage) : Promise.resolve(null)]).then(([fullDim, thumbDim]) => {
      if (active) setImage({ previewUrl: initialImage, thumbnailUrl: initialThumbnail || initialImage, fullSize: dataSize(initialImage), thumbSize: initialThumbnail ? dataSize(initialThumbnail) : 0, fullDim, thumbDim, format: initialImage.match(/^data:([^;]+)/)?.[1] || 'image/unknown', name: 'Current image' });
    });
    return () => { active = false; };
  }, [initialImage, initialThumbnail, showThumbnail]);
  async function selectFile(event) {
    const file = event.target.files?.[0]; event.target.value = ''; setMessage('');
    if (!file) return;
    if (!file.type.startsWith('image/')) { setMessage('Choose an image file.'); return; }
    if (file.size > MAX_FILE_SIZE) { setMessage('That image is over 10 MB. Choose a smaller file.'); return; }
    setBusy(true); onBusyChange?.(true);
    try {
      const full = await makeWebImage(file, fullMaxWidth, fullMaxHeight, preset.quality);
      const thumb = showThumbnail ? await makeWebImage(file, preset.thumbnailWidth, preset.thumbnailHeight, 0.8) : null;
      setImage(current => { if (current?.previewUrl?.startsWith('blob:')) URL.revokeObjectURL(current.previewUrl); if (current?.thumbnailUrl?.startsWith('blob:') && current.thumbnailUrl !== current.previewUrl) URL.revokeObjectURL(current.thumbnailUrl); return { previewUrl: full.url, thumbnailUrl: thumb?.url || full.url, fullSize: full.blob.size, thumbSize: thumb?.blob.size || 0, fullDim: { width: full.width, height: full.height }, thumbDim: thumb ? { width: thumb.width, height: thumb.height } : null, format: full.mime, name: file.name }; });
      onChange?.({ preview: full.dataUrl, thumbnail: thumb?.dataUrl, fullWidth: full.width, fullHeight: full.height, thumbnailWidth: thumb?.width, thumbnailHeight: thumb?.height, fileSize: full.blob.size, format: full.mime, name: file.name });
    } catch (issue) { setMessage(issue.message); }
    finally { setBusy(false); onBusyChange?.(false); }
  }
  function removeImage() { if (image?.previewUrl?.startsWith('blob:')) URL.revokeObjectURL(image.previewUrl); if (image?.thumbnailUrl?.startsWith('blob:')) URL.revokeObjectURL(image.thumbnailUrl); setImage(null); onChange?.(null); }
  return <div className="form-field"><span className="field-label">{label}</span>{hint && <small className="field-hint">{hint}</small>}{image && <div className="image-preview"><img src={image.previewUrl} alt="Selected preview" /><p>Full: {image.fullDim.width}x{image.fullDim.height}, {(image.fullSize / 1024).toFixed(1)} KB{showThumbnail && image.thumbDim && <> · Thumbnail: {image.thumbDim.width}x{image.thumbDim.height}, {(image.thumbSize / 1024).toFixed(1)} KB</>}</p><small>{image.name} · {image.format.replace('image/', '').toUpperCase()}</small></div>}<div className="button-row"><label className="file-button">{busy ? 'Processing…' : image ? 'Replace image' : 'Choose image'}<input type="file" accept="image/*" disabled={busy} onChange={selectFile} /></label>{image && <button type="button" className="secondary-action" onClick={removeImage}>Remove</button>}</div>{message && <small className="field-error">{message}</small>}{error && <small className="field-error">{error}</small>}</div>;
}
