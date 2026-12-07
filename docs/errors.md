# Errors

**What this is.** Every error `@exponentialcms/datatypes` throws, why, and what to do; and which errors come from the
server instead. **When to use it.** Writing validation for user input, or reading a `TypeError` in a log.

Quick example:

```ts
import { serializeFieldValue } from '@exponentialcms/datatypes';

try {
  serializeFieldValue('ezinteger', 2.5);
} catch (error) {
  if (error instanceof TypeError) console.warn(error.message); // 'ezinteger takes a whole number, not 2.5'
  else throw error;
}
```

## The rule

The package throws only `TypeError`, only from `serializeFieldValue()` and `fieldInput()`, and only **before**
anything is sent: a value the datatype would read differently from what you meant is refused here, instead of being
stored wrong. Reading types and `imageVariation()` never throw. There is no retry: a refused value fails the same way
every time. Retries of requests belong to the client (`@exponentialcms/client`).

Decide by `instanceof TypeError`; show `message` to developers or editors, but do not parse it (the wording may change
in a minor version).

## Every refusal

| Function / datatype | Refused value | Message | Why |
|---|---|---|---|
| `ezinteger` | not a whole `number` and not a `bigint` (`1.5`, `NaN`, `'3'`) | `ezinteger takes a whole number, not <v>` | the datatype would cut or reject it |
| `ezinteger` | below -2147483648 or above 2147483647 | `ezinteger takes a whole number from -2147483648 to 2147483647, not <v>` | the kernel's integer column; `fromString()` refuses it |
| `ezfloat` | not a finite `number` (`NaN`, `Infinity`, `'3.2'`) | `ezfloat takes a finite number, not <v>` | no text form the datatype reads |
| `ezdate`, `ezdatetime` | a value `new Date()` cannot read (`'soon'`, `NaN`) | `Not a date: <v>` | |
| `eztime` | text that is not `H:M` or `H:M:S` (1 to 4 digits each) with hour 0 to 23, minute and second 0 to 59 | `eztime takes HH:MM or HH:MM:SS, not <v>` | `fromString()` refuses it |
| `ezkeyword` | a keyword with a comma | `An ezkeyword keyword cannot hold a comma: the datatype splits keywords at commas` | it would become two keywords |
| `ezurl` | a URL with a `\|` | `An ezurl address cannot hold a \|: the datatype reads the text after it` | the end of the URL would become the link text |
| `ezurl`, `ngenhancedlink`, `xrowmetadata` (canonical URL) | a `javascript:`, `vbscript:`, `data:`, `livescript:` or `mocha:` address, also hidden by entities or spaces | `<d> refuses a <scheme>: address (it could run script)` | `ezurl`'s `fromString()` refuses it; the others would print it into a link |
| `ezemail`, `xrowmetadata` | a control character (a line break in an address) | `<d> cannot hold a control character` | `ezemail`'s `fromString()` refuses it; XML cannot hold it |
| `ezcountry` | anything but two letters | `ezcountry takes two-letter country codes, not <v>` | the datatype stores the codes joined by commas |
| `ezkeyword` | a keyword over 255 characters | `An ezkeyword keyword has at most 255 characters ...` | the datatype cuts it |
| `ezselection`, `ezurl`, `ezidentifier`, `ezoption`, `ezmultioption` | an empty value | `An empty <d> value leaves the field as it is ...` | `fromString()` ignores an empty text: the field would keep its value |
| `ezobjectrelation` | anything but a positive whole number or `null` | `ezobjectrelation takes an object id, not <v>` | |
| `ezobjectrelationlist` | any id that is not a positive whole number | `ezobjectrelationlist takes object ids, not <v>` | a `-` in an id would split it |
| `ezprice` | a `price` that is not a finite number | `ezprice takes a finite price` | |
| `ezprice`, `ezmultiprice` | a `vatTypeId` that is not a whole number | `<d> takes a VAT type id (a whole number), not <v>` | |
| `ezmultiprice` | an empty currency, a value that is not a finite number, a `type` other than `CUSTOM`/`AUTO` | `ezmultiprice takes ...` | |
| `ezauthor` | an `id` that is not a whole number from 0 | `ezauthor takes a whole number as an author id, not <v>` | |
| `ezoption`, `ezmultioption` | an `additionalPrice` that is not a finite number; a `defaultOption` that is not an index of the group's choices | `<d> takes a finite number as an additional price ...`, `ezmultioption takes the index of one of the group's choices ...` | |
| `ezrangeoption` | a start, stop or step that is not a finite number | `ezrangeoption takes a finite number as the <part> ...` | the kernel writes them into the option list |
| `ezproductcategory` | an id that is not a positive whole number, an empty name | `ezproductcategory takes a category id ...`, `... a category name ...` | |
| `ezgmaplocation` | a latitude or longitude that is not a finite number | `ezgmaplocation takes a finite number as the latitude ...` | `fromString()` stores nothing then |
| `eztags` | a keyword or locale that is empty or holds `\|#`; an id or parent id that is not a whole number from 0 | `eztags takes a keyword for every tag`, `An eztags keyword cannot hold \|#: ...` | `\|#` is the delimiter |
| `xrowmetadata` | a keyword with a comma; an HTML entity such as `&amp;`; an `ogImage` that is not an object id | `An xrowmetadata keyword cannot hold a comma ...`, `xrowmetadata <part> cannot hold an HTML entity ...` | the datatype decodes entities once more when it reads the value |
| `ngenhancedlink` | a content id that is not an object id, an external link without an address, a `target` the link type does not have | `ngenhancedlink takes ...` | |
| `ngclasslist` | an identifier with anything but letters, digits, `_` | `ngclasslist takes class identifiers (letters, digits, _), not <v>` | the datatype splits at commas |
| `ezenum`, `ezsrrating` (cast) | everything | `<d> cannot be written: <reason>` | no `fromString()` in the kernel (`READ_ONLY_DATATYPES`) |
| `ezimage`, `ezbinaryfile`, `ezmedia` in `serializeFieldValue` (cast) | everything | `<d> takes a file, not a value: use fieldInput() with { file }` | files are uploads |
| `fieldInput`, file datatypes | no `file`; a `\|` in the alternative text or file name | `<d> takes { file } ...`, `The text of an <d> upload cannot hold a \| ...` | the server turns a `\|` into a space |
| any other datatype (cast) | everything | `No value format for the datatype <d>` | this package has no format for it |
| `fieldInput` | a `format` on a datatype other than `ezxmltext` | `Only ezxmltext takes a format` | the server refuses it too |

`<v>` is the value as `String(value)` writes it, so a message can contain what a user typed: escape it before
writing it into HTML.

## What is accepted without checks

Not refused here, so check it yourself when it matters:

| Datatype | Not checked |
|---|---|
| text datatypes, `ezxmltext` | anything is turned into a string with `String()`: `null` becomes `'null'` if a cast lets it through |
| `ezemail`, `ezisbn` | the format; the server's datatype validates it |
| `ezboolean` | any truthy value becomes `'1'`, any falsy one `'0'` |
| `ezselection` | whether the names exist in the class; the server decides |
| `ezcountry` | whether the code is a country the site knows |
| `ezurl` | schemes other than the five script schemes; the link text (a `\|` in the text is kept) |
| `ezauthor` | e-mail addresses |
| `ezprice`, `ezmultiprice` | whether the VAT type and the currencies exist |
| `eztags`, `ezproductcategory`, `sckenhancedselection`, `ngclasslist` | whether the tags, categories, options and classes exist; the server decides |
| `ezdate`, `ezdatetime` | the range: any date `Date` holds is written |

## Errors from the server

A value this package wrote correctly can still be refused by the site. Those come back as GraphQL errors of the
mutation (with `@exponentialcms/client`: `ExponentialGraphQLError` with `codes`):

| Code | Typical cause in a field |
|---|---|
| `BAD_USER_INPUT` | an unknown attribute, a missing required field, an option name the selection does not have, a value the datatype's own validation refuses (an invalid e-mail address) |
| `FORBIDDEN` | the user may not create or edit that content, a hidden field, an anonymous mutation, a key without `graphql:write` |
| `NOT_FOUND` | the content to update or the relation target is not there or not readable |
| `DISABLED` | mutations are off in that siteaccess |

## Validating user input

Convert, then serialize, then catch per field:

```ts
import { fieldInput, type FieldInput } from '@exponentialcms/datatypes';

function buildFields(form: Record<string, string>): { fields: FieldInput[]; problems: Record<string, string> } {
  const fields: FieldInput[] = [];
  const problems: Record<string, string> = {};
  const attempt = (identifier: string, build: () => FieldInput): void => {
    try {
      fields.push(build());
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
      problems[identifier] = error.message;
    }
  };
  attempt('seats', () => fieldInput('seats', 'ezinteger', Number(form['seats'])));
  attempt('doors', () => fieldInput('doors', 'eztime', form['doors'] ?? ''));
  return { fields, problems };
}
```
