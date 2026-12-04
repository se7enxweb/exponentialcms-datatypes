# 08: Selections, countries and keywords

**Shows:** `serializeFieldValue()` for `ezselection`, `ezcountry`, `ezkeyword`, and `implodeStr()`.

```bash
npm run build && npm run examples -- 08
```

| Datatype | Accepts | Written as | Refused |
|---|---|---|---|
| `ezselection` | a name or names of options | names joined by `\|`, a `\|` or `\` inside a name escaped with `\` | nothing (an unknown name is the server's to refuse) |
| `ezcountry` | a code or codes (`DE`) | joined by `,` | nothing |
| `ezkeyword` | a keyword or keywords | joined by `, ` | a keyword with a comma (the datatype splits at commas) |

`implodeStr(values, delimiter)` escapes exactly like the kernel, so a value never splits into two.
`examples/_mock/site.ts` has the matching `explodeStr()` to read such text back in tests.
