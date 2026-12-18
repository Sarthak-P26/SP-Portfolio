// Checks gallery ordering and the data saved for project images.
import test from 'node:test';
import assert from 'node:assert/strict';
import { moveGalleryItem, cleanGallery } from '../src/shared/projectMedia.js';

test('moves images in both directions without changing the original list', () => {
  const images = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  assert.deepEqual(moveGalleryItem(images, 1, -1).map(item => item.id), ['b', 'a', 'c']);
  assert.deepEqual(moveGalleryItem(images, 1, 1).map(item => item.id), ['a', 'c', 'b']);
  assert.deepEqual(images.map(item => item.id), ['a', 'b', 'c']);
});

test('ignores moves outside the gallery', () => {
  const images = [{ id: 'a' }];
  assert.deepEqual(moveGalleryItem(images, 0, -1), images);
  assert.deepEqual(moveGalleryItem(images, 0, 1), images);
  assert.deepEqual(moveGalleryItem([], 0, 1), []);
});

test('removes empty slots and trims captions without changing order', () => {
  assert.deepEqual(cleanGallery([
    { id: 'a', image: 'data:a', caption: '  First  ' },
    { id: 'empty', image: '', caption: 'Unused' },
    { id: 'b', image: 'data:b' }
  ]), [
    { id: 'a', image: 'data:a', caption: 'First' },
    { id: 'b', image: 'data:b', caption: '' }
  ]);
  assert.deepEqual(cleanGallery([]), []);
});
