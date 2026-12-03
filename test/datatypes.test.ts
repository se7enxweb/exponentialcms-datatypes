import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DATATYPE_GRAPHQL_TYPES, fieldInput, imageVariation, implodeStr, serializeFieldValue, type Image } from '../src/index.js';

test('implodeStr escapes the delimiter and backslashes as the kernel does', () => {
  assert.equal(implodeStr(['a', 'b|c', 'd\\e']), 'a|b\\|c|d\\\\e');
  assert.equal(implodeStr(['x&y', 'z'], '&'), 'x\\&y&z');
});

test('text, numbers and booleans', () => {
  assert.equal(serializeFieldValue('ezstring', 'Hello'), 'Hello');
  assert.equal(serializeFieldValue('ezinteger', 42), '42');
  assert.equal(serializeFieldValue('ezinteger', 9007199254740993n), '9007199254740993');
  assert.throws(() => serializeFieldValue('ezinteger', 1.5), TypeError);
  assert.equal(serializeFieldValue('ezfloat', 2.5), '2.5');
  assert.throws(() => serializeFieldValue('ezfloat', Number.NaN), TypeError);
  assert.equal(serializeFieldValue('ezboolean', true), '1');
  assert.equal(serializeFieldValue('ezboolean', false), '0');
});

test('dates are Unix times, times HH:MM:SS', () => {
  assert.equal(serializeFieldValue('ezdate', new Date('2026-01-01T00:00:00Z')), '1767225600');
  assert.equal(serializeFieldValue('ezdatetime', '2026-01-01T00:00:00Z'), '1767225600');
  assert.equal(serializeFieldValue('ezdatetime', 1767225600123), '1767225600');
  assert.throws(() => serializeFieldValue('ezdate', 'tomorrow'), TypeError);
  assert.equal(serializeFieldValue('eztime', '13:45'), '13:45');
  assert.equal(serializeFieldValue('eztime', '13:45:10'), '13:45:10');
  assert.throws(() => serializeFieldValue('eztime', '25:00'), TypeError);
});

test('lists, links, authors, matrices, relations and prices', () => {
  assert.equal(serializeFieldValue('ezselection', ['News', 'Opinion|Comment']), 'News|Opinion\\|Comment');
  assert.equal(serializeFieldValue('ezcountry', ['DE', 'AT']), 'DE,AT');
  assert.equal(serializeFieldValue('ezkeyword', ['cms', 'php']), 'cms, php');
  assert.equal(serializeFieldValue('ezurl', { url: 'https://example.com', text: 'Example' }), 'https://example.com|Example');
  assert.equal(serializeFieldValue('ezurl', 'https://example.com'), 'https://example.com');
  assert.equal(serializeFieldValue('ezauthor', [{ name: 'Ada', email: 'ada@example.com' }, { name: 'Bob' }]), 'Ada|ada@example.com&Bob|');
  assert.equal(serializeFieldValue('ezmatrix', [['a', 'b'], ['c', 'd&e']]), 'a|b&c|d\\&e');
  assert.equal(serializeFieldValue('ezobjectrelationlist', [12, 34]), '12-34');
  assert.throws(() => serializeFieldValue('ezobjectrelationlist', [0]), TypeError);
  assert.equal(serializeFieldValue('ezobjectrelation', null), '');
  assert.equal(serializeFieldValue('ezprice', { price: 19.9, vatTypeId: 1, vatIncluded: true }), '19.9|1|1');
});

test('fieldInput builds a FieldInput, with a format for rich text only', () => {
  assert.deepEqual(fieldInput('name', 'ezstring', 'News'), { identifier: 'name', value: 'News' });
  assert.deepEqual(fieldInput('body', 'ezxmltext', 'One.\n\nTwo.', 'TEXT'), { identifier: 'body', value: 'One.\n\nTwo.', format: 'TEXT' });
  assert.throws(() => fieldInput('name', 'ezstring', 'x', 'HTML'), TypeError);
});

test('the GraphQL type of each datatype, and image variations', () => {
  assert.equal(DATATYPE_GRAPHQL_TYPES.ezimage, 'Image');
  assert.equal(DATATYPE_GRAPHQL_TYPES.ezselection, '[SelectionOption!]!');
  const image: Pick<Image, 'variations'> = { variations: [{ alias: 'small', url: '/s.jpg', width: 100, height: 50, mimeType: 'image/jpeg' }] };
  assert.equal(imageVariation(image, 'small')?.url, '/s.jpg');
  assert.equal(imageVariation(image, 'large'), null);
  assert.equal(imageVariation(null, 'small'), null);
});

test('values the datatype would read differently are refused', () => {
  assert.throws(() => serializeFieldValue('ezkeyword', ['a, b']), TypeError);
  assert.throws(() => serializeFieldValue('ezurl', 'https://example.com/a|b'), TypeError);
  assert.throws(() => serializeFieldValue('ezobjectrelation', 1.5), TypeError);
  assert.throws(() => serializeFieldValue('ezobjectrelation', -3), TypeError);
  assert.equal(serializeFieldValue('ezobjectrelation', 12), '12');
});
