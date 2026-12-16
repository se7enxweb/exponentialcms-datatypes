# 14: Refused values

**Shows:** every `TypeError` `serializeFieldValue()` and `fieldInput()` throw, and a guard that turns them into form
messages.

```bash
npm run build && npm run examples -- 14
```

The refusals exist because the datatype would read the text differently from what you meant: a keyword with a comma
would become two keywords, a URL with a `|` would lose its end into the link text, `1.5` would become `1` in an
integer field, an empty selection would leave the old one in place. The full table is in [docs/errors.md](../../docs/errors.md).

TypeScript already refuses most wrong types at compile time; the run-time checks catch values from users, files and
other systems typed as `any` or cast.
