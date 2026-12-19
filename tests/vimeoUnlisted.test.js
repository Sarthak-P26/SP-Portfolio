import test from 'node:test';
import assert from 'node:assert/strict';
import { videoEmbedUrl, playerUrl } from '../src/shared/projectVideo.js';

test('preserves Vimeo unlisted hashes in player links', () => {
  const embed = videoEmbedUrl('https://vimeo.com/123456789/abc123def0');
  assert.equal(embed, 'https://player.vimeo.com/video/123456789?h=abc123def0');
  assert.equal(new URL(playerUrl(embed)).searchParams.get('h'), 'abc123def0');
  assert.equal(videoEmbedUrl('https://player.vimeo.com/video/123456789?h=abc123def0'), embed);
});
