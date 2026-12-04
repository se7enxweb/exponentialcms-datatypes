// Links, authors and matrices: structured values joined and escaped.
import assert from 'node:assert/strict';
import { serializeFieldValue } from '@exponentialcms/datatypes';
import { explodeStr, show } from '../_mock/site.js';

assert.equal(serializeFieldValue('ezurl', 'https://exponential.earth'), 'https://exponential.earth');
assert.equal(serializeFieldValue('ezurl', { url: 'https://exponential.earth', text: 'Exponential' }), 'https://exponential.earth|Exponential');
assert.equal(serializeFieldValue('ezurl', { url: 'https://a.example', text: 'A | B' }), 'https://a.example|A | B'); // the text keeps its |
assert.throws(() => serializeFieldValue('ezurl', 'https://a.example/?x=1|2'), TypeError);

const authors = serializeFieldValue('ezauthor', [{ name: 'Ada', email: 'ada@example.com' }, { name: 'Grace' }]);
assert.equal(authors, 'Ada|ada@example.com&Grace|');
assert.deepEqual(explodeStr(authors, '&').map((a) => explodeStr(a, '|')), [['Ada', 'ada@example.com'], ['Grace', '']]);

const matrix = serializeFieldValue('ezmatrix', [['Monday', '09:00'], ['Fish & Chips', 'a|b']]);
assert.equal(matrix, 'Monday|09:00&Fish \\& Chips|a\\\\|b');
assert.deepEqual(explodeStr(matrix, '&').map((row) => explodeStr(row, '|')), [['Monday', '09:00'], ['Fish & Chips', 'a|b']]);
show(authors, matrix);
