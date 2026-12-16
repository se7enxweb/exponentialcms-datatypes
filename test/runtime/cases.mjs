// Runtime cases of @exponentialcms/datatypes: run by exponentialcms-ci's runtime matrix in Node.js, Bun, Deno and
// workerd. The package is pure functions, so the cases check that each runtime's Date, BigInt, string and
// regular-expression behaviour gives the same field texts, and that a file field's File survives a real multipart
// request (the echo server's /upload) in that runtime.
/* global fetch, File, Blob, FormData */
import {
  DATATYPE_GRAPHQL_TYPES,
  FILE_DATATYPES,
  READ_ONLY_DATATYPES,
  VALUE_DATATYPES,
  fieldInput,
  imageVariation,
  implodeStr,
  serializeFieldValue,
} from '../../dist/esm/index.js';

const isTypeError = (e) => e instanceof TypeError;

export default [
  {
    name: 'the datatype lists add up: the 38 built-in datatypes are each a value, a file or read-only, and has a GraphQL type',
    async run({ assert }) {
      const all = [...VALUE_DATATYPES, ...FILE_DATATYPES, ...Object.keys(READ_ONLY_DATATYPES)];
      assert.equal(all.length, 38, `${all.length} datatypes`);
      assert.equal(new Set(all).size, all.length, 'a datatype is in two lists');
      for (const d of all) assert.ok(typeof DATATYPE_GRAPHQL_TYPES[d] === 'string', `no GraphQL type for ${d}`);
      assert.deepEqual([...FILE_DATATYPES].sort(), ['ezbinaryfile', 'ezimage', 'ezmedia']);
    },
  },
  {
    name: 'scalars: strings as they are, whole numbers and bigint, floats, booleans',
    async run({ assert }) {
      assert.equal(serializeFieldValue('ezstring', 'Ten minutes of mobility'), 'Ten minutes of mobility');
      assert.equal(serializeFieldValue('ezinteger', 42), '42');
      assert.equal(serializeFieldValue('ezinteger', 2147483647n), '2147483647');
      assert.equal(serializeFieldValue('ezinteger', -2147483648), '-2147483648');
      assert.equal(serializeFieldValue('ezfloat', 3.25), '3.25');
      assert.equal(serializeFieldValue('ezboolean', true), '1');
      assert.equal(serializeFieldValue('ezboolean', false), '0');
    },
  },
  {
    name: 'dates: a Date, epoch milliseconds, an ISO string and Unix seconds all give the same Unix time',
    async run({ assert }) {
      const seconds = '1793281500';
      assert.equal(serializeFieldValue('ezdatetime', new Date('2026-10-29T13:45:00Z')), seconds);
      assert.equal(serializeFieldValue('ezdatetime', 1793281500000), seconds);
      assert.equal(serializeFieldValue('ezdatetime', '2026-10-29T13:45:00Z'), seconds);
      assert.equal(serializeFieldValue('ezdate', seconds), seconds);
      assert.equal(serializeFieldValue('eztime', '09:30'), '09:30');
      await assert.rejects(async () => serializeFieldValue('ezdatetime', 'soon'), isTypeError);
      await assert.rejects(async () => serializeFieldValue('eztime', '25:00'), isTypeError);
    },
  },
  {
    name: 'lists: the kernel\'s escaping of | and the separators of selection, keyword, relation and matrix',
    async run({ assert }) {
      assert.equal(implodeStr(['a|b', 'c']), 'a\\|b|c');
      assert.equal(implodeStr([]), '');
      assert.equal(serializeFieldValue('ezselection', ['News', 'Featured']), 'News|Featured');
      assert.equal(serializeFieldValue('ezkeyword', ['health', 'mobility']), 'health, mobility');
      assert.equal(serializeFieldValue('ezcountry', ['DE', 'AT']), 'DE,AT');
      assert.equal(serializeFieldValue('ezobjectrelationlist', [312, 318]), '312-318');
      assert.equal(serializeFieldValue('ezurl', { url: 'https://exponential.earth', text: 'Exponential' }), 'https://exponential.earth|Exponential');
    },
  },
  {
    name: 'refusals happen before anything is sent, as TypeError, the same in every runtime',
    async run({ assert }) {
      await assert.rejects(async () => serializeFieldValue('ezinteger', 2.5), isTypeError);
      await assert.rejects(async () => serializeFieldValue('ezinteger', 2147483648), isTypeError);
      await assert.rejects(async () => serializeFieldValue('ezfloat', Number.NaN), isTypeError);
      await assert.rejects(async () => serializeFieldValue('ezkeyword', ['a,b']), isTypeError);
      await assert.rejects(async () => serializeFieldValue('ezurl', 'java\tscript:alert(1)'), isTypeError);
      await assert.rejects(async () => serializeFieldValue('ezurl', 'JaVaScRiPt:alert(1)'), isTypeError);
      await assert.rejects(async () => serializeFieldValue('ezcountry', ['DEU']), isTypeError);
      await assert.rejects(async () => serializeFieldValue('ezenum', 'x'), isTypeError);
      await assert.rejects(async () => serializeFieldValue('ezimage', 'x'), isTypeError);
    },
  },
  {
    name: 'fieldInput(): an ezxmltext value with its format; a file field carries the File itself',
    async run({ assert }) {
      assert.deepEqual(fieldInput('intro', 'ezxmltext', 'First.\n\nSecond.', 'TEXT'), { identifier: 'intro', value: 'First.\n\nSecond.', format: 'TEXT' });
      const file = new File(['%PDF-1.7 runtime'], 'prices.pdf', { type: 'application/pdf' });
      const input = fieldInput('file', 'ezbinaryfile', { file });
      assert.equal(input.identifier, 'file');
      assert.equal(input.upload, file);
    },
  },
  {
    name: 'a file field\'s upload goes out in a real multipart request with its name, type and bytes',
    async run({ base, assert }) {
      const image = fieldInput('image', 'ezimage', { file: new File([new Uint8Array([137, 80, 78, 71])], 'harbour.png', { type: 'image/png' }), alternativeText: 'The harbour' });
      const form = new FormData();
      form.append('alt', image.value ?? '');
      form.append('image', image.upload);
      form.append('blob', new Blob(['plain'], { type: 'text/plain' }), 'note.txt');
      const answer = await (await fetch(`${base}/upload`, { method: 'POST', body: form })).json();
      const sent = answer.parts.find((p) => p.name === 'image');
      assert.ok(sent, JSON.stringify(answer.parts));
      assert.equal(sent.filename, 'harbour.png');
      assert.equal(sent.type, 'image/png');
      assert.equal(sent.size, 4);
      assert.equal(answer.parts.find((p) => p.name === 'alt').value, image.value ?? '');
      assert.equal(answer.parts.find((p) => p.name === 'blob').filename, 'note.txt');
    },
  },
  {
    name: 'imageVariation() picks the alias a query asked for, or null',
    async run({ assert }) {
      const image = { variations: [{ alias: 'small', url: '/s.jpg', width: 100, height: 50, mimeType: 'image/jpeg' }, { alias: 'large', url: '/l.jpg', width: 1000, height: 500, mimeType: 'image/jpeg' }] };
      assert.equal(imageVariation(image, 'large')?.url, '/l.jpg');
      assert.equal(imageVariation(image, 'medium'), null);
      assert.equal(imageVariation(null, 'small'), null);
    },
  },
];
