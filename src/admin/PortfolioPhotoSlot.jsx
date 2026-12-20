import React, { useEffect, useRef, useState } from 'react';
import { Button, Icon } from './dashboard/primitives.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import { heroEncodingLabel, preparePortfolioPhoto } from './photoProcessing.js';

export default function PortfolioPhotoSlot({ kind, image, thumbnail, storage, encoding, onChange }) {
  const hero = kind === 'hero';
  const input = useRef(null);
  const [stats, setStats] = useState(null);
  const [thumbStats, setThumbStats] = useState(null);
  const [fileName, setFileName] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [remove, setRemove] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  useEffect(() => {
    let active = true;
    function load(source, setter) {
      setter(null);
      if (!source) return;
      const img = new Image();
      img.onload = () => {
        const encoded = source.split(',')[1] || '';
        const bytes = Math.floor(encoded.length * 3 / 4) - (encoded.endsWith('==') ? 2 : encoded.endsWith('=') ? 1 : 0);
        if (active) setter({ width: img.naturalWidth, height: img.naturalHeight, bytes,
          format: source.match(/^data:image\/([^;,]+)/)?.[1]?.toUpperCase() || 'Image' });
      };
      img.onerror = () => { if (active) setMessage('Could not preview the saved image.'); };
      img.src = source;
    }
    load(image, setStats); load(thumbnail, setThumbStats);
    return () => { active = false; };
  }, [image, thumbnail]);
  async function choose(file) {
    if (!file || busy) return;
    setBusy(true); setMessage('');
    try {
      const result = await preparePortfolioPhoto(file, kind);
      if (await onChange(result)) {
        setFileName(file.name);
        setMessage(result.heroEncoding ? heroEncodingLabel(result.heroEncoding) : result.original ? 'Stored at original quality' :
          result.downscaled ? 'Downscaled to 2400px, high quality' : 'Re-encoded at high quality');
      } else setMessage('Could not save the image. The previous image remains.');
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  const title = hero ? 'Hero cutout' : 'Profile photo';
  return <section className="about-photo-slot">
    <div className="about-photo-content">
      <button type="button" disabled={busy} aria-label={`${image ? 'Replace' : 'Upload'} ${title}`}
        className={`about-photo-frame ${hero ? 'is-hero' : 'is-profile'} ${!image ? 'is-empty' : ''} ${dragOver ? 'is-dragging' : ''}`}
        onClick={() => input.current?.click()}
        onDragOver={event => { event.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={event => { event.preventDefault(); setDragOver(false); void choose(event.dataTransfer.files[0]); }}>
        {image ? <img src={image} alt={title} /> :
          <span><Icon name="upload" />{hero ? 'Add your hero cutout.' : 'Add your photo.'} JPG, PNG or WebP, up to 3 MB, 1600px or larger looks best.</span>}
      </button>
      <div className="about-photo-info">
        <h3>{title}</h3>
        {stats && <dl className="about-photo-stats">
          <div><dt>Dimensions</dt><dd>{stats.width} × {stats.height}</dd></div>
          <div><dt>Format</dt><dd>{stats.format}</dd></div>
          <div><dt>Size</dt><dd>{(stats.bytes / 1024).toFixed(1)} KB</dd></div>
        </dl>}
        {thumbStats && <p>Thumbnail {thumbStats.width} × {thumbStats.height} · {(thumbStats.bytes / 1024).toFixed(1)} KB</p>}
        {fileName && <p>{fileName}</p>}
        {image && hero && stats && Math.max(stats.width, stats.height) < 1000 &&
          <p>Small for a hero image. Use 1200px or larger for sharp results.</p>}
        {image && encoding && <p>{heroEncodingLabel(encoding)}</p>}
        {image && !encoding && storage === 'original' && <p>Stored at original quality</p>}
        <input ref={input} type="file" accept={hero ? 'image/*' : 'image/jpeg,image/png,image/webp'} hidden
          onChange={event => { const file = event.target.files[0]; event.target.value = ''; void choose(file); }} />
        <div className="about-actions">
          <Button disabled={busy} onClick={() => input.current?.click()}>{busy ? 'Processing…' : image ? 'Replace' : 'Choose image'}</Button>
          {image && <Button variant="ghost" className="about-danger" onClick={() => setRemove(true)}>Remove</Button>}
        </div>
      </div>
    </div>
    {message && <p role="status">{message}</p>}
    {remove && <ConfirmDialog className="about-confirm" title="Remove this image?" onCancel={() => setRemove(false)}
      onConfirm={() => { setRemove(false); void onChange(null); }} />}
  </section>;
}
