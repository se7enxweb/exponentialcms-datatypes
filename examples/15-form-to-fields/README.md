# 15: From a form to fields

**Shows:** `fieldInput()`, `FILE_DATATYPES`, `ValueDatatype` and `FieldInput` in a realistic flow: a form posts
strings, the class's datatypes decide how each is written.

```bash
npm run build && npm run examples -- 15
```

- Get the datatypes from the server's `contentClasses { fields { identifier datatype } }` (with a key), or from the
  types `@exponentialcms/codegen` generated.
- Convert form strings to the value types first (numbers, booleans), then let `fieldInput()` check and write them.
- Files are skipped here: send them as `upload` with a multipart request.
- Catch `TypeError` per field and show the message next to the field (see example 14).
