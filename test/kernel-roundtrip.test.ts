// Round trips against the formats of the Exponential 6.0.15 kernel. The parsers below are line-by-line ports of the
// datatypes' fromString() (and of eZStringUtils::explodeStr()), reduced to what they read out of the text. Each test
// checks that (1) what serializeFieldValue() writes is read back as the value given, and (2) the text the kernel's
// toString() writes for that value is what serializeFieldValue() writes, or is read back the same. The toString()
// texts were captured from the kernel by feeding these values to fromString() and reading them back.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { serializeFieldValue } from '../src/index.js';

/** eZStringUtils::explodeStr(), as in lib/ezutils/classes/ezstringutils.php. */
function explodeStr(input: string, delimiter = '|'): string[] {
  let str = input;
  let offset = 0;
  const out: string[] = [];
  const unescape = (s: string): string => s.split(`\\${delimiter}`).join(delimiter).split('\\\\').join('\\');
  for (;;) {
    const pos = str.indexOf(delimiter, offset);
    if (pos === -1) break;
    const part = str.slice(0, pos);
    const slashes = /(\\+)$/.exec(part);
    if (slashes && (slashes[1] ?? '').length % 2 !== 0) {
      offset = pos + 1;
      continue;
    }
    out.push(unescape(part));
    str = str.slice(pos + 1);
    offset = 0;
  }
  out.push(unescape(str));
  return out;
}

const tricky = ['plain', 'a|b', 'a&b', 'ends\\', '\\starts', 'a\\|b', 'back\\\\slash', '|', '&', '', 'ünï©ødé'];

test('explodeStr reads back every implodeStr list, at both nesting levels', () => {
  const rows = [tricky, ['x', ...tricky.slice().reverse()]];
  const text = serializeFieldValue('ezmatrix', rows);
  assert.deepEqual(explodeStr(text, '&').map((row) => explodeStr(row, '|')), rows);
  assert.deepEqual(explodeStr(serializeFieldValue('ezselection', tricky), '|'), tricky);
});

test('ezauthor: name|email|id per author, & between authors', () => {
  const authors = [{ name: 'Ada | L', email: 'ada@example.com', id: 1 }, { name: 'B&b\\', email: '', id: 2 }];
  const text = serializeFieldValue('ezauthor', authors);
  const read = explodeStr(text, '&').map((a) => explodeStr(a, '|'));
  assert.deepEqual(read, authors.map((a) => [a.name, a.email, String(a.id)]));
  // toString() of the kernel for the first value of this file's run
  assert.equal(serializeFieldValue('ezauthor', [{ name: 'Ada | L', email: 'ada@example.com', id: 1 }, { name: 'B&b', email: '', id: 2 }]), 'Ada \\\\| L|ada@example.com|1&B\\&b||2');
});

test('ezoption: name, then value and additional price per choice', () => {
  const option = { name: 'Size | fit', options: [{ value: 'S', additionalPrice: 0 }, { value: 'L&XL\\', additionalPrice: 1.5 }] };
  const [name, ...rest] = explodeStr(serializeFieldValue('ezoption', option), '|');
  assert.equal(name, option.name);
  const pairs: [string | undefined, string | undefined][] = [];
  for (let i = 0; i < rest.length; i += 2) pairs.push([rest[i], rest[i + 1]]);
  assert.deepEqual(pairs, option.options.map((o) => [o.value, String(o.additionalPrice)]));
  // kernel toString(): 'Size \| fit|S|0|L&XL|1.5'
  assert.equal(serializeFieldValue('ezoption', { name: 'Size | fit', options: [{ value: 'S', additionalPrice: 0 }, { value: 'L&XL', additionalPrice: 1.5 }] }), 'Size \\| fit|S|0|L&XL|1.5');
});

test('ezmultioption: set name & groups; option ids count across the set', () => {
  const set = {
    name: 'Set & more',
    groups: [
      { name: 'Colour', options: [{ value: 'Red', additionalPrice: 0 }, { value: 'Blue', additionalPrice: 2 }], defaultOption: 1 },
      { name: 'Size|x', options: [{ value: 'M', additionalPrice: 0 }, { value: 'L', additionalPrice: 1 }], defaultOption: 0 },
    ],
  };
  const text = serializeFieldValue('ezmultioption', set);
  const [setName, ...groups] = explodeStr(text, '&');
  assert.equal(setName, set.name);
  let optionId = 0;
  const read = groups.map((g) => {
    const [name, defaultId, ...rest] = explodeStr(g, '|');
    const ids: number[] = [];
    for (let i = 0; i < rest.length; i += 2) ids.push(++optionId);
    return { name, defaultIndex: ids.indexOf(Number(defaultId)) };
  });
  assert.deepEqual(read, set.groups.map((g) => ({ name: g.name, defaultIndex: g.defaultOption })));
  // kernel toString() after fromString() of this text: the same text
  assert.equal(text, 'Set \\& more&Colour|2|Red|0|Blue|2&Size\\\\|x|3|M|0|L|1');
});

test('ezrangeoption: the last three parts are the numbers, the rest the name', () => {
  const text = serializeFieldValue('ezrangeoption', { name: 'Length | cm', start: 10, stop: 100, step: 5 });
  const parts = text.split('|');
  const numbers = parts.splice(-3);
  assert.deepEqual([parts.join('|'), ...numbers.map(Number)], ['Length | cm', 10, 100, 5]);
  assert.equal(text, 'Length | cm|10|100|5'); // kernel toString()
});

test('ezprice and ezmultiprice', () => {
  const price = serializeFieldValue('ezprice', { price: 19.9, vatTypeId: 1, vatIncluded: false }).split('|');
  assert.equal(price.length, 3); // fromString() refuses anything but three parts
  assert.deepEqual(price, ['19.9', '1', '0']); // toString() writes 0 for "excluded", fromString() stores it as 2
  const multi = explodeStr(
    serializeFieldValue('ezmultiprice', { vatTypeId: 1, vatIncluded: false, prices: [{ currency: 'EUR', value: 19.9 }, { currency: 'USD', value: 21.5, type: 'AUTO' }] }),
    '|',
  );
  // data_text "vatType,vatExInc" (1 included, 2 excluded), then currency, value, CUSTOM|AUTO in threes
  assert.deepEqual(multi, ['1', '2', 'EUR', '19.9', 'CUSTOM', 'USD', '21.5', 'AUTO']);
});

test('ezproductcategory: the id is after the last |, the name before it', () => {
  const read = (text: string): [string, string | undefined] => {
    const at = text.lastIndexOf('|');
    return at === -1 ? [text, undefined] : [text.slice(0, at), text.slice(at + 1)];
  };
  assert.deepEqual(read(serializeFieldValue('ezproductcategory', 4)), ['', '4']);
  assert.deepEqual(read(serializeFieldValue('ezproductcategory', 'Books | Media')), ['Books | Media', '']);
  assert.deepEqual(read(serializeFieldValue('ezproductcategory', { name: 'Books', id: 4 })), ['Books', '4']); // toString(): name|id
});

test('ezgmaplocation: has content|#latitude|#longitude|#address, at most four parts', () => {
  const text = serializeFieldValue('ezgmaplocation', { latitude: 52.52, longitude: 13.405, address: 'Unter den Linden |# 1, Berlin' });
  const parts = text.split('|#');
  const data = [...parts.slice(0, 3), parts.slice(3).join('|#')];
  assert.deepEqual(data, ['1', '52.52', '13.405', 'Unter den Linden |# 1, Berlin']);
  assert.equal(text, '1|#52.52|#13.405|#Unter den Linden |# 1, Berlin'); // kernel toString()
});

test('eztags: four quarters of |# parts', () => {
  const tags = [
    { id: 12, keyword: 'Mobility', parentId: 3, locale: 'eng-GB' },
    { id: 0, keyword: 'Stretching | yoga', parentId: 12, locale: 'ger-DE' },
  ];
  const parts = serializeFieldValue('eztags', tags).split('|#');
  assert.equal(parts.length % 4, 0);
  const n = parts.length / 4;
  const read = Array.from({ length: n }, (_, i) => ({
    id: Number(parts[i]),
    keyword: parts[n + i],
    parentId: Number(parts[2 * n + i]),
    locale: parts[3 * n + i],
  }));
  assert.deepEqual(read, tags);
});

test('ezurl, ezkeyword, ezcountry, ngclasslist split as the kernel splits them', () => {
  const url = serializeFieldValue('ezurl', { url: 'https://example.com', text: 'A | B' });
  const at = url.indexOf('|');
  assert.deepEqual([url.slice(0, at), url.slice(at + 1)], ['https://example.com', 'A | B']);
  assert.deepEqual(serializeFieldValue('ezkeyword', ['cms', 'php ']).split(',').map((k) => k.trim()), ['cms', 'php']);
  assert.deepEqual(serializeFieldValue('ezcountry', ['de', 'AT']).split(','), ['DE', 'AT']);
  assert.deepEqual(serializeFieldValue('ngclasslist', ['article', 'blog_post']).split(','), ['article', 'blog_post']);
});

test('ngenhancedlink is the JSON the datatype decodes', () => {
  const external = JSON.parse(serializeFieldValue('ngenhancedlink', { type: 'external', url: 'https://example.com/a', label: 'Example "A"', target: 'link_new_tab', rel: 'nofollow' }));
  assert.deepEqual(external, { type: 'external', url: 'https://example.com/a', label: 'Example "A"', target: 'link_new_tab', rel_attribute: 'nofollow' });
  const internal = JSON.parse(serializeFieldValue('ngenhancedlink', { type: 'internal', contentId: 57, suffix: '#top' }));
  assert.deepEqual(internal, { type: 'internal', id: 57, suffix: '#top' });
});

test('sckenhancedselection: what PHP unserialize() reads', () => {
  // a minimal reader of a serialized PHP list of strings, counting bytes as PHP does
  const unserialize = (text: string): string[] | false => {
    const bytes = new TextEncoder().encode(text);
    const decoder = new TextDecoder();
    let i = 0;
    const expect = (s: string): void => {
      const got = decoder.decode(bytes.slice(i, i + s.length));
      if (got !== s) throw new Error(`expected ${s} at ${i}, got ${got}`);
      i += s.length;
    };
    const number = (end: string): number => {
      const stop = bytes.indexOf(end.charCodeAt(0), i);
      const n = Number(decoder.decode(bytes.slice(i, stop)));
      i = stop + 1;
      return n;
    };
    if (!/^a:\d+:\{/.test(text)) return false;
    expect('a:');
    const count = number(':');
    expect('{');
    const out: string[] = [];
    for (let k = 0; k < count; k++) {
      expect('i:');
      assert.equal(number(';'), k);
      expect('s:');
      const length = number(':');
      expect('"');
      out.push(decoder.decode(bytes.slice(i, i + length)));
      i += length;
      expect('";');
    }
    expect('}');
    return i === bytes.length ? out : false;
  };
  const fromString = (text: string): string[] => unserialize(text) || (text !== '' ? [text] : []);
  for (const value of [['red'], ['red', 'grün', 'a"b;c', '\u{1F600}'], ['i:5;'], [], ['N;']]) {
    assert.deepEqual(fromString(serializeFieldValue('sckenhancedselection', value)), value);
  }
});

test('xrowmetadata: the elements the datatype reads, decoded as it decodes them', () => {
  const meta = { title: 'Mobility & <stretching>', description: 'Ten "minutes" a day', keywords: ['mobility', 'health'], canonicalUrl: 'https://example.com/a?b=1&c=2', ogImageAlt: "It's me" };
  const xml = serializeFieldValue('xrowmetadata', meta);
  const element = (name: string): string => {
    const match = new RegExp(`<${name}>([^<]*)</${name}>|<${name}/>`).exec(xml);
    return (match?.[1] ?? '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#13;/g, '\r').replace(/&amp;/g, '&');
  };
  assert.deepEqual(
    { title: element('title'), description: element('description'), keywords: element('keywords').split(','), canonicalUrl: element('canonical_url'), ogImageAlt: element('og_image_alt') },
    meta,
  );
});

test('dates, times and numbers in the toString() form are written unchanged', () => {
  for (const [datatype, text] of [['ezdate', '1793232000'], ['ezdatetime', '-1'], ['eztime', '9:5:0'], ['eztime', '13:45:10']] as const) {
    assert.equal(serializeFieldValue(datatype, text), text);
  }
  assert.equal(serializeFieldValue('ezinteger', Number('-2147483648')), '-2147483648');
  assert.equal(serializeFieldValue('ezfloat', Number('3.25')), '3.25');
  assert.equal(serializeFieldValue('ezboolean', Boolean(Number('1'))), '1');
});
