// Images and their aliases, downloadable files, and rich text.
import assert from 'node:assert/strict';
import { imageVariation, type BinaryFile, type Image, type ImageVariation, type RichText } from '@exponentialcms/datatypes';
import { show } from '../_mock/site.js';

const image: Image = {
  url: '/var/site/storage/images/harbour-medium.jpg', width: 600, height: 400, mimeType: 'image/jpeg', alt: 'The harbour',
  variations: [
    { alias: 'small', url: '/var/site/storage/images/harbour-small.jpg', width: 300, height: 200, mimeType: 'image/jpeg' },
    { alias: 'large', url: '/var/site/storage/images/harbour-large.jpg', width: 1200, height: 800, mimeType: 'image/jpeg' },
  ],
};
// a srcset from every variation with a width
const srcset = image.variations
  .filter((v): v is ImageVariation & { url: string; width: number } => v.url !== null && v.width !== null)
  .map((v) => `${v.url} ${v.width}w`)
  .join(', ');
assert.equal(srcset, '/var/site/storage/images/harbour-small.jpg 300w, /var/site/storage/images/harbour-large.jpg 1200w');
assert.equal(imageVariation(image, 'small')?.height, 200);
assert.equal(imageVariation(null, 'small'), null);
assert.equal(imageVariation(undefined, 'small'), null);

// an empty image field answers nulls and no variations
const empty: Image = { url: null, width: null, height: null, mimeType: null, alt: null, variations: [] };
assert.equal(imageVariation(empty, 'small'), null);

const file: BinaryFile = { fileName: 'price-list.pdf', mimeType: 'application/pdf', size: 248_312, url: '/content/download/312/1201' };
const label = `${file.fileName ?? 'file'} (${Math.ceil((file.size ?? 0) / 1024)} KB)`;
assert.equal(label, 'price-list.pdf (243 KB)');

const body: RichText = { html: '<p>Start <strong>every</strong> day.</p>', text: 'Start every day.', xml: '<?xml version="1.0"?><section/>', excerpt: 'Start every day.' };
show(srcset, label, body.excerpt);
assert.equal(body.text, 'Start every day.');
