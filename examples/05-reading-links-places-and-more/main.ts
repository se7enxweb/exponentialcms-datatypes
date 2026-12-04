// Links, enhanced links, selections, countries, authors, matrices, places, ratings, metadata and tags.
import assert from 'node:assert/strict';
import type { Author, Country, EnhancedLink, GeoLocation, Link, Matrix, Metadata, Rating, SelectionOption, Tag } from '@exponentialcms/datatypes';
import { show } from '../_mock/site.js';

const link: Link = { url: 'https://exponential.earth', text: null };
assert.equal(link.text ?? link.url, 'https://exponential.earth');

type Linked = { name: string; url: string | null };
const internal: EnhancedLink<Linked> = { type: 'internal', url: null, label: 'Our team', target: null, suffix: '#contact', rel: null, content: { name: 'About us', url: '/about' } };
const href = internal.type === 'internal' ? `${internal.content?.url ?? ''}${internal.suffix ?? ''}` : internal.url;
assert.equal(href, '/about#contact');

const kinds: SelectionOption[] = [{ id: 0, name: 'News' }, { id: 2, name: 'Featured' }];
const countries: Country[] = [{ code: 'DE', name: 'Germany' }];
const authors: Author[] = [{ name: 'Ada' }, { name: 'Grace' }];
assert.equal(kinds.map((k) => k.name).join(', '), 'News, Featured');
assert.equal(countries[0]?.code, 'DE');
assert.equal(authors.map((a) => a.name).join(' and '), 'Ada and Grace');

const hours: Matrix = { columns: ['Day', 'Opens'], rows: [['Monday', '09:00'], ['Sunday', null]] };
assert.equal(hours.rows[1]?.[1], null);

const place: GeoLocation = { latitude: 52.52, longitude: 13.405, address: 'Berlin' };
const rating: Rating = { average: null, count: 0 };
assert.equal(place.latitude !== null && place.longitude !== null, true);
assert.equal(rating.average === null ? 'not rated yet' : String(rating.average), 'not rated yet');

const meta: Metadata = { title: 'Mobility', description: 'Ten minutes a day.', keywords: ['mobility'], priority: '0.5', change: 'weekly', sitemapUse: true, canonicalUrl: null };
assert.equal(meta.keywords.length, 1);

const tags: Tag[] = [
  { id: 7, keyword: 'health', remoteId: null, parentId: 0, mainTagId: null, isSynonym: false, depth: 1, pathString: '/7/', modified: null, languages: ['eng-US'], url: '/tags/view/health' },
  { id: 9, keyword: 'wellness', remoteId: null, parentId: 0, mainTagId: 7, isSynonym: true, depth: 1, pathString: '/9/', modified: null, languages: ['eng-US'], url: null },
];
const mainKeywords = tags.filter((t) => !t.isSynonym).map((t) => t.keyword);
show(href, mainKeywords);
assert.deepEqual(mainKeywords, ['health']);
