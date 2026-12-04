// Lists: selections (escaped), countries, keywords, and implodeStr on its own.
import assert from 'node:assert/strict';
import { implodeStr, serializeFieldValue } from '@exponentialcms/datatypes';
import { explodeStr, show } from '../_mock/site.js';

assert.equal(serializeFieldValue('ezselection', 'News'), 'News');
assert.equal(serializeFieldValue('ezselection', ['News', 'Featured']), 'News|Featured');
// a | inside an option name is escaped, so the datatype reads the same two names back
const tricky = serializeFieldValue('ezselection', ['Pros | Cons', 'C:\\Temp']);
assert.equal(tricky, 'Pros \\| Cons|C:\\\\Temp');
assert.deepEqual(explodeStr(tricky, '|'), ['Pros | Cons', 'C:\\Temp']);

assert.equal(serializeFieldValue('ezcountry', ['DE', 'AT']), 'DE,AT');
assert.equal(serializeFieldValue('ezcountry', 'CH'), 'CH');

assert.equal(serializeFieldValue('ezkeyword', ['health', 'mobility']), 'health, mobility');
assert.throws(() => serializeFieldValue('ezkeyword', ['salt, pepper']), TypeError);

// implodeStr is the escaping the kernel's eZStringUtils::implodeStr() does
assert.equal(implodeStr(['a', 'b']), 'a|b');
assert.equal(implodeStr(['a&b', 'c'], '&'), 'a\\&b&c');
assert.equal(implodeStr([]), '');
show(tricky);
