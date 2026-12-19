// Show the provider's player or the native video without starting playback.
import { useEffect, useState } from 'react';
import { FaExternalLinkAlt, FaVideo } from 'react-icons/fa';
import { directVideoUrl, playerUrl, videoEmbedUrl } from './projectVideo.js';

export default function ProjectVideo({ file, url }) {
  const [smallScreen, setSmallScreen] = useState(() => window.matchMedia('(max-width: 700px)').matches);
  useEffect(() => {
    const screen = window.matchMedia('(max-width: 700px)');
    const update = () => setSmallScreen(screen.matches);
    screen.addEventListener('change', update);
    update();
    return () => screen.removeEventListener('change', update);
  }, []);
  const embed = videoEmbedUrl(url);
  const nativeSource = file?.data || directVideoUrl(url);
  const driveOnPhone = smallScreen && embed.startsWith('https://drive.google.com/');
  if (!file?.data && !url) return null;

  return <section className="presentation-section project-demo-video">
    <div className="video-section-heading">
      <span className="video-heading-icon"><FaVideo aria-hidden="true" /></span>
      <div><h3>Demo video</h3><p>Play the project demonstration.</p></div>
    </div>
    {nativeSource ? <div className="video-stage">
      <video controls playsInline preload="metadata" src={nativeSource} />
    </div> : driveOnPhone ? <div className="phone-drive-video">
      <p>Google Drive displays its video controls in its own viewer on phones.</p>
      <a href={url} target="_blank" rel="noreferrer">
        <FaVideo aria-hidden="true" /> Open video in Drive <FaExternalLinkAlt aria-hidden="true" />
      </a>
    </div> : embed ? <div className="video-stage">
      <iframe title="Project demo video" src={playerUrl(embed, false)}
        referrerPolicy="strict-origin-when-cross-origin"
        allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
    </div> : <p>This video link does not support playback here.</p>}
  </section>;
}
