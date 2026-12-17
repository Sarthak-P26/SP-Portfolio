// Selects an image and creates compressed JPEG preview and thumbnail data in the browser.
import { useState } from 'react';
const MAX_FILE_SIZE = 10 * 1024 * 1024;
function makeJpeg(file, maxWidth, quality) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.onload = () => {
      const scale = Math.min(1, maxWidth / image.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);
      canvas.toBlob(blob => blob ? resolve({ blob, url: URL.createObjectURL(blob), dataUrl: canvas.toDataURL('image/jpeg', quality) }) : reject(new Error('Could not process this image.')), 'image/jpeg', quality);
    };
    image.onerror = () => { URL.revokeObjectURL(objectUrl); reject(new Error('Could not read this image. Try another file.')); };
    image.src = objectUrl;
  });
}
export default function ImagePicker({ label = 'Image', hint, error, onChange }) {
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function selectFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    setMessage('');
    if (!file) return;
    if (!file.type.startsWith('image/')) { setMessage('Choose an image file.'); return; }
    if (file.size > MAX_FILE_SIZE) { setMessage('That image is over 10 MB. Choose a smaller file.'); return; }
    setBusy(true);
    try {
      const full = await makeJpeg(file, 1400, 0.75);
      const thumb = await makeJpeg(file, 480, 0.75);
      setImage(current => { if (current) { URL.revokeObjectURL(current.previewUrl); URL.revokeObjectURL(current.thumbnailUrl); } return { previewUrl: full.url, thumbnailUrl: thumb.url, previewData: full.dataUrl, thumbnailData: thumb.dataUrl, fileSize: full.blob.size, name: file.name }; });
      onChange?.({ preview: full.dataUrl, thumbnail: thumb.dataUrl, fileSize: full.blob.size, name: file.name });
    } catch (processError) { setMessage(processError.message); }
    finally { setBusy(false); }
  }
  function removeImage() { if (image) { URL.revokeObjectURL(image.previewUrl); URL.revokeObjectURL(image.thumbnailUrl); } setImage(null); onChange?.(null); }
  return <div className="form-field"><span className="field-label">{label}</span>{hint && <small className="field-hint">{hint}</small>}{image && <div className="image-preview"><img src={image.previewUrl} alt="Selected preview" /><p>{image.name} · {(image.fileSize / 1024).toFixed(0)} KB JPEG</p></div>}<div className="button-row"><label className="file-button">{busy ? 'Processing…' : image ? 'Replace image' : 'Choose image'}<input type="file" accept="image/*" disabled={busy} onChange={selectFile} /></label>{image && <button type="button" className="secondary-action" onClick={removeImage}>Remove</button>}</div>{message && <small className="field-error">{message}</small>}{error && <small className="field-error">{error}</small>}</div>;
}
