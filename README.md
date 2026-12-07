# @exponentialcms/datatypes

[![CI](https://github.com/se7enxweb/exponentialcms-datatypes/actions/workflows/ci.yml/badge.svg)](https://github.com/se7enxweb/exponentialcms-datatypes/actions/workflows/ci.yml) [![License: MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later](https://img.shields.io/badge/license-MIT%20OR%20LGPL--2.1--or--later%20OR%20GPL--2.0--or--later-blue)](LICENSING.md) ![npm: not published yet](https://img.shields.io/badge/npm-not%20published%20yet-lightgrey)

Types and helpers for the field values of the GraphQL API of [Exponential](https://github.com/se7enxweb/exponential),
the maintained PHP CMS: the value types of the schema, the GraphQL type of every built-in datatype, and the string
formats mutations write field values in. No runtime dependency, ESM and CommonJS, strict types, pure functions that
run anywhere JavaScript does.

> Status: 1.0.0, not published to npm yet (see [installation](docs/installation.md)).

> New here? The [5-minute Hello World](https://github.com/se7enxweb/create-exponentialcms/blob/main/docs/getting-started.md) runs Exponential 6 in a container and puts a typed query on a page.

## 30-second quick start

```bash
npm install @exponentialcms/datatypes
```

```ts
import { fieldInput, imageVariation, type Image, type RichText } from '@exponentialcms/datatypes';

// reading: type what your query asks for
interface Article { title: string; intro: Pick<RichText, 'html'>; image: Pick<Image, 'alt' | 'variations'> | null }
declare const loaded: Article;
const small = imageVariation(loaded.image, 'small');   // { alias, url, width, height, mimeType } | null

// writing: the fields of createContent / updateContent, in each datatype's format
const fields = [
  fieldInput('title', 'ezstring', 'Ten minutes of mobility'),
  fieldInput('intro', 'ezxmltext', 'First paragraph.\n\nSecond one.', 'TEXT'),
  fieldInput('publish_date', 'ezdatetime', new Date()),
  fieldInput('tags', 'ezkeyword', ['health', 'mobility']),
  fieldInput('kind', 'ezselection', ['News']),
  fieldInput('related', 'ezobjectrelationlist', [312, 318]),
];
```

`npm run build && npm run examples` runs 15 examples, one against a mock end point.

## Features

- **Value types** of every schema type: `Image`, `ImageVariation`, `RichText`, `BinaryFile`, `Price`, `Link`,
  `SelectionOption`, `Country`, `Author`, `Matrix`, `GeoLocation`, `Rating`, `Metadata`, `EnhancedLink`, `Option`,
  `OptionList`, `OptionGroup`, `Range`, `CurrencyPrice`, `EnumValue`, `Tag`, `Location`, `ContentBase`,
  `ContentConnection`, and `IsoDateTime`, `IsoDate`, `IsoTime`.
- **The datatype mapping**: the GraphQL type of the 38 built-in datatypes (`DATATYPE_GRAPHQL_TYPES`), the TypeScript
  type of each GraphQL type (`GraphQLValueTypes`), and the file datatypes (`FILE_DATATYPES`).
  `@exponentialcms/codegen` builds on it.
- **Serializers for mutations**: `serializeFieldValue()` and `fieldInput()` write every built-in datatype that can be
  written: 33 as a value in the format their `fromString()` reads (the CSV import's, checked against the Exponential
  6.0.15 kernel), with the kernel's escaping (`implodeStr()`), and the 3 file datatypes as uploads. They refuse a value
  the datatype would refuse, ignore or read differently, before anything is sent. The 2 datatypes that cannot be
  written (`ezenum`, `ezsrrating`: no `fromString()` in the kernel) are listed with the reason in
  `READ_ONLY_DATATYPES`.
- **`imageVariation()`** picks an image alias from the variations a query asked for.

| Datatype | Value | Written as |
|---|---|---|
| `ezstring`, `eztext`, `ezemail`, `ezisbn`, `ezidentifier` | `string` | as it is |
| `ezxmltext` | `string`, with `format` `TEXT` or `HTML` (or the stored XML) | as it is |
| `ezinteger` | whole `number` or `bigint` (32-bit) | digits |
| `ezfloat` | finite `number` | the number |
| `ezboolean` | `boolean` | `1` or `0` |
| `ezdate`, `ezdatetime` | `Date`, epoch milliseconds, an ISO 8601 string or Unix seconds as digits | Unix time in seconds |
| `eztime` | `H:M[:S]` or a `Date` | `H:M[:S]` |
| `ezselection` | option names | names joined by `\|` (escaped) |
| `ezcountry` | country codes | joined by `,` |
| `ezkeyword` | keywords | joined by `, ` |
| `ezurl` | a URL, or `{ url, text }` | `url\|text` |
| `ezauthor` | `{ name, email?, id? }[]` | `name\|email\|id` joined by `&` |
| `ezmatrix` | rows of cells | cells by `\|`, rows by `&` (escaped) |
| `ezobjectrelation`, `ezobjectrelationlist` | object ids | ids joined by `-` |
| `ezprice` | `{ price, vatTypeId, vatIncluded }` | `price\|vatTypeId\|1 or 0` |
| `ezmultiprice` | `{ vatTypeId, vatIncluded, prices }` | VAT type, `1` or `2`, then currency, value, `CUSTOM`/`AUTO` by `\|` |
| `ezoption`, `ezmultioption`, `ezrangeoption` | option set, option groups, range | the kernel's `\|` and `&` lists |
| `ezproductcategory` | a category id or name | `\|id` or `name\|` |
| `ezsubtreesubscription` | `boolean` | `1` or `0` |
| `ezgmaplocation` | `{ latitude, longitude, address? }` | `1\|#lat\|#lng\|#address` |
| `eztags` | `{ id?, keyword, parentId, locale }[]` | ids, keywords, parents, locales by `\|#` |
| `xrowmetadata` | title, description, keywords, sitemap, canonical URL ... | the datatype's `<MetaData>` XML |
| `ngenhancedlink` | an internal (content id) or external link | the datatype's JSON |
| `sckenhancedselection`, `ngclasslist` | identifiers | serialized list / joined by `,` |
| `ezimage`, `ezbinaryfile`, `ezmedia` | `{ file, alternativeText? }` / `{ file, fileName? }` | a multipart upload (`FieldInput.upload`) |
| `ezenum`, `ezsrrating` | | not written: no `fromString()` in the kernel (`READ_ONLY_DATATYPES`) |

## Compatibility

| | Supported | Tested in CI |
|---|---|---|
| Node.js | 20, 22, 24 | yes |
| Bun, Deno 2, Cloudflare Workers, edge functions, browsers, React Native | current versions | no (core JavaScript only) |
| TypeScript | 5.x (built with 5.9) | yes |
| Module formats | ESM and CommonJS, both typed | yes |
| Exponential | 6.0 and later (GraphQL API) | no server needed by this package |

## Documentation

Start at **[docs/README.md](docs/README.md)**, with reading paths for beginners, framework developers, operations and
maintainers.

| | |
|---|---|
| [Getting started](docs/getting-started.md) | the first half hour |
| [Installation](docs/installation.md) | package managers and runtimes |
| [Configuration](docs/configuration.md) | every parameter and input type |
| [API reference](docs/api-reference.md) | every export, generated from the source |
| [Value formats](docs/value-formats.md) | the exact text of every datatype |
| [Reading values](docs/reading-values.md), [Writing mutations](docs/writing-mutations.md), [Datatype mapping](docs/datatype-mapping.md) | deep dives |
| [Errors](docs/errors.md), [Authentication](docs/authentication.md), [Caching](docs/caching.md), [SSR, SSG and the edge](docs/rendering-ssr-ssg-edge.md), [Languages](docs/i18n.md) | guides |
| [Testing](docs/testing.md), [Security](docs/security.md), [Performance](docs/performance.md) | guides |
| [Exponential background](docs/exponential-background.md) | the server |
| [Troubleshooting](docs/troubleshooting.md), [FAQ](docs/faq.md), [Glossary](docs/glossary.md) | help |
| [Upgrading](docs/upgrading.md), [Maintainers](docs/maintainers.md) | policy and development |
| [Examples](examples/README.md) | 15 runnable programs |

## Development

```bash
npm ci
npm run lint && npm run typecheck && npm test && npm run build && npm run docs:check && npm run examples
```

## License

Available under the MIT License, the GNU Lesser General Public License v2.1 or later, or the GNU General Public
License v2.0 or later, at your choice: `MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later`.

Copyright (c) 2026 7x (se7enx.com); Copyright (C) Exponential Foundation and 7x. See [LICENSING.md](LICENSING.md)
and the license texts [LICENSE-MIT](LICENSE-MIT), [LICENSE-LGPL-2.1-or-later](LICENSE-LGPL-2.1-or-later) and
[LICENSE-GPL-2.0-or-later](LICENSE-GPL-2.0-or-later).
