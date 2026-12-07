# Configuration reference

**What this is.** Every parameter of every function of `@exponentialcms/datatypes`, and every input type a datatype
accepts, with its type, default and an example. The package has no global configuration, no environment variables and
no options objects: what you pass to a function is all there is. **When to use it.** Whenever you call a function and
want to know exactly what each argument may be.

Quick example, every function with every parameter:

```ts
import { fieldInput, imageVariation, implodeStr, serializeFieldValue } from '@exponentialcms/datatypes';

serializeFieldValue('ezselection', ['News', 'Featured']);           // (datatype, value)
fieldInput('intro', 'ezxmltext', '<p>Hi</p>', 'HTML');              // (identifier, datatype, value, format?)
implodeStr(['a', 'b'], '&');                                        // (values, delimiter = '|')
imageVariation(article.image, 'medium');                            // (image, alias)
```

## Global settings

None. The package reads no environment variable, keeps no state, and has nothing to configure at start-up. The
behaviour that depends on the environment is the time zone of the runtime for `eztime` values given as a `Date`
([i18n.md](i18n.md#time-zones)).

## `serializeFieldValue(datatype, value)`

| Parameter | Type | Default | Description |
|---|---|---|---|
| `datatype` | `ValueDatatype` | (required) | One of the 33 datatypes written as a value (`VALUE_DATATYPES`). A file datatype, a read-only one (`READ_ONLY_DATATYPES`) or another string (cast) throws a `TypeError` that says which. |
| `value` | `FieldValueInputs[datatype]` | (required) | The value; its type depends on `datatype` (table below). |
| returns | `string` | | The text for `FieldInput.value`. |

## `fieldInput(identifier, datatype, value, format?)`

| Parameter | Type | Default | Description |
|---|---|---|---|
| `identifier` | `string` | (required) | The attribute identifier as the administration has it (`publish_date`), whatever the site's GraphQL naming style. Not checked here; the server refuses an unknown one. |
| `datatype` | `WritableDatatype` | (required) | The attribute's datatype: a `ValueDatatype` or a file datatype (`ezimage`, `ezbinaryfile`, `ezmedia`). |
| `value` | `FieldWriteInputs[datatype]` | (required) | As for `serializeFieldValue`; for a file datatype `{ file, alternativeText? }` (`ezimage`) or `{ file, fileName? }`. |
| `format` | `'TEXT' \| 'HTML'` | none | Only for `ezxmltext`: the value is plain text (`TEXT`) or simple HTML (`HTML`); without it the value is the stored XML. On another datatype: `TypeError`. |
| returns | `FieldInput` | | `{ identifier, value }`, plus `format` when given; for a file `{ identifier, upload, value? }`. |

```ts
import { fieldInput } from '@exponentialcms/datatypes';

fieldInput('summary', 'ezxmltext', 'One.\n\nTwo.', 'TEXT'); // { identifier: 'summary', value: 'One.\n\nTwo.', format: 'TEXT' }
```

## `implodeStr(values, delimiter?)`

| Parameter | Type | Default | Description |
|---|---|---|---|
| `values` | `readonly string[]` | (required) | The values to join. An empty array gives `''`. |
| `delimiter` | `string` | `'\|'` | The separator. Meant for one character; each occurrence inside a value gets a backslash in front. |
| returns | `string` | | The joined text. |

## `imageVariation(image, alias)`

| Parameter | Type | Default | Description |
|---|---|---|---|
| `image` | `Pick<Image, 'variations'> \| null \| undefined` | (required) | The image as the query answered it; must include `variations` when not null. |
| `alias` | `string` | (required) | The alias name (`small`, `medium` ...), compared exactly. |
| returns | `ImageVariation \| null` | | The first variation with that alias, or `null`. |

## The value each datatype accepts (`FieldValueInputs`)

| Datatype | Value type | Example |
|---|---|---|
| `ezstring`, `eztext`, `ezemail`, `ezisbn`, `ezidentifier` | `string` | `'Ten minutes of mobility'` |
| `ezxmltext` | `string` (with `format` `TEXT`/`HTML`, or the stored XML) | `'<p>Hi</p>'` |
| `ezinteger` | `number` (whole) or `bigint`, -2147483648 to 2147483647 | `42`, `2147483647n` |
| `ezfloat` | `number` (finite) | `3.25` |
| `ezboolean` | `boolean` | `true` |
| `ezdate`, `ezdatetime` | `Date`, epoch milliseconds, a date string, or Unix seconds as digits | `new Date()`, `Date.now()`, `'2026-10-29T13:45:00Z'`, `'1793281500'` |
| `eztime` | `'H:M'`, `'H:M:S'`, or a `Date` | `'09:30'`, `'9:5:0'` |
| `ezselection` | `string` or `string[]` (option names) | `['News', 'Featured']` |
| `ezcountry` | `string` or `string[]` (codes) | `['DE', 'AT']` |
| `ezkeyword` | `string` or `string[]` | `['health', 'mobility']` |
| `ezurl` | `string` or `{ url: string; text?: string }` | `{ url: 'https://exponential.earth', text: 'Exponential' }` |
| `ezauthor` | `{ name: string; email?: string; id?: number }[]` | `[{ name: 'Ada', email: 'ada@example.com' }]` |
| `ezmatrix` | `string[][]` (rows of cells) | `[['Monday', '09:00']]` |
| `ezobjectrelation` | `number` (an object id) or `null` | `312` |
| `ezobjectrelationlist` | `number[]` (object ids) | `[312, 318]` |
| `ezprice` | `{ price: number; vatTypeId: number; vatIncluded: boolean }` | `{ price: 19.9, vatTypeId: 1, vatIncluded: true }` |
| `ezmultiprice` | `{ vatTypeId: number; vatIncluded: boolean; prices: { currency: string; value: number; type?: 'CUSTOM' \| 'AUTO' }[] }` | `{ vatTypeId: 1, vatIncluded: true, prices: [{ currency: 'EUR', value: 19.9 }] }` |
| `ezoption` | `{ name: string; options: { value: string; additionalPrice?: number }[] }` | `{ name: 'Size', options: [{ value: 'S' }, { value: 'XL', additionalPrice: 2 }] }` |
| `ezmultioption` | `{ name?: string; groups: { name: string; options: { value: string; additionalPrice?: number }[]; defaultOption?: number }[] }` | `{ groups: [{ name: 'Colour', options: [{ value: 'Red' }, { value: 'Blue' }], defaultOption: 0 }] }` |
| `ezrangeoption` | `{ name: string; start: number; stop: number; step: number }` | `{ name: 'Length', start: 10, stop: 100, step: 5 }` |
| `ezproductcategory` | `number` (an id), `string` (a name) or `{ name: string; id: number }` | `4`, `'Books'` |
| `ezsubtreesubscription` | `boolean` | `true` |
| `ezgmaplocation` | `{ latitude: number; longitude: number; address?: string }` or `null` | `{ latitude: 52.52, longitude: 13.405, address: 'Berlin' }` |
| `eztags` | `{ id?: number; keyword: string; parentId: number; locale: string }[]` | `[{ keyword: 'Mobility', parentId: 0, locale: 'eng-GB' }]` |
| `xrowmetadata` | `{ title?, description?, keywords?, priority?, change?, sitemapUse?, canonicalUrl?, ogImage?, ogImageAlt?, license?, licenseHolder?, licenseYear?, licenseCustomUrl?, licenseCustomTerms? }` (a write replaces the whole value) | `{ title: 'Mobility', keywords: ['health'], sitemapUse: true }` |
| `ngenhancedlink` | `{ type: 'internal'; contentId: number; label?; target?; suffix?; rel? }`, `{ type: 'external'; url: string; label?; target?; rel? }` or `null` | `{ type: 'external', url: 'https://exponential.earth', target: 'link_new_tab' }` |
| `sckenhancedselection` | `string` or `string[]` (option identifiers) | `['red', 'blue']` |
| `ngclasslist` | `string` or `string[]` (class identifiers) | `['article', 'blog_post']` |

Files (`FileFieldInputs`, through `fieldInput()` only):

| Datatype | Value type | Example |
|---|---|---|
| `ezimage` | `{ file: unknown; alternativeText?: string }` | `{ file: blob, alternativeText: 'The team' }` |
| `ezbinaryfile`, `ezmedia` | `{ file: unknown; fileName?: string }` | `{ file: blob, fileName: 'report.pdf' }` |

`ezenum` and `ezsrrating` take nothing: they cannot be written (`READ_ONLY_DATATYPES`).

What each is written as, and what is refused: [value-formats.md](value-formats.md).

## `FieldInput`

| Field | Type | Default | Description |
|---|---|---|---|
| `identifier` | `string` | (required) | The attribute identifier. |
| `value` | `string` | none | The value in the datatype's string format; with an `upload`, the image's alternative text or the file's name. |
| `format` | `'TEXT' \| 'HTML'` | none | Rich text only. |
| `upload` | `unknown` | none | A file (a `Blob` or `File`) for `ezimage`, `ezbinaryfile`, `ezmedia`; `@exponentialcms/client` sends it as a multipart upload. |

```ts
import type { FieldInput } from '@exponentialcms/datatypes';

const poster: FieldInput = { identifier: 'poster', upload: new Blob([new Uint8Array([1, 2, 3])], { type: 'image/png' }) };
```

## Server settings that change formats

None of these change what this package writes, but they decide what the server accepts:

| Server setting | Effect |
|---|---|
| the class definition | which attributes exist, which are required, the options of a selection |
| `HiddenFieldList[]`, `HiddenDatatypeList[]` | hidden fields cannot be written |
| `MaxUploadSize`, `UploadCheckList[]` | files only |
| `[GraphQLSettings] NamingStyle` | names of **reading** fields; `FieldInput.identifier` is always the attribute identifier |
