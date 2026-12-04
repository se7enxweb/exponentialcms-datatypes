# 05: Links, places, ratings, metadata and tags

**Shows:** `Link`, `EnhancedLink` (with a typed `content`), `SelectionOption`, `Country`, `Author`, `Matrix`,
`GeoLocation`, `Rating`, `Metadata`, `Tag`.

```bash
npm run build && npm run examples -- 05
```

- `EnhancedLink<T>` takes the type of the linked content: an `internal` link has `content` when the user may read it.
- `Rating.average` is `null` without votes.
- `Author` has a name only: the API never answers e-mail addresses.
- `Tag` exists while the eztags extension is active on the site; synonyms point to their main tag (`mainTagId`).
