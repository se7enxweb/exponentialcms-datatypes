# 03: Images, files and rich text

**Shows:** `Image`, `ImageVariation`, `imageVariation()`, `BinaryFile`, `RichText`.

```bash
npm run build && npm run examples -- 03
```

- Ask for the aliases you render: `variations(aliases: ["small", "large"]) { alias url width height mimeType }`.
- `imageVariation(image, alias)` returns `null` for a missing image or an alias the query did not ask for.
- An empty image field has every field `null` and no variations.
- `RichText.html` is HTML your editors control: sanitize it if you do not trust them (`@exponentialcms/richtext`).
