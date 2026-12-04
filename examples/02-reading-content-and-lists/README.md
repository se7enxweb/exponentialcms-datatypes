# 02: Content, locations and lists

**Shows:** `ContentBase`, `Location`, `ContentConnection`, `IsoDateTime`, `IsoDate`, `IsoTime`.

```bash
npm run build && npm run examples -- 02
```

- `ContentBase` is the GraphQL interface `Content`: every class's type has these fields.
- `Location.pathString` (`/1/2/556/868/`) lists the ancestors; `hidden` is hidden itself, `invisible` hidden by an
  ancestor.
- `ContentConnection` is a page of `children` or `search`: use `pageInfo.endCursor` as the next `after`.
- `IsoDateTime` is an instant; `IsoDate` a calendar date (do not turn it into a `Date` at midnight UTC); `IsoTime` a
  time of day.
