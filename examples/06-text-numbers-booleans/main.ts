// Text, integers, floats and booleans in the string format of mutations.
import assert from 'node:assert/strict';
import { serializeFieldValue } from '@exponentialcms/datatypes';
import { show } from '../_mock/site.js';

// text datatypes: the string as it is (nothing escaped, nothing trimmed)
for (const datatype of ['ezstring', 'eztext', 'ezemail', 'ezisbn', 'ezidentifier'] as const) {
  assert.equal(serializeFieldValue(datatype, '  as | is  '), '  as | is  ');
}
assert.equal(serializeFieldValue('eztext', 'Line one\nLine two'), 'Line one\nLine two');

// integers: whole numbers and bigints, as digits
assert.equal(serializeFieldValue('ezinteger', 42), '42');
assert.equal(serializeFieldValue('ezinteger', -7), '-7');
assert.equal(serializeFieldValue('ezinteger', 9007199254740993n), '9007199254740993');
assert.throws(() => serializeFieldValue('ezinteger', 4.5), TypeError);
assert.throws(() => serializeFieldValue('ezinteger', Number.NaN), TypeError);

// floats: any finite number, in JavaScript's own notation (a dot, never a locale comma)
assert.equal(serializeFieldValue('ezfloat', 3.25), '3.25');
assert.equal(serializeFieldValue('ezfloat', 0.1 + 0.2), '0.30000000000000004');
assert.throws(() => serializeFieldValue('ezfloat', Number.POSITIVE_INFINITY), TypeError);

// booleans: 1 or 0
assert.equal(serializeFieldValue('ezboolean', true), '1');
assert.equal(serializeFieldValue('ezboolean', false), '0');
show('text, numbers and booleans: ok');
