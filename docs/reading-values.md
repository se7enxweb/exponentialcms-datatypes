# Reading values (deep dive)

**What this is.** Every value type of `@exponentialcms/datatypes`: which datatype answers it, the GraphQL selection
that fills it, which fields can be `null` and why, and how to use them well. **When to use it.** Typing the answers of
queries by hand, or understanding the types `@exponentialcms/codegen` generates.

Quick example:

```ts
import type { ContentBase, Image, RichText } from '@exponentialcms/datatypes';

type ArticleTeaser = Pick<ContentBase, 'id' | 'name' | 'url' | 'published'> & {
  intro: Pick<RichText, 'excerpt'>;
  image: Pick<Image, 'alt' | 'variations'> | null;
};
```

## The rule of thumb

The value types are **full shapes**: every field the schema has. A query asks for some of them, so use `Pick<>` (or
generated types) for what you ask. Most fields are `T | null`, because the server answers `null` when it has no value
(an empty field, an image alias that failed, content the user may not read). Lists are never `null`; they are empty.

## Content and lists

| Type | GraphQL | Notes |
|---|---|---|
| `ContentBase` | the interface `Content` | `id`, `remoteId`, `name`, `classIdentifier`, `className`, `published`/`modified` (ISO 8601, may be null for drafts), `language` (what was read), `languages`, `mainLanguage`, owner, section, `url`, `urlAlias`, `location` (how it was reached), `mainLocation`, `locations` (only those the user may read) |
| `Location` | `Location` | `pathString` (`/1/2/556/868/`) lists the ancestors; `hidden` is hidden itself, `invisible` hidden by an ancestor; `depth` 1 is below the top |
| `ContentConnection<T>` | `ContentConnection` | `totalCount` costs a count query, ask for it only when shown; `nodes` and `edges` hold the same items; `pageInfo.endCursor` is the next `after` |
| `IsoDateTime`, `IsoDate`, `IsoTime` | `String` | aliases of `string` that name the format |

```graphql
{ children(parentId: 556, first: 10) { totalCount nodes { id name url published } pageInfo { hasNextPage endCursor } } }
```

## Media

| Type | Datatype | Selection | Null when |
|---|---|---|---|
| `Image` | `ezimage` | `alt url(alias:) width(alias:) height(alias:) mimeType(alias:) variations(aliases: [...]) { alias url width height mimeType }` | the field is empty (`url`, sizes); no alt text (`alt`) |
| `ImageVariation` | (part of `Image`) | as above | an alias that could not be made |
| `BinaryFile` | `ezbinaryfile`, `ezmedia` | `fileName mimeType size url` | the field is empty |
| `RichText` | `ezxmltext` | `html text xml excerpt(length: 200)` | the field is empty |

- Sizes of an image are aliases of the site's `image.ini`. Unknown alias names are refused with `BAD_USER_INPUT`.
- `imageVariation(image, alias)` picks one from `variations`.
- `RichText.html` is rendered by the server from editors' content. Sanitize before rendering if editors are not
  fully trusted; `@exponentialcms/richtext` renders the XML with an allow-list.

## Commerce

| Type | Datatype | Notes |
|---|---|---|
| `Price` | `ezprice` | `price` as stored; `incVat`, `exVat`; `vatPercent` |
| `CurrencyPrice` | `ezmultiprice` (`[CurrencyPrice!]!`) | `currency` code, `value`, `type` (the kernel's price type) |
| `OptionList`, `Option` | `ezoption` | `options[].additionalPrice` |
| `OptionGroup` | `ezmultioption` (`[OptionGroup!]!`) | |
| `Range` | `ezrangeoption` | `start`, `stop`, `step` |
| `EnumValue` | `ezenum` (`[EnumValue!]!`) | `element`, `value` |

## Structured values

| Type | Datatype | Notes |
|---|---|---|
| `Link` | `ezurl` | `url`, `text` |
| `EnhancedLink<T>` | `ngenhancedlink` | `type` `internal` or `external`; `content` (type it with `T`) is null when not readable |
| `SelectionOption` | `ezselection` (`[SelectionOption!]!`) | `id`, `name` of the chosen options |
| `Country` | `ezcountry` (`[Country!]!`) | `code`, `name` |
| `Author` | `ezauthor` (`[Author!]!`) | `name` only: e-mail addresses are never answered |
| `Matrix` | `ezmatrix` | `columns` names, `rows` of cells (a cell may be null) |
| `GeoLocation` | `ezgmaplocation` | `latitude`, `longitude`, `address` |
| `Rating` | `ezsrrating` | `average` null without votes, `count` |
| `Metadata` | `xrowmetadata` | SEO title, description, keywords, sitemap fields, canonical URL |
| `Tag` | `eztags` (`[Tag!]!`) | while eztags is active; synonyms have `isSynonym` and `mainTagId` |

## Scalars and unmapped datatypes

`ezstring`, `eztext`, `ezemail`, `ezisbn`, `ezidentifier`, `ezdate`, `ezdatetime`, `eztime`, `ezproductcategory`
answer `String`; `ezinteger` `Int`; `ezfloat` `Float`; `ezboolean` and `ezsubtreesubscription` `Boolean`;
`ezkeyword`, `sckenhancedselection`, `ngclasslist` `[String!]!`. Relations answer content: `ezobjectrelation` a
`Content` (`ContentBase` plus the class's fields), `ezobjectrelationlist` `[Content!]!` (unreadable items left out).
Every datatype the kernel does not map answers its text form as `String`.

## Null-safety patterns

```ts
import type { Image, Price } from '@exponentialcms/datatypes';

const priceLabel = (p: Pick<Price, 'incVat'> | null): string => (p?.incVat == null ? 'on request' : p.incVat.toFixed(2));
const hasPicture = (img: Pick<Image, 'variations'> | null): boolean => (img?.variations ?? []).some((v) => v.url !== null);
```

## Long-term maintenance

- Fields are only ever **added** to value types in minor versions; a field that becomes required or narrower is a
  major change ([upgrading.md](upgrading.md)). `Pick<>` keeps your code immune to additions.
- When the site changes a class, regenerate types (`@exponentialcms/codegen`) and compare the schema hash.
