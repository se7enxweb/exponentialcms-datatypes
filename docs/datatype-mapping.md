# The datatype mapping (deep dive)

**What this is.** `DATATYPE_GRAPHQL_TYPES`, `GraphQLValueTypes`, `KnownDatatype`, `FILE_DATATYPES`,
`FieldValueInputs` and `ValueDatatype`: which GraphQL type each datatype answers, which TypeScript type that is, and
which datatypes can be written. **When to use it.** Writing a code generator, a generic form or renderer, or anything
that handles fields of any class.

Quick example:

```ts
import { DATATYPE_GRAPHQL_TYPES } from '@exponentialcms/datatypes';

const graphqlType = (datatype: string): string => (DATATYPE_GRAPHQL_TYPES as Record<string, string>)[datatype] ?? 'String';
graphqlType('ezimage');            // 'Image'
graphqlType('mycompany_colour');   // 'String': unmapped datatypes are text
```

## The 38 mapped datatypes

| Datatype | GraphQL type | Value type | Written by this package |
|---|---|---|---|
| `ezstring`, `eztext`, `ezemail`, `ezisbn`, `ezidentifier` | `String` | `string` | yes |
| `ezinteger` | `Int` | `number` | yes |
| `ezfloat` | `Float` | `number` | yes |
| `ezboolean` | `Boolean` | `boolean` | yes |
| `ezdate`, `ezdatetime`, `eztime` | `String` | `IsoDate`, `IsoDateTime`, `IsoTime` | yes |
| `ezxmltext` | `RichText` | `RichText` | yes (with `format`) |
| `ezimage` | `Image` | `Image` | no: a file (`FILE_DATATYPES`) |
| `ezbinaryfile`, `ezmedia` | `BinaryFile` | `BinaryFile` | no: a file |
| `ezprice` | `Price` | `Price` | yes |
| `ezurl` | `Link` | `Link` | yes |
| `ezselection` | `[SelectionOption!]!` | `SelectionOption[]` | yes |
| `ezcountry` | `[Country!]!` | `Country[]` | yes |
| `ezkeyword` | `[String!]!` | `string[]` | yes |
| `ezauthor` | `[Author!]!` | `Author[]` | yes |
| `ezmatrix` | `Matrix` | `Matrix` | yes |
| `ezobjectrelation` | `Content` | `ContentBase` & the class's fields | yes (an object id) |
| `ezobjectrelationlist` | `[Content!]!` | the same, as a list | yes (object ids) |
| `ezgmaplocation` | `GeoLocation` | `GeoLocation` | no |
| `ezsrrating` | `Rating` | `Rating` | no |
| `xrowmetadata` | `Metadata` | `Metadata` | no |
| `ngenhancedlink` | `EnhancedLink` | `EnhancedLink` | no |
| `sckenhancedselection`, `ngclasslist` | `[String!]!` | `string[]` | no |
| `ezoption` | `OptionList` | `OptionList` | no |
| `ezmultioption` | `[OptionGroup!]!` | `OptionGroup[]` | no |
| `ezrangeoption` | `Range` | `Range` | no |
| `ezmultiprice` | `[CurrencyPrice!]!` | `CurrencyPrice[]` | no |
| `ezenum` | `[EnumValue!]!` | `EnumValue[]` | no |
| `ezsubtreesubscription` | `Boolean` | `boolean` | no |
| `ezproductcategory` | `String` | `string` | no |
| `eztags` | `[Tag!]!` | `Tag[]` | no |

The GraphQL type strings keep the list and non-null markers (`[Country!]!`). Strip `[`, `]` and `!` for the named
type, then look it up in `GraphQLValueTypes`:

```ts
import { DATATYPE_GRAPHQL_TYPES, type GraphQLValueTypes } from '@exponentialcms/datatypes';

const named = DATATYPE_GRAPHQL_TYPES.ezcountry.replace(/[[\]!]/g, '') as keyof GraphQLValueTypes; // 'Country'
type CountryValue = GraphQLValueTypes['Country']; // Country
```

## Unmapped datatypes

Any datatype not in the table (from an extension, or your own) answers its text form as `String`. The server's
`contentClasses` marks such fields `mapped: false`. A datatype of a **schema extension** on the server may have its own
GraphQL type; then the server's schema, not this table, is the truth: codegen reads the schema.

## Using the mapping safely

- `DATATYPE_GRAPHQL_TYPES` is a plain object: look up with `Object.prototype.hasOwnProperty.call` (or the
  `isKnown` guard of example 12), never `in`, which also finds `toString`.
- `KnownDatatype` is its key union, `ValueDatatype` the key union of `FieldValueInputs`.
- New datatypes are added in minor versions: do not write exhaustive `switch` statements over `KnownDatatype` that
  fail to compile when one is added, unless you want that.
