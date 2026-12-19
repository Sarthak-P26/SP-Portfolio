// Optional demo video player shared by project previews and the portfolio.
import { useRef, useState } from 'react';
import { FaExternalLinkAlt, FaVideo } from 'react-icons/fa';
import { directVideoUrl, playerUrl, videoEmbedUrl } from './projectVideo.js';

export default function ProjectVideo({ file, url, poster }) {
  const player = useRef(null);
  const [volume, setVolume] = useState(0.7);
  const [muted, setMuted] = useState(false);
  const embed = videoEmbedUrl(url);
  const nativeSource = file?.data || directVideoUrl(url);
  if (!file?.data && !url) return null;
  function changeVolume(value) {
    const video = player.current;
    if (!video) return;
    video.volume = value;
    video.muted = value === 0;
    setVolume(value);
    setMuted(value === 0);
  }
  function toggleMute() {
    if (!player.current) return;
    player.current.muted = !player.current.muted;
    if (!player.current.muted && player.current.volume === 0) player.current.volume = 0.7;
    setVolume(player.current.volume);
    setMuted(player.current.muted);
  }
  return <section className="presentation-section project-demo-video">
    <div className="video-section-heading"><span className="video-heading-icon"><FaVideo aria-hidden="true" /></span>
      <div><h3>Demo video</h3><p>{nativeSource || embed ? 'Use the player controls for playback, sound and seeking.' : 'This host does not support an inline player here.'}</p></div>
    </div>
    <div className="video-stage">
      {nativeSource ? <video ref={player} controls playsInline preload="none" poster={poster || undefined} src={nativeSource}
        onVolumeChange={event => { setVolume(event.currentTarget.volume); setMuted(event.currentTarget.muted); }} /> :
        embed ? <iframe title="Project demo video" src={playerUrl(embed)}
          loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen /> :
          <div className="video-cover" style={poster ? { backgroundImage: `linear-gradient(#10182770, #101827a0), url("${poster}")` } : undefined}>
            <a className="video-play-button" href={url} target="_blank" rel="noreferrer"><FaExternalLinkAlt aria-hidden="true" /> Open demo video</a>
          </div>}
    </div>
    {nativeSource && <div className="video-volume-controls">
      <button type="button" className="secondary-action" onClick={toggleMute}>{muted ? 'Unmute' : 'Mute'}</button>
      <label>Volume <input type="range" min="0" max="1" step="0.05" value={muted ? 0 : volume}
        onChange={event => changeVolume(Number(event.target.value))} /></label>
    </div>}
    {url && (nativeSource || embed) && <a className="video-source-link" href={url} target="_blank" rel="noreferrer">Open hosted video <FaExternalLinkAlt aria-hidden="true" /></a>}
  </section>;
}
