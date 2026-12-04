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
datatype in `kernel/classes/datatypes/`.

## The table

| Datatype | Accepts | Written as | Example in | Example out |
|---|---|---|---|---|
| `ezstring` | `string` | as it is | `'Hello'` | `Hello` |
| `eztext` | `string` | as it is (newlines kept) | `'a\nb'` | `a` newline `b` |
| `ezemail` | `string` | as it is | `'ada@example.com'` | `ada@example.com` |
| `ezisbn` | `string` | as it is | `'978-3-16-148410-0'` | same |
| `ezidentifier` | `string` | as it is | `'INV-0042'` | same |
| `ezxmltext` | `string` | as it is; `format` says how the server reads it | `'<p>Hi</p>'` + `HTML` | `<p>Hi</p>` |
| `ezinteger` | whole `number`, `bigint` | decimal digits | `-7`, `2n ** 60n` | `-7`, `1152921504606846976` |
| `ezfloat` | finite `number` | `String(n)`: dot decimal, exponent for very large or small | `3.25`, `1e21` | `3.25`, `1e+21` |
| `ezboolean` | `boolean` | `1` or `0` | `true` | `1` |
| `ezdate` | `Date`, epoch ms, date string | Unix seconds, floored | `'2026-10-29'` | `1793232000` |
| `ezdatetime` | `Date`, epoch ms, date string | Unix seconds, floored | `'2026-10-29T13:45:00Z'` | `1793281500` |
| `eztime` | `H:MM[:SS]` text, or a `Date` | the text, or local `HH:MM:SS` | `'09:30'` | `09:30` |
| `ezselection` | name or names | `implodeStr(names, '\|')` | `['A\|B', 'C']` | `A\|B` escaped: `A\\|B\|C` |
| `ezcountry` | code or codes | joined by `,` | `['DE', 'AT']` | `DE,AT` |
| `ezkeyword` | keyword or keywords | joined by `, ` | `['a', 'b']` | `a, b` |
| `ezurl` | URL or `{ url, text? }` | `url` or `url\|text` | `{ url: 'https://x.example', text: 'X' }` | `https://x.example\|X` |
| `ezauthor` | `{ name, email? }[]` | each `implodeStr([name, email ?? ''], '\|')`, all `implodeStr(..., '&')` | `[{ name: 'Ada' }]` | `Ada\|` |
| `ezmatrix` | `string[][]` | each row `implodeStr(cells, '\|')`, all `implodeStr(rows, '&')` | `[['a', 'b'], ['c', 'd']]` | `a\|b&c\|d` |
| `ezobjectrelation` | object id or `null` | the id, or empty | `312`, `null` | `312`, `` (empty) |
| `ezobjectrelationlist` | object ids | joined by `-` | `[312, 318]` | `312-318` |
| `ezprice` | `{ price, vatTypeId, vatIncluded }` | `price\|vatTypeId\|1 or 0` | `{ price: 19.9, vatTypeId: 1, vatIncluded: true }` | `19.9\|1\|1` |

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

## Dates

- A `number` is **milliseconds** since 1970, like `Date.now()`; the text is **seconds**.
- Milliseconds are dropped by flooring, also before 1970 (`-0.5 s` becomes `-1`).
- A string is read by `new Date(string)`: ISO 8601 with a zone is exact; `'2026-10-29'` is midnight UTC; strings
  without a zone (`'2026-10-29T13:45'`) are local time of the runtime. Prefer full ISO 8601 with `Z` or an offset.
- `ezdate` is meant as a day, but what is sent is an instant; the site shows it in its own time zone. For a calendar
  date, passing noon UTC of that day keeps the day the same in every time zone from UTC-11 to UTC+11.

## Times

- Text must match `H:MM`, `HH:MM`, `H:MM:SS` or `HH:MM:SS`, hours 0 to 23, minutes and seconds 00 to 59. It is
  written exactly as given (a single-digit hour stays single-digit).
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
request.

## Datatypes without a format here

Every datatype the kernel maps but `FieldValueInputs` does not list (`ezgmaplocation`, `ezsrrating`, `xrowmetadata`,
`ngenhancedlink`, `eztags`, `ezoption`, `ezmultioption`, `ezrangeoption`, `ezmultiprice`, `ezenum`,
`ezsubtreesubscription`, `ezproductcategory`, `sckenhancedselection`, `ngclasslist`) has no
serializer in this package. If the server's datatype implements `fromString()`, write `{ identifier, value }` yourself
in that datatype's CSV format; otherwise it cannot be written through mutations.
