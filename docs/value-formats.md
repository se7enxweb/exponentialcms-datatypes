# Value formats of mutations (deep dive)

**What this is.** The exact text `serializeFieldValue()` writes for every datatype, why each format is what it is,
the escaping rules, and the edge cases. **When to use it.** Writing fields of `createContent`, `updateContent` or
`translateContent`, importing data, or debugging a value the server stored differently than expected.

Quick example:

```ts
import { serializeFieldValue } from '@exponentialcms/datatypes';

serializeFieldValue('ezdatetime', '2026-10-29T13:45:00Z');      // '1793281500'
serializeFieldValue('ezselection', ['Pros | Cons', 'Other']);   // 'Pros \\| Cons|Other'
serializeFieldValue('ezauthor', [{ name: 'Ada', email: 'ada@example.com' }]); // 'Ada|ada@example.com'
```

## Where the formats come from

A mutation writes each field as a string, `FieldInput.value`. The server hands it to the datatype's `fromString()`,
the same function the CSV import uses. So the format of each datatype is the format of Exponential's CSV import. Lists
are joined the way the kernel's `eZStringUtils::implodeStr()` joins them and split the way `explodeStr()` splits them:
a backslash escapes the delimiter and itself.

The kernel's reference: `doc/eng-us/features/6.0/graphql.md` ("Fields: FieldInput") and the `fromString()` of each
datatype in `kernel/classes/datatypes/` (and in the extension of an extension datatype: `ezgmaplocation`,
`xrowmetadata`, `ngenhancedlink`, `sckenhancedselection`, `ngclasslist`, `eztags`). Every format below was checked
against the `fromString()` and `toString()` of Exponential 6.0.15: the text written here is read back by
`fromString()` and written out again unchanged by `toString()`.

## The table

| Datatype | Accepts | Written as | Example in | Example out |
|---|---|---|---|---|
| `ezstring` | `string` | as it is | `'Hello'` | `Hello` |
| `eztext` | `string` | as it is (newlines kept) | `'a\nb'` | `a` newline `b` |
| `ezemail` | `string` | as it is | `'ada@example.com'` | `ada@example.com` |
| `ezisbn` | `string` | as it is | `'978-3-16-148410-0'` | same |
| `ezidentifier` | `string` | as it is | `'INV-0042'` | same |
| `ezxmltext` | `string` | as it is; `format` says how the server reads it | `'<p>Hi</p>'` + `HTML` | `<p>Hi</p>` |
| `ezinteger` | whole `number`, `bigint`, -2147483648 to 2147483647 | decimal digits | `-7`, `2n ** 30n` | `-7`, `1073741824` |
| `ezfloat` | finite `number` | `String(n)`: dot decimal, exponent for very large or small | `3.25`, `1e21` | `3.25`, `1e+21` |
| `ezboolean` | `boolean` | `1` or `0` | `true` | `1` |
| `ezdate` | `Date`, epoch ms, date string, string of digits (Unix seconds) | Unix seconds, floored | `'2026-10-29'` | `1793232000` |
| `ezdatetime` | `Date`, epoch ms, date string, string of digits (Unix seconds) | Unix seconds, floored | `'2026-10-29T13:45:00Z'` | `1793281500` |
| `eztime` | `H:M[:S]` text, or a `Date` | the text, or local `HH:MM:SS` | `'09:30'` | `09:30` |
| `ezselection` | name or names (at least one) | `implodeStr(names, '\|')` | `['A\|B', 'C']` | `A\|B` escaped: `A\\|B\|C` |
| `ezcountry` | code or codes, two letters | upper case, joined by `,` | `['de', 'AT']` | `DE,AT` |
| `ezkeyword` | keyword or keywords | joined by `, ` | `['a', 'b']` | `a, b` |
| `ezurl` | URL or `{ url, text? }` | `url` or `url\|text` | `{ url: 'https://x.example', text: 'X' }` | `https://x.example\|X` |
| `ezauthor` | `{ name, email?, id? }[]` | each `implodeStr([name, email ?? '', id?], '\|')`, all `implodeStr(..., '&')` | `[{ name: 'Ada' }]` | `Ada\|` |
| `ezmatrix` | `string[][]` | each row `implodeStr(cells, '\|')`, all `implodeStr(rows, '&')` | `[['a', 'b'], ['c', 'd']]` | `a\|b&c\|d` |
| `ezobjectrelation` | object id or `null` | the id, or empty | `312`, `null` | `312`, `` (empty) |
| `ezobjectrelationlist` | object ids | joined by `-` | `[312, 318]` | `312-318` |
| `ezprice` | `{ price, vatTypeId, vatIncluded }` | `price\|vatTypeId\|1 or 0` | `{ price: 19.9, vatTypeId: 1, vatIncluded: true }` | `19.9\|1\|1` |
| `ezmultiprice` | `{ vatTypeId, vatIncluded, prices: { currency, value, type? }[] }` | `implodeStr([vatTypeId, 1 or 2, currency, value, CUSTOM or AUTO, ...], '\|')` | `{ vatTypeId: 1, vatIncluded: true, prices: [{ currency: 'EUR', value: 19.9 }] }` | `1\|1\|EUR\|19.9\|CUSTOM` |
| `ezoption` | `{ name, options: { value, additionalPrice? }[] }` | `implodeStr([name, value, price, value, price ...], '\|')` | `{ name: 'Size', options: [{ value: 'S', additionalPrice: 0 }] }` | `Size\|S\|0` |
| `ezmultioption` | `{ name?, groups: { name, options, defaultOption? }[] }` | each group `implodeStr([name, default option id, value, price ...], '\|')`, all `implodeStr([set name, ...groups], '&')` | `{ groups: [{ name: 'Colour', options: [{ value: 'Red' }], defaultOption: 0 }] }` | `&Colour\|1\|Red\|` |
| `ezrangeoption` | `{ name, start, stop, step }` | `name\|start\|stop\|step` | `{ name: 'Length', start: 10, stop: 100, step: 5 }` | `Length\|10\|100\|5` |
| `ezproductcategory` | id (`number`), name (`string`), or `{ name, id }` | `\|id`, `name\|`, `name\|id` | `4`, `'Books'` | `\|4`, `Books\|` |
| `ezsubtreesubscription` | `boolean` | `1` or `0` | `true` | `1` |
| `ezgmaplocation` | `{ latitude, longitude, address? }` or `null` | `1\|#latitude\|#longitude\|#address`, or empty | `{ latitude: 52.52, longitude: 13.405, address: 'Berlin' }` | `1\|#52.52\|#13.405\|#Berlin` |
| `eztags` | `{ id?, keyword, parentId, locale }[]` | all ids, all keywords, all parent ids, all locales, joined by `\|#` | `[{ id: 12, keyword: 'Mobility', parentId: 3, locale: 'eng-GB' }]` | `12\|#Mobility\|#3\|#eng-GB` |
| `xrowmetadata` | `{ title?, description?, keywords?, priority?, change?, sitemapUse?, canonicalUrl?, ogImage?, ogImageAlt?, license? ... }` | the `<MetaData>` XML the datatype stores | `{ title: 'A & B' }` | `<?xml ...?>` `<MetaData><title>A &amp; B</title>...` |
| `ngenhancedlink` | `{ type: 'internal', contentId, label?, target?, suffix?, rel? }`, `{ type: 'external', url, label?, target?, rel? }` or `null` | the JSON the datatype stores (`type`, `id` or `url`, `label`, `target`, `suffix`, `rel_attribute`) | `{ type: 'internal', contentId: 57 }` | `{"type":"internal","id":57}` |
| `sckenhancedselection` | identifier or identifiers | one: as it is; several: a PHP `serialize()` list | `['red', 'blue']` | `a:2:{i:0;s:3:"red";i:1;s:4:"blue";}` |
| `ngclasslist` | class identifier or identifiers | joined by `,` | `['article', 'blog_post']` | `article,blog_post` |

(In the table `\|` is a `|`, escaped for Markdown.)

## Escaping

`implodeStr(values, delimiter)`:

1. doubles every backslash in a value;
2. puts a backslash before every occurrence of the delimiter in a value;
3. joins with the delimiter.

```ts
import { implodeStr } from '@exponentialcms/datatypes';

implodeStr(['Pros | Cons', 'C:\\Temp']); // the text: Pros \| Cons|C:\\Temp
```

Nested lists (`ezauthor`, `ezmatrix`) are escaped twice: the inner level for `|`, then the outer level for `&`, which
doubles the backslashes the inner level wrote. A cell `a|b` therefore ends as `a\\|b` in the text. The kernel undoes
both levels in the same order. Never escape by hand before calling: you would escape twice.

What is **not** escaped, and therefore refused or left to you:

| Datatype | Delimiter | Handling |
|---|---|---|
| `ezkeyword` | `,` | the kernel splits at every comma: a keyword with a comma is refused |
| `ezurl` | `\|` | the kernel splits at the first bar: a URL with a bar is refused (write it as `%7C`); the text may hold bars |
| `ezcountry` | `,` | not escaped; country codes never hold a comma |
| `ezobjectrelationlist` | `-` | ids are checked to be positive whole numbers |
| `ezprice` | `\|` | numbers only |
| `ezrangeoption` | `\|` | not escaped: the kernel reads the last three parts as the numbers, so the name may hold bars |
| `ezproductcategory` | `\|` | the kernel reads the id after the last bar: a name alone is written with a bar after it |
| `ezgmaplocation` | `\|#` | the address may hold `\|#`: the kernel splits into four parts at most |
| `eztags` | `\|#` | not escaped: a keyword or locale with `\|#` is refused |
| `ngclasslist` | `,` | class identifiers are letters, digits and `_` |
| `xrowmetadata` | XML, `,` | XML-escaped; a keyword with a comma, a control character, or an HTML entity such as `&amp;` (the datatype decodes it once more) is refused |

## Dates

- A `number` is **milliseconds** since 1970, like `Date.now()`; the text is **seconds**.
- A string of digits (`'1793232000'`) is already Unix **seconds**, the form the kernel's `toString()` writes; it is
  written unchanged (leading zeros dropped, which the kernel refuses).
- Milliseconds are dropped by flooring, also before 1970 (`-0.5 s` becomes `-1`).
- A string is read by `new Date(string)`: ISO 8601 with a zone is exact; `'2026-10-29'` is midnight UTC; strings
  without a zone (`'2026-10-29T13:45'`) are local time of the runtime. Prefer full ISO 8601 with `Z` or an offset.
- `ezdate` is meant as a day, but what is sent is an instant; the site shows it in its own time zone. For a calendar
  date, passing noon UTC of that day keeps the day the same in every time zone from UTC-11 to UTC+11.

## Times

- Text is `H:M` or `H:M:S` with one to four digits per part (the kernel's own `toString()` writes `9:5:0`), hours 0
  to 23, minutes and seconds 0 to 59. It is written exactly as given (a single-digit hour stays single-digit).
- A `Date` is written as `HH:MM:SS` of its **local** time in the runtime. On servers that is usually UTC.

## Rich text

`ezxmltext` values are written as they are; the `format` of `fieldInput()` tells the server how to read them:

| `format` | Server reads |
|---|---|
| `TEXT` | plain text; each block of text parted by an empty line becomes a paragraph |
| `HTML` | simple HTML: `p`, `h1` to `h6`, `strong`, `em`, `a`, lists, tables; markup it does not know is dropped |
| none | the datatype's stored XML (what `RichText.xml` answers) |

## Files

`ezimage`, `ezbinaryfile` and `ezmedia` (`FILE_DATATYPES`) have no value format: a path or URL in a value would let a
client import any file of the server, so the server refuses it. Send the file as `FieldInput.upload` in a multipart
request. `fieldInput()` builds the field: the file goes into `upload`, and the text the server stores with it into
`value`: the alternative text of an image, the file name shown for a file or a media file (without it, the server
takes the uploaded file's name). The server turns a `|` in that text into a space, so a `|` is refused.

```ts
import { fieldInput } from '@exponentialcms/datatypes';

const photo = new Blob([new Uint8Array([0xff, 0xd8])], { type: 'image/jpeg' });
fieldInput('image', 'ezimage', { file: photo, alternativeText: 'The team' }); // { identifier, upload: photo, value: 'The team' }
fieldInput('report', 'ezbinaryfile', { file: photo, fileName: 'report.pdf' });
```

## Empty values

`fromString()` of `ezselection`, `ezurl`, `ezidentifier`, `ezoption` and `ezmultioption` keeps the stored value when it
is given an empty text, so such a field cannot be emptied through a mutation. An empty value for them is refused
instead of sent. `ezobjectrelation` (`null`), `ezobjectrelationlist` (`[]`), `ezgmaplocation` (`null`),
`ngenhancedlink` (`null`), `sckenhancedselection` (`[]`), `ngclasslist` (`[]`) and `eztags` (`[]`) are emptied by their
empty value.

## Datatypes that cannot be written

Two of the 38 have no `fromString()` in the kernel: the server ignores a value for them (the mutation succeeds and
nothing is stored). `READ_ONLY_DATATYPES` lists them with the reason, and both serializers refuse them with it.

| Datatype | Why |
|---|---|
| `ezenum` | eZEnumType does not implement `fromString()`; its values are set in the edit form only |
| `ezsrrating` | the rating is computed from the votes of visitors (the star rating's rate action); ezsrRatingType has no `fromString()` |

Any datatype outside the 38 (from another extension, or your own) has no serializer here. If its `fromString()` reads a
text, write `{ identifier, value }` yourself in that format.
