// The fields every content has, its locations, dates, and a page of a list with cursors.
import assert from 'node:assert/strict';
import type { ContentBase, ContentConnection, IsoDate, IsoDateTime, IsoTime, Location } from '@exponentialcms/datatypes';
import { show } from '../_mock/site.js';

const location: Location = {
  id: 868, remoteId: 'a1b2', parentId: 556, depth: 4, pathString: '/1/2/556/868/', priority: 0,
  hidden: false, invisible: false, urlAlias: 'fitness/ten-minutes-of-mobility', url: '/fitness/ten-minutes-of-mobility',
};
const content: ContentBase = {
  id: 312, remoteId: '8f2c', name: 'Ten minutes of mobility', classIdentifier: 'ng_article', className: 'Article',
  published: '2026-10-29T13:45:00+00:00', modified: '2026-10-30T09:15:02+00:00',
  language: 'eng-US', languages: ['eng-US', 'ger-DE'], mainLanguage: 'eng-US',
  ownerId: 14, ownerName: 'Administrator User', sectionId: 1,
  url: location.url, urlAlias: location.urlAlias, location, mainLocation: location, locations: [location],
};

// the path of a location: its ancestors, for a breadcrumb
const ancestors = location.pathString.split('/').filter(Boolean).map(Number);
assert.deepEqual(ancestors, [1, 2, 556, 868]);

// dates: an instant (IsoDateTime), a calendar date (IsoDate), a time of day (IsoTime)
const published: IsoDateTime = content.published ?? '';
const day: IsoDate = '2026-10-29';
const opens: IsoTime = '09:30:00';
assert.equal(new Date(published).toISOString(), '2026-10-29T13:45:00.000Z');
assert.equal(day.split('-').length, 3);
assert.equal(opens.slice(0, 5), '09:30');

// is it translated?
assert.equal(content.languages.includes('ger-DE'), true);

// a page of children(parentId: 556, first: 2) { totalCount nodes { name } edges { cursor node { name } } pageInfo { ... } }
type Item = Pick<ContentBase, 'name'>;
const page: ContentConnection<Item> = {
  totalCount: 5,
  nodes: [{ name: 'A' }, { name: 'B' }],
  edges: [{ cursor: 'ZXhwOjE=', node: { name: 'A' } }, { cursor: 'ZXhwOjI=', node: { name: 'B' } }],
  pageInfo: { hasNextPage: true, hasPreviousPage: false, startCursor: 'ZXhwOjE=', endCursor: 'ZXhwOjI=' },
};
const after = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
show(content.name, ancestors, 'next page after', after);
assert.equal(after, 'ZXhwOjI=');
