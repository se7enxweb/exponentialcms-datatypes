# Examples

**What this is.** Runnable programs that cover every export of `@exponentialcms/datatypes`. Each asserts its results
and runs in CI. **When to use it.** Copy the one closest to your need.

Quick example:

```bash
npm ci && npm run build && npm run examples
```

Run one: `npm run examples -- 07`. See its output: `EXAMPLES_QUIET=0 node build-examples/07-dates-and-times/main.js`
after a run.

| # | Example | Shows |
|---|---|---|
| 01 | [quickstart](01-quickstart/) | `Image`, `RichText`, `imageVariation`, `fieldInput` |
| 02 | [reading-content-and-lists](02-reading-content-and-lists/) | `ContentBase`, `Location`, `ContentConnection`, `IsoDateTime`, `IsoDate`, `IsoTime` |
| 03 | [reading-images-files-rich-text](03-reading-images-files-rich-text/) | `Image`, `ImageVariation`, `imageVariation`, `BinaryFile`, `RichText` |
| 04 | [reading-prices-and-options](04-reading-prices-and-options/) | `Price`, `CurrencyPrice`, `Option`, `OptionList`, `OptionGroup`, `Range`, `EnumValue` |
| 05 | [reading-links-places-and-more](05-reading-links-places-and-more/) | `Link`, `EnhancedLink`, `SelectionOption`, `Country`, `Author`, `Matrix`, `GeoLocation`, `Rating`, `Metadata`, `Tag` |
| 06 | [text-numbers-booleans](06-text-numbers-booleans/) | `serializeFieldValue` for text, integers, floats, booleans |
| 07 | [dates-and-times](07-dates-and-times/) | `ezdate`, `ezdatetime`, `eztime` |
| 08 | [selections-countries-keywords](08-selections-countries-keywords/) | `ezselection`, `ezcountry`, `ezkeyword`, `implodeStr` |
| 09 | [links-authors-matrices](09-links-authors-matrices/) | `ezurl`, `ezauthor`, `ezmatrix`, nested escaping |
| 10 | [relations-and-prices](10-relations-and-prices/) | `ezobjectrelation`, `ezobjectrelationlist`, `ezprice` |
| 11 | [field-inputs-and-rich-text](11-field-inputs-and-rich-text/) | `fieldInput`, `FieldInput`, `TEXT`/`HTML`/XML, `upload` |
| 12 | [datatype-mapping](12-datatype-mapping/) | `DATATYPE_GRAPHQL_TYPES`, `KnownDatatype`, `GraphQLValueTypes`, `FILE_DATATYPES`, `ValueDatatype`, `FieldValueInputs` |
| 13 | [create-content-mutation](13-create-content-mutation/) | a `createContent` mutation against the mock end point |
| 14 | [refused-values](14-refused-values/) | every `TypeError` |
| 15 | [form-to-fields](15-form-to-fields/) | a form submission to `FieldInput`s by datatype |

The mock end point ([`_mock/site.ts`](_mock/site.ts)) answers `createContent` and `updateContent` and reads every
value back the way the datatype does. To use a real site in example 13, replace `site.fetch` by `fetch` and the end
point by your site's; never write to production.

`npm run examples` compiles `examples/**/*.ts` with `tsconfig.examples.json` and runs each `main.js`; an example passes
when it exits 0.
