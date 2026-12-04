// The 30-second start: type what a query reads, and write field values for a mutation.
import assert from 'node:assert/strict';
import { fieldInput, imageVariation, type Image, type RichText } from '@exponentialcms/datatypes';
import { show } from '../_mock/site.js';

// Reading: the answer of
//   node(urlAlias: "...") { ... on ng_article { title intro { html } image { alt variations(aliases: ["small", "medium"]) { alias url width height mimeType } } } }
interface Article {
  title: string;
  intro: Pick<RichText, 'html'>;
  image: Pick<Image, 'alt' | 'variations'> | null;
}
const article: Article = {
  title: 'Ten minutes of mobility',
  intro: { html: '<p>Start every day with these moves.</p>' },
  image: {
    alt: 'A stretch at dawn',
    variations: [
      { alias: 'small', url: '/var/site/storage/images/mobility-small.jpg', width: 300, height: 200, mimeType: 'image/jpeg' },
      { alias: 'medium', url: '/var/site/storage/images/mobility-medium.jpg', width: 600, height: 400, mimeType: 'image/jpeg' },
    ],
  },
};
const medium = imageVariation(article.image, 'medium');
show(medium);
assert.equal(medium?.width, 600);
assert.equal(imageVariation(article.image, 'large'), null);

// Writing: the fields of createContent(parentId: 556, classIdentifier: "ng_article", fields: $fields)
const fields = [
  fieldInput('title', 'ezstring', 'Ten minutes of mobility'),
  fieldInput('intro', 'ezxmltext', 'First paragraph.\n\nSecond one.', 'TEXT'),
  fieldInput('publish_date', 'ezdatetime', new Date('2026-10-29T13:45:00Z')),
  fieldInput('tags', 'ezkeyword', ['health', 'mobility']),
  fieldInput('kind', 'ezselection', ['News']),
  fieldInput('related', 'ezobjectrelationlist', [312, 318]),
];
show(fields);
assert.deepEqual(fields, [
  { identifier: 'title', value: 'Ten minutes of mobility' },
  { identifier: 'intro', value: 'First paragraph.\n\nSecond one.', format: 'TEXT' },
  { identifier: 'publish_date', value: '1793281500' },
  { identifier: 'tags', value: 'health, mobility' },
  { identifier: 'kind', value: 'News' },
  { identifier: 'related', value: '312-318' },
]);
