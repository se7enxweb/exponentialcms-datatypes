// Relations are object ids; prices are price, VAT type and whether VAT is included.
import assert from 'node:assert/strict';
import { serializeFieldValue } from '@exponentialcms/datatypes';
import { show } from '../_mock/site.js';

assert.equal(serializeFieldValue('ezobjectrelation', 312), '312');
assert.equal(serializeFieldValue('ezobjectrelation', null), ''); // removes the relation
assert.throws(() => serializeFieldValue('ezobjectrelation', 0), TypeError);
assert.throws(() => serializeFieldValue('ezobjectrelation', 3.5), TypeError);

assert.equal(serializeFieldValue('ezobjectrelationlist', [312, 318, 401]), '312-318-401');
assert.equal(serializeFieldValue('ezobjectrelationlist', []), ''); // an empty list
assert.throws(() => serializeFieldValue('ezobjectrelationlist', [312, -1]), TypeError);

assert.equal(serializeFieldValue('ezprice', { price: 19.9, vatTypeId: 1, vatIncluded: true }), '19.9|1|1');
assert.equal(serializeFieldValue('ezprice', { price: 0, vatTypeId: 2, vatIncluded: false }), '0|2|0');
assert.throws(() => serializeFieldValue('ezprice', { price: Number.NaN, vatTypeId: 1, vatIncluded: true }), TypeError);
show('relations and prices: ok');
