# Security

**What this is.** The security properties of `@exponentialcms/datatypes` and what remains yours: injection through
delimiters, rich text, files, and messages. **When to use it.** Code review of anything that turns user input into
field values or renders field values.

Quick example, user input never changes the structure of a value:

```ts
import { serializeFieldValue } from '@exponentialcms/datatypes';

serializeFieldValue('ezselection', ['News|Admin']); // 'News\\|Admin': one option name, not two
```

## What the package does

| Risk | Protection |
|---|---|
| a delimiter in user input splitting one value into several (`ezselection`, `ezauthor`, `ezmatrix`) | escaped exactly as the kernel unescapes it (`implodeStr`) |
| a delimiter that cannot be escaped (`ezkeyword` comma, `ezurl` bar) | refused with `TypeError` |
| an id that is not an id (`ezobjectrelation`, `ezobjectrelationlist`) | refused unless a positive whole number |
| a silently truncated number (`ezinteger` 1.5) | refused |
| a file path in a value | not possible: file datatypes are written only as uploads (`fieldInput()` puts the file in `upload`); the server refuses paths too |
| a script address (`javascript:` ...) in a link | refused for `ezurl`, `ngenhancedlink` and the canonical URL of `xrowmetadata`, also when hidden by entities or spaces |
| a line break in an e-mail address (a header of its own in a mail) | refused, as the kernel refuses it |
| serialized PHP for `sckenhancedselection` | written only as a list of strings; an identifier that looks like serialized PHP is wrapped in a list, so it is never read as PHP data |
| a value sent before it is checked | every check runs before you send anything |

## What remains yours

- **Rich text.** A value with `format: 'HTML'` is HTML from your user; the server keeps only simple markup, but treat
  what you read back (`RichText.html`) as HTML that editors control: sanitize before rendering when they are not fully
  trusted (`@exponentialcms/richtext`).
- **Text fields** are written as they are. The server stores them; your templates must escape them when rendering.
- **Messages** of `TypeError` contain the refused value (`not <value>`): escape them before writing them into HTML.
- **Links**: the package refuses script addresses (`javascript:`, `data:` ...) only in what *it* writes. Links stored
  by other means (the administration, imports, older content) are not checked: check the scheme of stored URLs before
  rendering them (`safeImageUrl`/`safeRedirectPath` of `@exponentialcms/client` show the approach).
- **Values go in variables**, never into the query text: `fields: $fields`.
- **Credentials** for mutations belong on servers; this package never needs them.
- **Person data**: `ezauthor` writes e-mail addresses to the site. The API never answers them back (only names), but
  the site stores them: handle them as personal data.

## Supply chain

No runtime dependencies. Development dependencies (TypeScript, ESLint) are not installed in your project.

## Reporting

Report vulnerabilities privately to the maintainers (the repository's security policy, or info@se7enx.com).
