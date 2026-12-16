# Troubleshooting

**What this is.** Symptoms, causes and fixes for values that are refused, stored differently than expected, or typed
wrongly. **When to use it.** Something is off and the message alone does not say why.

Quick example, see exactly what a value becomes before sending it:

```ts
import { fieldInput } from '@exponentialcms/datatypes';

console.log(JSON.stringify(fieldInput('hours', 'ezmatrix', [['Mon', '09:00|12:00']])));
```

## Refused before sending (`TypeError`)

| Message | Cause | Fix |
|---|---|---|
| `ezinteger takes a whole number, not 3.5` | a fraction, `NaN` from `Number('')`, a string | round or validate; convert form strings with `Number()` and check |
| `ezfloat takes a finite number` | `NaN`, `Infinity`, a string | convert and check |
| `Not a date: ...` | a string `new Date()` cannot read | ISO 8601 |
| `eztime takes HH:MM or HH:MM:SS` | `24:00`, `9.30`, seconds with fractions | `HH:MM` |
| `An ezkeyword keyword cannot hold a comma` | a keyword like `salt, pepper` | split it into two keywords, or drop the comma |
| `An ezurl address cannot hold a \|` | a URL with a bar | percent-encode it as `%7C` |
| `ezobjectrelation takes an object id` | `0`, a node id string, a fraction | the object's `contentId` as a number |
| `No value format for the datatype ...` | a datatype that is not one of the 38 built-in ones (`mycompany_colour`) | write `{ identifier, value }` in that datatype's CSV format yourself, if it has one |
| `... cannot be written: ...` | `ezenum` or `ezsrrating`: the kernel datatype has no `fromString()`, a value would be ignored | edit it in the administration; a rating comes from visitors' votes |
| `An empty ... value leaves the field as it is` | an empty `ezselection`, `ezurl`, `ezidentifier`, `ezoption` or `ezmultioption` | the kernel ignores an empty text for them; leave the field out of the mutation |
| `Only ezxmltext takes a format` | `format` on another datatype | drop it |

## Accepted here, refused by the server

| Server error | Cause | Fix |
|---|---|---|
| `BAD_USER_INPUT`, unknown attribute | the identifier is the GraphQL field name (`name_field`, `shortTitle`) | use the administration's attribute identifier (`name`, `short_title`) |
| `BAD_USER_INPUT`, required | `createContent` without a required field | add it |
| `BAD_USER_INPUT` on a selection | an option name the class does not have, or different case | copy the names from the class |
| `FORBIDDEN` | anonymous, no `graphql:write`, or policies | see `@exponentialcms/client` authentication |
| `FORBIDDEN` on a field | the field is hidden (`HiddenFieldList[]`) | not writable through the API |

## Stored, but differently

| Symptom | Cause | Fix |
|---|---|---|
| the date is one day off | a date-only string is midnight UTC, shown in a zone behind UTC | pass noon UTC, or the instant you mean |
| the time is one or two hours off | `eztime` from a `Date` uses the runtime's zone (UTC on servers) | pass `HH:MM` text formatted in the site's zone |
| a timestamp 1000 times too far in the future | seconds passed as a number (the package expects milliseconds) | `new Date(seconds * 1000)` |
| rich text shows tags as text | HTML sent without `format: 'HTML'` | add the format |
| rich text lost markup | `HTML` keeps only simple markup | use the stored XML (no format) for full fidelity |
| a float like `0.30000000000000004` | floating-point arithmetic | round before writing |

## Types

| Symptom | Cause | Fix |
|---|---|---|
| `Argument of type 'string' is not assignable` for a datatype | the datatype is a `string` variable, not a literal | type it as `ValueDatatype`, or narrow it |
| a field of a value type is `null` at run time but your type says it is not | you typed it without `null` | use the package's types; most fields are nullable |
| `Pick<Image, 'variations'>` required by `imageVariation` | your type lacks `variations` | ask for `variations(aliases: [...])` in the query |
| a type is missing after an upgrade | a field was renamed in a major version | read the changelog |
