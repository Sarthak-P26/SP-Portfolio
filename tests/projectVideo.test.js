// Checks supported project demo video links.
import test from 'node:test';
import assert from 'node:assert/strict';
import { directVideoUrl, playerUrl, videoEmbedUrl } from '../src/shared/projectVideo.js';

test('supports YouTube watch, short and shared links', () => {
  const id = 'J2fol8eWo64';
  for (const url of [
    `https://www.youtube.com/watch?v=${id}&t=5`,
    `https://youtu.be/${id}`,
    `https://youtube.com/shorts/${id}`
  ]) assert.equal(videoEmbedUrl(url), `https://www.youtube-nocookie.com/embed/${id}`);
});

test('embeds shared Drive files and configures hosted player controls', () => {
  const drive = 'https://drive.google.com/file/d/abc_123-xyz/view?usp=sharing';
  assert.equal(videoEmbedUrl(drive), 'https://drive.google.com/file/d/abc_123-xyz/preview');
  assert.equal(videoEmbedUrl('https://drive.google.com/open?id=abc_123'), 'https://drive.google.com/file/d/abc_123/preview');
  assert.equal(playerUrl(videoEmbedUrl(drive)), videoEmbedUrl(drive));
  const youtube = new URL(playerUrl(videoEmbedUrl('https://youtu.be/J2fol8eWo64')));
  assert.equal(youtube.searchParams.get('controls'), '1');
  assert.equal(youtube.searchParams.get('autoplay'), '0');
  assert.equal(new URL(playerUrl(videoEmbedUrl('https://youtu.be/J2fol8eWo64'), true)).searchParams.get('autoplay'), '1');
  assert.equal(directVideoUrl('https://example.com/demo.mp4?x=1'), 'https://example.com/demo.mp4?x=1');
  assert.equal(directVideoUrl('javascript:alert(1)'), '');
});

test('supports Vimeo and leaves other links as external links', () => {
  assert.equal(videoEmbedUrl('https://vimeo.com/123456789'), 'https://player.vimeo.com/video/123456789');
  assert.equal(videoEmbedUrl('https://example.com/demo.mp4'), '');
  assert.equal(videoEmbedUrl('not a URL'), '');
  assert.equal(videoEmbedUrl(''), '');
});
