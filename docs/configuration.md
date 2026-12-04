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
| `datatype` | `ValueDatatype` | (required) | One of the 21 datatypes with a value format. Another string (cast) throws `TypeError: No value format for the datatype ...`. |
| `value` | `FieldValueInputs[datatype]` | (required) | The value; its type depends on `datatype` (table below). |
| returns | `string` | | The text for `FieldInput.value`. |

## `fieldInput(identifier, datatype, value, format?)`

| Parameter | Type | Default | Description |
|---|---|---|---|
| `identifier` | `string` | (required) | The attribute identifier as the administration has it (`publish_date`), whatever the site's GraphQL naming style. Not checked here; the server refuses an unknown one. |
| `datatype` | `ValueDatatype` | (required) | The attribute's datatype. |
| `value` | `FieldValueInputs[datatype]` | (required) | As for `serializeFieldValue`. |
| `format` | `'TEXT' \| 'HTML'` | none | Only for `ezxmltext`: the value is plain text (`TEXT`) or simple HTML (`HTML`); without it the value is the stored XML. On another datatype: `TypeError`. |
| returns | `FieldInput` | | `{ identifier, value }`, plus `format` when given. |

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
| `ezinteger` | `number` (whole) or `bigint` | `42`, `9007199254740993n` |
| `ezfloat` | `number` (finite) | `3.25` |
| `ezboolean` | `boolean` | `true` |
| `ezdate`, `ezdatetime` | `Date`, epoch milliseconds, or a date string | `new Date()`, `Date.now()`, `'2026-10-29T13:45:00Z'` |
| `eztime` | `'HH:MM'`, `'HH:MM:SS'`, or a `Date` | `'09:30'` |
| `ezselection` | `string` or `string[]` (option names) | `['News', 'Featured']` |
| `ezcountry` | `string` or `string[]` (codes) | `['DE', 'AT']` |
| `ezkeyword` | `string` or `string[]` | `['health', 'mobility']` |
| `ezurl` | `string` or `{ url: string; text?: string }` | `{ url: 'https://exponential.earth', text: 'Exponential' }` |
| `ezauthor` | `{ name: string; email?: string }[]` | `[{ name: 'Ada', email: 'ada@example.com' }]` |
| `ezmatrix` | `string[][]` (rows of cells) | `[['Monday', '09:00']]` |
| `ezobjectrelation` | `number` (an object id) or `null` | `312` |
| `ezobjectrelationlist` | `number[]` (object ids) | `[312, 318]` |
| `ezprice` | `{ price: number; vatTypeId: number; vatIncluded: boolean }` | `{ price: 19.9, vatTypeId: 1, vatIncluded: true }` |

What each is written as, and what is refused: [value-formats.md](value-formats.md).

## `FieldInput`

| Field | Type | Default | Description |
|---|---|---|---|
| `identifier` | `string` | (required) | The attribute identifier. |
| `value` | `string` | none | The value in the datatype's string format. |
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
