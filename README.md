# @exponentialcms/datatypes

Types and helpers for the field values of the GraphQL API of [Exponential](https://github.com/se7enxweb/exponential):

- **Value types** of the schema: `Image`, `ImageVariation`, `RichText`, `BinaryFile`, `Price`, `Link`,
  `SelectionOption`, `Country`, `Author`, `Matrix`, `GeoLocation`, `Rating`, `Metadata`, `EnhancedLink`, `OptionList`,
  `OptionGroup`, `Range`, `CurrencyPrice`, `EnumValue`, `Tag`, `Location`, `ContentBase`, `ContentConnection`.
- **The GraphQL type of every built-in datatype** (`DATATYPE_GRAPHQL_TYPES`), which `@exponentialcms/codegen` uses.
- **Serializers for mutations**: `serializeFieldValue()` and `fieldInput()` write a value in the string format the
  datatype reads (`fromString()`, the CSV import's format), and refuse a wrong value before anything is sent.

No runtime dependency, ESM and CommonJS, strict types. Node 20+ and modern browsers.

> Status: 1.0.0, not published yet.

## Reading

```ts
import type { Image, RichText } from '@exponentialcms/datatypes';
import { imageVariation } from '@exponentialcms/datatypes';

interface Article { title: string; intro: Pick<RichText, 'html'>; image: Pick<Image, 'alt' | 'variations'> | null }

const small = imageVariation(article.image, 'small');   // { alias, url, width, height, mimeType } | null
```

## Writing

```ts
import { fieldInput } from '@exponentialcms/datatypes';

const fields = [
  fieldInput('title', 'ezstring', 'Ten minutes of mobility'),
  fieldInput('intro', 'ezxmltext', 'First paragraph.\n\nSecond one.', 'TEXT'),
  fieldInput('publish_date', 'ezdatetime', new Date()),
  fieldInput('tags', 'ezkeyword', ['health', 'mobility']),
  fieldInput('kind', 'ezselection', ['News']),
  fieldInput('related', 'ezobjectrelationlist', [312, 318]),
];
// createContent(parentId: 556, classIdentifier: "ng_article", fields: $fields)
```

| Datatype | Value | Written as |
|---|---|---|
| `ezstring`, `eztext`, `ezemail`, `ezisbn`, `ezidentifier` | `string` | as it is |
| `ezxmltext` | `string`, with `format` `TEXT` or `HTML` (or the stored XML) | as it is |
| `ezinteger` | whole `number` or `bigint` | digits |
| `ezfloat` | finite `number` | the number |
| `ezboolean` | `boolean` | `1` or `0` |
| `ezdate`, `ezdatetime` | `Date`, epoch milliseconds or an ISO 8601 string | Unix time in seconds |
| `eztime` | `HH:MM[:SS]` or a `Date` | `HH:MM[:SS]` |
| `ezselection` | option names | names joined by `|` (escaped) |
| `ezcountry` | country codes | joined by `,` |
| `ezkeyword` | keywords | joined by `, ` |
| `ezurl` | a URL, or `{ url, text }` | `url|text` |
| `ezauthor` | `{ name, email? }[]` | `name|email` joined by `&` |
| `ezmatrix` | rows of cells | cells by `|`, rows by `&` (escaped) |
| `ezobjectrelation`, `ezobjectrelationlist` | object ids | ids joined by `-` |
| `ezprice` | `{ price, vatTypeId, vatIncluded }` | `price|vatTypeId|1 or 0` |

Files (`ezimage`, `ezbinaryfile`, `ezmedia`) are never values: they go as multipart uploads (`FILE_DATATYPES`).

## License

GNU General Public License v2.0 or (at your option) any later version. Copyright (C) Exponential Foundation and 7x.
