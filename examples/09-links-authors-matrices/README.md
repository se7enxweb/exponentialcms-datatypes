# 09: Links, authors and matrices

**Shows:** `serializeFieldValue()` for `ezurl`, `ezauthor`, `ezmatrix`.

```bash
npm run build && npm run examples -- 09
```

| Datatype | Accepts | Written as | Refused |
|---|---|---|---|
| `ezurl` | a URL, or `{ url, text? }` | `url` or `url\|text` | a URL with a `\|` (encode it as `%7C`) |
| `ezauthor` | `{ name, email? }[]` | `name\|email` per author (escaped), joined by `&` (escaped) | nothing |
| `ezmatrix` | rows of cells (`string[][]`) | cells joined by `\|`, rows by `&`, both escaped | nothing |

The escaping is nested: a cell is escaped for `|`, then the row (with its backslashes) is escaped for `&`. That is
why `a|b` in a cell becomes `a\\|b` in the final text (two backslashes, then the bar): the kernel unescapes twice.
