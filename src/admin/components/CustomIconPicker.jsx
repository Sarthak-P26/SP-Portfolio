// Accepts normal raster images or SVG icons and prepares a compact data URL.
import { useState } from 'react';
function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read this icon. Try another file.'));
    reader.readAsDataURL(file);
  });
}
function resizeToWebp(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.onload = () => {
      const scale = Math.min(1, 128 / image.width, 128 / image.height);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);
      function finish(blob) {
        if (!blob) { reject(new Error('Browser could not resize this raster image.')); return; }
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Could not process this icon.'));
        reader.readAsDataURL(blob);
      }
      canvas.toBlob(blob => {
        if (blob?.type === 'image/webp') finish(blob);
        else canvas.toBlob(finish, 'image/png');
      }, 'image/webp', 0.8);
    };
    image.onerror = () => { URL.revokeObjectURL(objectUrl); reject(new Error('Could not read this icon. Try another file.')); };
    image.src = objectUrl;
  });
}
export default function CustomIconPicker({ value, onChange }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function chooseFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    setError('');
    if (!file) return;
    const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    const ascii = String.fromCharCode(...header);
    const isSvg = file.type === 'image/svg+xml' || /^\s*<svg[\s>]/i.test(await file.slice(0, 512).text());
    const isPng = file.type === 'image/png' || (header[0] === 0x89 && ascii.slice(1, 4) === 'PNG');
    const isJpeg = file.type === 'image/jpeg' || (header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff);
    const isGif = file.type === 'image/gif' || ascii.startsWith('GIF8');
    const isWebp = file.type === 'image/webp' || (ascii.slice(0, 4) === 'RIFF' && ascii.slice(8, 12) === 'WEBP');
    const acceptedMime = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    const isRaster = isPng || isJpeg || isGif || isWebp || acceptedMime.includes(file.type) || (file.type.startsWith('image/') && ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type));
    if (!isSvg && !isRaster) { setError('Rejected: file content is not a supported JPEG, PNG, WebP, GIF, or SVG image.'); return; }
    if (isSvg && file.size > 200 * 1024) { setError('Rejected: SVG icons must be 200 KB or smaller.'); return; }
    if (isRaster && file.size > 5 * 1024 * 1024) { setError('Rejected: raster icons must be 5 MB or smaller.'); return; }
    setBusy(true);
    try { onChange(isSvg ? await readAsDataUrl(file) : await resizeToWebp(file)); }
    catch (issue) { setError(`Rejected: ${issue.message}`); }
    finally { setBusy(false); }
  }
  return <div className="form-field"><span className="field-label">Custom icon (optional)</span>{value && <div className="custom-icon-preview"><img src={value} alt="Custom link icon preview" /><div className="button-row"><label className="file-button">Replace<input type="file" accept="image/*,.svg" disabled={busy} onChange={chooseFile} /></label><button type="button" className="secondary-action" onClick={() => onChange('')}>Remove</button></div></div>}{!value && <label className="file-button">{busy ? 'Processing…' : 'Upload icon'}<input type="file" accept="image/*,.svg" disabled={busy} onChange={chooseFile} /></label>}<small className="field-hint">Raster images up to 5 MB are resized to 128 px WebP (PNG fallback); SVG is kept as uploaded, up to 200 KB.</small>{error && <small className="field-error">{error}</small>}</div>;
}
