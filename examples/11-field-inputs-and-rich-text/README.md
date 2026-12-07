# 11: Field inputs and rich text

**Shows:** `fieldInput()`, `FieldInput`, the `format` of `ezxmltext` (`TEXT`, `HTML`, none), and a file field with
`upload`.

```bash
npm run build && npm run examples -- 11
```

| `format` | The value is | Use it for |
|---|---|---|
| `TEXT` | plain text; a paragraph per block of text parted by an empty line | text areas, imports of plain text |
| `HTML` | simple HTML: `p`, `h1`-`h6`, `strong`, `em`, `a`, lists, tables; unknown markup is dropped by the server | editors in the browser, imports from HTML |
| none | the datatype's stored XML | copying a field from one object to another (`RichText.xml`) |

Files (`ezimage`, `ezbinaryfile`, `ezmedia`, see `FILE_DATATYPES`) have no value format:
`fieldInput('image', 'ezimage', { file, alternativeText })` puts the `Blob` or `File` in `upload`, and
`@exponentialcms/client` sends the request as multipart.
