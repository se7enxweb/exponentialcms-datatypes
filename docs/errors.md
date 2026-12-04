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
| `ezfloat` | not a finite `number` (`NaN`, `Infinity`, `'3.2'`) | `ezfloat takes a finite number, not <v>` | no text form the datatype reads |
| `ezdate`, `ezdatetime` | a value `new Date()` cannot read (`'soon'`, `NaN`) | `Not a date: <v>` | |
| `eztime` | text that is not `H:MM`, `HH:MM`, `H:MM:SS` or `HH:MM:SS` with hour 0 to 23 | `eztime takes HH:MM or HH:MM:SS, not <v>` | the datatype reads only these |
| `ezkeyword` | a keyword with a comma | `An ezkeyword keyword cannot hold a comma: the datatype splits keywords at commas` | it would become two keywords |
| `ezurl` | a URL with a `\|` | `An ezurl address cannot hold a \|: the datatype reads the text after it` | the end of the URL would become the link text |
| `ezobjectrelation` | anything but a positive whole number or `null` | `ezobjectrelation takes an object id, not <v>` | |
| `ezobjectrelationlist` | any id that is not a positive whole number | `ezobjectrelationlist takes object ids, not <v>` | a `-` in an id would split it |
| `ezprice` | a `price` that is not a finite number | `ezprice takes a finite price` | |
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
| `ezcountry` | the codes and commas inside them |
| `ezurl` | the scheme and the link text (a `\|` in the text is kept) |
| `ezauthor` | e-mail addresses |
| `ezprice` | `vatTypeId` |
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
