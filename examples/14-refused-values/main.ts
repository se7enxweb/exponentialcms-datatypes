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
  ['ezinteger, beyond the integer column', () => serializeFieldValue('ezinteger', 2 ** 31), /from -2147483648 to 2147483647/],
  ['ezselection, nothing chosen', () => serializeFieldValue('ezselection', []), /leaves the field as it is/],
  ['ezurl, a script address', () => serializeFieldValue('ezurl', 'javascript:alert(1)'), /javascript: address/],
  ['ezgmaplocation, no latitude', () => serializeFieldValue('ezgmaplocation', { latitude: Number.NaN, longitude: 13.4 }), /finite number as the latitude/],
  ['eztags, a keyword with |#', () => serializeFieldValue('eztags', [{ keyword: 'a|#b', parentId: 0, locale: 'eng-GB' }]), /cannot hold \|#/],
  ['a read-only datatype', () => serializeFieldValue('ezsrrating' as ValueDatatype, 'x' as never), /ezsrrating cannot be written/],
  ['an image as a value', () => serializeFieldValue('ezimage' as ValueDatatype, 'x' as never), /takes a file/],
  ['a datatype without a value format', () => serializeFieldValue('mycompany_colour' as ValueDatatype, 'x' as never), /No value format for the datatype mycompany_colour/],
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
