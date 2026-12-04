// Every value the serializers refuse, with the TypeError's message, before anything is sent.
import assert from 'node:assert/strict';
import { fieldInput, serializeFieldValue, type ValueDatatype } from '@exponentialcms/datatypes';
import { show } from '../_mock/site.js';

const refusals: [string, () => unknown, RegExp][] = [
  ['ezinteger, a fraction', () => serializeFieldValue('ezinteger', 1.5), /ezinteger takes a whole number/],
  ['ezfloat, NaN', () => serializeFieldValue('ezfloat', Number.NaN), /ezfloat takes a finite number/],
  ['ezdatetime, not a date', () => serializeFieldValue('ezdatetime', 'soon'), /Not a date: soon/],
  ['eztime, 25 hours', () => serializeFieldValue('eztime', '25:00'), /eztime takes HH:MM or HH:MM:SS/],
  ['ezkeyword, a comma', () => serializeFieldValue('ezkeyword', 'a, b'), /cannot hold a comma/],
  ['ezurl, a bar', () => serializeFieldValue('ezurl', { url: 'https://x.example/a|b' }), /cannot hold a \|/],
  ['ezobjectrelation, 0', () => serializeFieldValue('ezobjectrelation', 0), /takes an object id/],
  ['ezobjectrelationlist, a string id', () => serializeFieldValue('ezobjectrelationlist', ['312'] as unknown as number[]), /takes object ids/],
  ['ezprice, Infinity', () => serializeFieldValue('ezprice', { price: Infinity, vatTypeId: 1, vatIncluded: true }), /finite price/],
  ['a datatype without a value format', () => serializeFieldValue('ezgmaplocation' as ValueDatatype, 'x' as never), /No value format for the datatype ezgmaplocation/],
  ['a format on ezstring', () => fieldInput('title', 'ezstring', 'x', 'HTML'), /Only ezxmltext takes a format/],
];

for (const [label, run, message] of refusals) {
  assert.throws(run, (error: unknown) => error instanceof TypeError && message.test(error.message), label);
  show('refused:', label);
}

// a guard for values from users: catch the TypeError and show it next to the form field
function tryField(identifier: string, run: () => unknown): string | null {
  try {
    run();
    return null;
  } catch (error) {
    if (error instanceof TypeError) return `${identifier}: ${error.message}`;
    throw error;
  }
}
assert.equal(tryField('count', () => serializeFieldValue('ezinteger', 2.5)), 'count: ezinteger takes a whole number, not 2.5');
assert.equal(tryField('count', () => serializeFieldValue('ezinteger', 2)), null);
