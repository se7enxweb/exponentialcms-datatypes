// FieldInput objects, and the three ways to write rich text.
import assert from 'node:assert/strict';
import { fieldInput, type FieldInput } from '@exponentialcms/datatypes';
import { show } from '../_mock/site.js';

// plain text: a paragraph per block, blocks parted by an empty line
const text = fieldInput('body', 'ezxmltext', 'First paragraph.\n\nSecond one.', 'TEXT');
// simple HTML: p, h1 to h6, strong, em, a, lists, tables; markup the server does not know is dropped
const html = fieldInput('body', 'ezxmltext', '<p>First <strong>paragraph</strong>.</p>', 'HTML');
// no format: the value is the stored XML of the datatype
const xml = fieldInput('body', 'ezxmltext', '<?xml version="1.0" encoding="utf-8"?><section xmlns:custom="http://ez.no/namespaces/ezpublish3/custom/"><paragraph>Hi</paragraph></section>');
assert.equal(text.format, 'TEXT');
assert.equal(html.format, 'HTML');
assert.equal('format' in xml, false);

// a format on any other datatype is refused
assert.throws(() => fieldInput('title', 'ezstring', 'Hi', 'TEXT'), /Only ezxmltext takes a format/);

// a file field is not a value: build the FieldInput with upload (the client sends it as multipart)
const image: FieldInput = { identifier: 'image', upload: new Blob([new Uint8Array([0x89, 0x50])], { type: 'image/png' }) };
assert.equal(image.value, undefined);

const fields: FieldInput[] = [fieldInput('title', 'ezstring', 'Hello'), text, image];
show(fields.map((f) => f.identifier));
assert.equal(fields.length, 3);
