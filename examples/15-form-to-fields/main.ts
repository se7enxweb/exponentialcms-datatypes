// A realistic pattern: turn a form submission into FieldInputs, driven by the class's datatypes.
import assert from 'node:assert/strict';
import { FILE_DATATYPES, fieldInput, type FieldInput, type ValueDatatype } from '@exponentialcms/datatypes';
import { show } from '../_mock/site.js';

// The datatypes of the class, as contentClasses { fields { identifier datatype } } (or codegen) reports them.
const eventClass: Record<string, string> = {
  title: 'ezstring',
  starts: 'ezdatetime',
  doors: 'eztime',
  seats: 'ezinteger',
  free: 'ezboolean',
  description: 'ezxmltext',
  poster: 'ezimage',
  location: 'ezgmaplocation',
};

// What a form posted: strings, as forms do.
const form: Record<string, string> = {
  title: 'Spring concert',
  starts: '2027-04-17T19:30:00+02:00',
  doors: '18:45',
  seats: '120',
  free: 'on',
  description: 'An evening of music.\n\nBring a friend.',
};

function toValue(datatype: ValueDatatype, text: string): unknown {
  switch (datatype) {
    case 'ezinteger': return Number(text);
    case 'ezfloat': return Number(text);
    case 'ezboolean': return text === 'on' || text === '1' || text === 'true';
    default: return text;
  }
}

const writable = new Set<string>(['ezstring', 'eztext', 'ezdatetime', 'ezdate', 'eztime', 'ezinteger', 'ezfloat', 'ezboolean', 'ezxmltext']);
const fields: FieldInput[] = [];
const skipped: string[] = [];
for (const [identifier, datatype] of Object.entries(eventClass)) {
  const text = form[identifier];
  if (text === undefined) continue;
  if (FILE_DATATYPES.includes(datatype) || !writable.has(datatype)) {
    skipped.push(identifier);
    continue;
  }
  const value = toValue(datatype as ValueDatatype, text);
  fields.push(datatype === 'ezxmltext' ? fieldInput(identifier, 'ezxmltext', String(value), 'TEXT') : fieldInput(identifier, datatype as 'ezstring', value as never));
}

show(fields);
assert.deepEqual(fields.map((f) => [f.identifier, f.value]), [
  ['title', 'Spring concert'],
  ['starts', '1807983000'],
  ['doors', '18:45'],
  ['seats', '120'],
  ['free', '1'],
  ['description', 'An evening of music.\n\nBring a friend.'],
]);
assert.deepEqual(skipped, []);
