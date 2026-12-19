// Converts supported hosted demo links into player URLs.
export function videoEmbedUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol)) return '';
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    let youtubeId = '';
    if (host === 'youtu.be') youtubeId = url.pathname.split('/')[1] || '';
    if (['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)) {
      youtubeId = url.searchParams.get('v') || '';
      if (!youtubeId && /^\/(shorts|embed)\//.test(url.pathname)) youtubeId = url.pathname.split('/')[2] || '';
    }
    if (/^[a-zA-Z0-9_-]{11}$/.test(youtubeId)) return `https://www.youtube-nocookie.com/embed/${youtubeId}`;
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const match = url.pathname.match(/^\/(?:video\/)?(\d+)(?:\/([a-zA-Z0-9]+))?\/?$/);
      const hash = url.searchParams.get('h') || match?.[2];
      if (match) return `https://player.vimeo.com/video/${match[1]}${hash ? `?h=${encodeURIComponent(hash)}` : ''}`;
    }
    if (host === 'drive.google.com') {
      const id = url.pathname.match(/^\/file\/d\/([\w-]+)/)?.[1] || url.searchParams.get('id');
      if (id && /^[\w-]+$/.test(id)) return `https://drive.google.com/file/d/${id}/preview`;
    }
  } catch { return ''; }
  return '';
}

export function directVideoUrl(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && /\.mp4$/i.test(url.pathname) ? url.href : '';
  } catch { return ''; }
}

export function playerUrl(embed, play = false) {
  if (!embed || embed.startsWith('https://drive.google.com/')) return embed;
  const url = new URL(embed);
  url.searchParams.set('autoplay', play ? '1' : '0');
  url.searchParams.set('controls', '1');
  if (url.hostname.includes('youtube')) {
    url.searchParams.set('playsinline', '1');
  }
  return url.href;
}
