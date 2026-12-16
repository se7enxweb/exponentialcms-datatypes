import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DATATYPE_GRAPHQL_TYPES,
  FILE_DATATYPES,
  READ_ONLY_DATATYPES,
  VALUE_DATATYPES,
  fieldInput,
  imageVariation,
  implodeStr,
  serializeFieldValue,
  type FileDatatype,
  type Image,
  type KnownDatatype,
  type ReadOnlyDatatype,
  type ValueDatatype,
  type WritableDatatype,
} from '../src/index.js';

test('implodeStr escapes the delimiter and backslashes as the kernel does', () => {
  assert.equal(implodeStr(['a', 'b|c', 'd\\e']), 'a|b\\|c|d\\\\e');
  assert.equal(implodeStr(['x&y', 'z'], '&'), 'x\\&y&z');
});

test('every one of the 38 datatypes is written as a value, written as a file, or marked read-only', () => {
  // compile time: no known datatype is left out, and the groups do not overlap
  type Missing = Exclude<KnownDatatype, WritableDatatype | ReadOnlyDatatype>;
  const none: [Missing] extends [never] ? true : false = true;
  const disjoint: [Extract<ValueDatatype, FileDatatype | ReadOnlyDatatype>] extends [never] ? true : false = true;
  assert.ok(none && disjoint);
  // run time: the lists agree with the mapping
  const known = Object.keys(DATATYPE_GRAPHQL_TYPES).sort();
  const covered = [...VALUE_DATATYPES, ...FILE_DATATYPES, ...Object.keys(READ_ONLY_DATATYPES)].sort();
  assert.equal(known.length, 38);
  assert.deepEqual(covered, known);
  assert.deepEqual(Object.keys(READ_ONLY_DATATYPES).sort(), ['ezenum', 'ezsrrating']);
});

test('read-only datatypes are refused with their reason', () => {
  assert.throws(() => serializeFieldValue('ezenum' as ValueDatatype, 'x' as never), /ezenum cannot be written: .*no fromString/);
  assert.throws(() => fieldInput('rating', 'ezsrrating' as WritableDatatype, 5 as never), /ezsrrating cannot be written: .*votes/);
  assert.throws(() => serializeFieldValue('mycompany_colour' as ValueDatatype, 'x' as never), /No value format for the datatype mycompany_colour/);
});

test('text datatypes', () => {
  assert.equal(serializeFieldValue('ezstring', 'Hello | world'), 'Hello | world');
  assert.equal(serializeFieldValue('eztext', 'line 1\nline 2'), 'line 1\nline 2');
  assert.equal(serializeFieldValue('ezisbn', '978-3-16-148410-0'), '978-3-16-148410-0');
  assert.equal(serializeFieldValue('ezidentifier', 'INV-0042'), 'INV-0042');
  assert.equal(serializeFieldValue('ezemail', 'ada@example.com'), 'ada@example.com');
  assert.throws(() => serializeFieldValue('ezemail', 'ada@example.com\nBcc: eve@example.com'), /control character/);
  assert.equal(serializeFieldValue('ezxmltext', '<?xml version="1.0" encoding="utf-8"?><section/>'), '<?xml version="1.0" encoding="utf-8"?><section/>');
});

test('integers stay in the kernel column, floats are finite, booleans 1 or 0', () => {
  assert.equal(serializeFieldValue('ezinteger', 42), '42');
  assert.equal(serializeFieldValue('ezinteger', -2147483648), '-2147483648');
  assert.equal(serializeFieldValue('ezinteger', 2147483647n), '2147483647');
  assert.throws(() => serializeFieldValue('ezinteger', 2147483648), /from -2147483648 to 2147483647/);
  assert.throws(() => serializeFieldValue('ezinteger', 9007199254740993n), /from -2147483648 to 2147483647/);
  assert.throws(() => serializeFieldValue('ezinteger', 1.5), /whole number/);
  assert.equal(serializeFieldValue('ezfloat', 2.5), '2.5');
  assert.equal(serializeFieldValue('ezfloat', 1e21), '1e+21');
  assert.throws(() => serializeFieldValue('ezfloat', Number.NaN), TypeError);
  assert.equal(serializeFieldValue('ezboolean', true), '1');
  assert.equal(serializeFieldValue('ezboolean', false), '0');
  assert.equal(serializeFieldValue('ezsubtreesubscription', true), '1');
  assert.equal(serializeFieldValue('ezsubtreesubscription', false), '0');
});

test('dates are Unix seconds, times H:M[:S]', () => {
  assert.equal(serializeFieldValue('ezdate', new Date('2026-01-01T00:00:00Z')), '1767225600');
  assert.equal(serializeFieldValue('ezdatetime', '2026-01-01T00:00:00Z'), '1767225600');
  assert.equal(serializeFieldValue('ezdatetime', 1767225600123), '1767225600');
  assert.equal(serializeFieldValue('ezdatetime', -1), '-1');
  assert.equal(serializeFieldValue('ezdate', '1793232000'), '1793232000'); // the kernel's toString() form
  assert.equal(serializeFieldValue('ezdate', ' 007 '), '7'); // the kernel refuses leading zeros
  assert.equal(serializeFieldValue('ezdate', '-0'), '0');
  assert.throws(() => serializeFieldValue('ezdate', 'tomorrow'), /Not a date/);
  assert.equal(serializeFieldValue('eztime', '13:45'), '13:45');
  assert.equal(serializeFieldValue('eztime', '13:45:10'), '13:45:10');
  assert.equal(serializeFieldValue('eztime', '9:5:0'), '9:5:0'); // the kernel's toString() form
  assert.throws(() => serializeFieldValue('eztime', '25:00'), /eztime takes/);
  assert.throws(() => serializeFieldValue('eztime', '12:60'), /eztime takes/);
  assert.throws(() => serializeFieldValue('eztime', 'aa:bb'), /eztime takes/);
});

test('selections, countries, keywords, links', () => {
  assert.equal(serializeFieldValue('ezselection', ['News', 'Opinion|Comment']), 'News|Opinion\\|Comment');
  assert.throws(() => serializeFieldValue('ezselection', []), /leaves the field as it is/);
  assert.throws(() => serializeFieldValue('ezurl', ''), /leaves the field as it is/);
  assert.throws(() => serializeFieldValue('ezidentifier', ''), /leaves the field as it is/);
  assert.throws(() => serializeFieldValue('ezoption', { name: '', options: [] }), /leaves the field as it is/);
  assert.equal(serializeFieldValue('ezcountry', ['de', 'AT']), 'DE,AT');
  assert.throws(() => serializeFieldValue('ezcountry', 'DEU'), /two-letter/);
  assert.throws(() => serializeFieldValue('ezcountry', ['DE,AT']), /two-letter/);
  assert.equal(serializeFieldValue('ezkeyword', ['cms', 'php']), 'cms, php');
  assert.throws(() => serializeFieldValue('ezkeyword', ['a, b']), /comma/);
  assert.throws(() => serializeFieldValue('ezkeyword', 'x'.repeat(256)), /255/);
  assert.equal(serializeFieldValue('ezurl', { url: 'https://example.com', text: 'Example | Co' }), 'https://example.com|Example | Co');
  assert.equal(serializeFieldValue('ezurl', 'https://example.com'), 'https://example.com');
  assert.throws(() => serializeFieldValue('ezurl', 'https://example.com/a|b'), /cannot hold a \|/);
  assert.throws(() => serializeFieldValue('ezurl', 'javascript:alert(1)'), /javascript: address/);
  assert.throws(() => serializeFieldValue('ezurl', ' Java&#115;cript&colon;alert(1)'), /javascript: address/);
  assert.throws(() => serializeFieldValue('ezurl', 'data:text/html,x'), /data: address/);
});

test('authors and matrices are escaped twice, as the kernel does', () => {
  assert.equal(serializeFieldValue('ezauthor', [{ name: 'Ada', email: 'ada@example.com' }, { name: 'Bob' }]), 'Ada|ada@example.com&Bob|');
  assert.equal(
    serializeFieldValue('ezauthor', [{ name: 'Ada | L', email: 'ada@example.com', id: 1 }, { name: 'B&b', email: '', id: 2 }]),
    'Ada \\\\| L|ada@example.com|1&B\\&b||2',
  );
  assert.throws(() => serializeFieldValue('ezauthor', [{ name: 'A', id: -1 }]), /author id/);
  assert.equal(serializeFieldValue('ezmatrix', [['a', 'b'], ['c', 'd&e']]), 'a|b&c|d\\&e');
});

test('relations', () => {
  assert.equal(serializeFieldValue('ezobjectrelation', 12), '12');
  assert.equal(serializeFieldValue('ezobjectrelation', null), '');
  assert.throws(() => serializeFieldValue('ezobjectrelation', 1.5), TypeError);
  assert.throws(() => serializeFieldValue('ezobjectrelation', -3), TypeError);
  assert.equal(serializeFieldValue('ezobjectrelationlist', [12, 34]), '12-34');
  assert.equal(serializeFieldValue('ezobjectrelationlist', []), '');
  assert.throws(() => serializeFieldValue('ezobjectrelationlist', [0]), /object ids/);
});

test('prices', () => {
  assert.equal(serializeFieldValue('ezprice', { price: 19.9, vatTypeId: 1, vatIncluded: true }), '19.9|1|1');
  assert.equal(serializeFieldValue('ezprice', { price: 10, vatTypeId: -1, vatIncluded: false }), '10|-1|0');
  assert.throws(() => serializeFieldValue('ezprice', { price: Infinity, vatTypeId: 1, vatIncluded: true }), /finite price/);
  assert.throws(() => serializeFieldValue('ezprice', { price: 1, vatTypeId: 1.5, vatIncluded: true }), /VAT type id/);
  assert.equal(
    serializeFieldValue('ezmultiprice', {
      vatTypeId: 1,
      vatIncluded: true,
      prices: [{ currency: 'EUR', value: 19.9 }, { currency: 'USD', value: 21.5, type: 'AUTO' }],
    }),
    '1|1|EUR|19.9|CUSTOM|USD|21.5|AUTO',
  );
  assert.equal(serializeFieldValue('ezmultiprice', { vatTypeId: 2, vatIncluded: false, prices: [] }), '2|2');
  assert.throws(() => serializeFieldValue('ezmultiprice', { vatTypeId: 1, vatIncluded: true, prices: [{ currency: '', value: 1 }] }), /currency code/);
  assert.throws(() => serializeFieldValue('ezmultiprice', { vatTypeId: 1, vatIncluded: true, prices: [{ currency: 'EUR', value: Number.NaN }] }), /finite number/);
  assert.throws(
    () => serializeFieldValue('ezmultiprice', { vatTypeId: 1, vatIncluded: true, prices: [{ currency: 'EUR', value: 1, type: 'LIMIT' as 'AUTO' }] }),
    /CUSTOM or AUTO/,
  );
  assert.equal(serializeFieldValue('ezproductcategory', 4), '|4');
  assert.equal(serializeFieldValue('ezproductcategory', 'Books | Media'), 'Books | Media|');
  assert.equal(serializeFieldValue('ezproductcategory', { name: 'Books', id: 4 }), 'Books|4');
  assert.throws(() => serializeFieldValue('ezproductcategory', 0), /category id/);
  assert.throws(() => serializeFieldValue('ezproductcategory', ''), /category name/);
});

test('options, option groups and ranges', () => {
  assert.equal(
    serializeFieldValue('ezoption', { name: 'Size | fit', options: [{ value: 'S', additionalPrice: 0 }, { value: 'L&XL', additionalPrice: 1.5 }] }),
    'Size \\| fit|S|0|L&XL|1.5',
  );
  assert.equal(serializeFieldValue('ezoption', { name: 'Gift wrap', options: [{ value: 'Yes' }] }), 'Gift wrap|Yes|');
  assert.throws(() => serializeFieldValue('ezoption', { name: 'x', options: [{ value: 'a', additionalPrice: Number.NaN }] }), /additional price/);
  assert.equal(
    serializeFieldValue('ezmultioption', {
      name: 'Set & more',
      groups: [
        { name: 'Colour', options: [{ value: 'Red', additionalPrice: 0 }, { value: 'Blue', additionalPrice: 2 }], defaultOption: 1 },
        { name: 'Size|x', options: [{ value: 'M', additionalPrice: 0 }, { value: 'L', additionalPrice: 1 }], defaultOption: 0 },
      ],
    }),
    'Set \\& more&Colour|2|Red|0|Blue|2&Size\\\\|x|3|M|0|L|1',
  );
  assert.equal(serializeFieldValue('ezmultioption', { groups: [{ name: 'A', options: [{ value: 'a' }] }] }), '&A||a|');
  assert.throws(() => serializeFieldValue('ezmultioption', { groups: [{ name: 'A', options: [{ value: 'a' }], defaultOption: 1 }] }), /defaultOption/);
  assert.equal(serializeFieldValue('ezrangeoption', { name: 'Length | cm', start: 10, stop: 100, step: 5 }), 'Length | cm|10|100|5');
  assert.throws(() => serializeFieldValue('ezrangeoption', { name: 'x', start: 0, stop: Infinity, step: 1 }), /the stop/);
});

test('places, links, selections and class lists of extensions', () => {
  assert.equal(
    serializeFieldValue('ezgmaplocation', { latitude: 52.52, longitude: 13.405, address: 'Unter den Linden |# 1, Berlin' }),
    '1|#52.52|#13.405|#Unter den Linden |# 1, Berlin',
  );
  assert.equal(serializeFieldValue('ezgmaplocation', { latitude: -33.9, longitude: 151.2 }), '1|#-33.9|#151.2|#');
  assert.equal(serializeFieldValue('ezgmaplocation', null), '');
  assert.throws(() => serializeFieldValue('ezgmaplocation', { latitude: Number.NaN, longitude: 0 }), /latitude/);

  assert.equal(
    serializeFieldValue('ngenhancedlink', { type: 'external', url: 'https://example.com/a', label: 'Example "A"', target: 'link_new_tab', rel: 'nofollow' }),
    '{"type":"external","url":"https://example.com/a","label":"Example \\"A\\"","target":"link_new_tab","rel_attribute":"nofollow"}',
  );
  assert.equal(
    serializeFieldValue('ngenhancedlink', { type: 'internal', contentId: 57, label: 'Home', suffix: '#top' }),
    '{"type":"internal","id":57,"label":"Home","suffix":"#top"}',
  );
  assert.equal(serializeFieldValue('ngenhancedlink', null), '');
  assert.throws(() => serializeFieldValue('ngenhancedlink', { type: 'internal', contentId: 0 }), /object ids/);
  assert.throws(() => serializeFieldValue('ngenhancedlink', { type: 'external', url: 'javascript:alert(1)' }), /javascript: address/);
  assert.throws(() => serializeFieldValue('ngenhancedlink', { type: 'external', url: 'https://x.example', target: 'embed' as 'link' }), /target/);

  assert.equal(serializeFieldValue('sckenhancedselection', 'red'), 'red');
  assert.equal(serializeFieldValue('sckenhancedselection', ['red', 'grün', 'a"b;c']), 'a:3:{i:0;s:3:"red";i:1;s:5:"grün";i:2;s:5:"a"b;c";}');
  assert.equal(serializeFieldValue('sckenhancedselection', ['i:5;']), 'a:1:{i:0;s:4:"i:5;";}'); // would be read as serialized PHP
  assert.equal(serializeFieldValue('sckenhancedselection', []), 'a:0:{}');
  assert.equal(serializeFieldValue('sckenhancedselection', ['\u{1F600}', 'a']), 'a:2:{i:0;s:4:"\u{1F600}";i:1;s:1:"a";}'); // bytes, not characters

  assert.equal(serializeFieldValue('ngclasslist', ['article', 'blog_post']), 'article,blog_post');
  assert.throws(() => serializeFieldValue('ngclasslist', ['article, blog_post']), /class identifiers/);
});

test('metadata is the XML the datatype stores', () => {
  const xml = serializeFieldValue('xrowmetadata', {
    title: 'Mobility & <stretching>',
    description: 'Ten "minutes" a day',
    keywords: ['mobility', 'health'],
    priority: '0.5',
    change: 'weekly',
    sitemapUse: true,
    canonicalUrl: 'https://example.com/a?b=1&c=2',
    ogImageAlt: "It's me",
    license: 'CC-BY-4.0',
    licenseHolder: 'Ada',
    licenseYear: 2026,
  });
  // what xrowMetaDataType::saveXML() writes for the content the datatype reads from it (Exponential 6.0.15)
  assert.equal(
    xml,
    '<?xml version="1.0" encoding="UTF-8"?>\n<MetaData><title>Mobility &amp; &lt;stretching&gt;</title><keywords>mobility,health</keywords>' +
      '<description>Ten "minutes" a day</description><canonical_url>https://example.com/a?b=1&amp;c=2</canonical_url>' +
      '<priority>0.5</priority><change>weekly</change><sitemap_use>1</sitemap_use><og_image/><og_image_width/><og_image_height/>' +
      "<og_image_alt>It's me</og_image_alt><og_image_type/><license>CC-BY-4.0</license><license_holder>Ada</license_holder>" +
      '<license_year>2026</license_year><license_custom_url/><license_custom_terms/></MetaData>\n',
  );
  assert.match(serializeFieldValue('xrowmetadata', { ogImage: 312 }), /<og_image>312<\/og_image>/);
  assert.match(serializeFieldValue('xrowmetadata', {}), /<sitemap_use>0<\/sitemap_use>/);
  assert.throws(() => serializeFieldValue('xrowmetadata', { keywords: ['a,b'] }), /comma/);
  assert.throws(() => serializeFieldValue('xrowmetadata', { title: 'Fish &amp; chips' }), /HTML entity/);
  assert.throws(() => serializeFieldValue('xrowmetadata', { title: 'bell\u0007' }), /control character/);
  assert.throws(() => serializeFieldValue('xrowmetadata', { ogImage: 0 }), /object ids/);
});

test('tags: all ids, then all keywords, all parents, all locales', () => {
  assert.equal(
    serializeFieldValue('eztags', [
      { id: 12, keyword: 'Mobility', parentId: 3, locale: 'eng-GB' },
      { keyword: 'Stretching', parentId: 12, locale: 'eng-GB' },
    ]),
    '12|#0|#Mobility|#Stretching|#3|#12|#eng-GB|#eng-GB',
  );
  assert.equal(serializeFieldValue('eztags', []), '');
  assert.throws(() => serializeFieldValue('eztags', [{ keyword: 'a|#b', parentId: 0, locale: 'eng-GB' }]), /\|#/);
  assert.throws(() => serializeFieldValue('eztags', [{ keyword: ' ', parentId: 0, locale: 'eng-GB' }]), /keyword/);
  assert.throws(() => serializeFieldValue('eztags', [{ keyword: 'a', parentId: -1, locale: 'eng-GB' }]), /parent tag id/);
});

test('fieldInput builds a FieldInput, with a format for rich text only, and uploads for files', () => {
  assert.deepEqual(fieldInput('name', 'ezstring', 'News'), { identifier: 'name', value: 'News' });
  assert.deepEqual(fieldInput('body', 'ezxmltext', 'One.\n\nTwo.', 'TEXT'), { identifier: 'body', value: 'One.\n\nTwo.', format: 'TEXT' });
  assert.throws(() => fieldInput('name', 'ezstring', 'x', 'HTML'), /Only ezxmltext takes a format/);
  const file = new Blob(['x']);
  assert.deepEqual(fieldInput('image', 'ezimage', { file, alternativeText: 'The team' }), { identifier: 'image', upload: file, value: 'The team' });
  assert.deepEqual(fieldInput('image', 'ezimage', { file }), { identifier: 'image', upload: file });
  assert.deepEqual(fieldInput('report', 'ezbinaryfile', { file, fileName: 'report.pdf' }), { identifier: 'report', upload: file, value: 'report.pdf' });
  assert.deepEqual(fieldInput('clip', 'ezmedia', { file }), { identifier: 'clip', upload: file });
  assert.throws(() => fieldInput('image', 'ezimage', { file, alternativeText: 'a|b' }), /cannot hold a \|/);
  assert.throws(() => fieldInput('image', 'ezimage', {} as { file: unknown }), /takes \{ file \}/);
  assert.throws(() => fieldInput('image', 'ezimage', { file }, 'TEXT'), /Only ezxmltext/);
  assert.throws(() => serializeFieldValue('ezimage' as ValueDatatype, 'x' as never), /takes a file/);
});

test('the GraphQL type of each datatype, and image variations', () => {
  assert.equal(DATATYPE_GRAPHQL_TYPES.ezimage, 'Image');
  assert.equal(DATATYPE_GRAPHQL_TYPES.ezselection, '[SelectionOption!]!');
  const image: Pick<Image, 'variations'> = { variations: [{ alias: 'small', url: '/s.jpg', width: 100, height: 50, mimeType: 'image/jpeg' }] };
  assert.equal(imageVariation(image, 'small')?.url, '/s.jpg');
  assert.equal(imageVariation(image, 'large'), null);
  assert.equal(imageVariation(null, 'small'), null);
});
