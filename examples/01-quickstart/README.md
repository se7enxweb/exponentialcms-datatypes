# 01: Quick start

Types the answer of a query with the value types, picks an image alias, and builds the `fields` of a mutation.

**Shows:** `Image`, `RichText`, `imageVariation()`, `fieldInput()`.

```bash
npm run build && npm run examples -- 01
```

- The value types are full shapes; `Pick<>` the fields your query asks for.
- `fieldInput()` returns `{ identifier, value }` (and `format` for rich text) with the value in the string format
  the datatype reads. It throws before anything is sent when a value would be read differently.
