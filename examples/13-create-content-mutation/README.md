# 13: A createContent mutation

**Shows:** `fieldInput()` building the `fields` variable of `createContent`, sent with plain `fetch` to the mock end
point of [`_mock/site.ts`](../_mock/site.ts), which reads each value back the way the datatype does.

```bash
npm run build && npm run examples -- 13
```

- This package builds values; it does not send requests. Send them with `fetch`, with `@exponentialcms/client`
  (`client.request(CreateArticle, { parentId, classIdentifier, fields })`), or with `@exponentialcms/write`, which
  wraps the mutations with types.
- Mutations need a signed-in request: a personal API key with `graphql:write`, or a user's OAuth token, on a server.
- The server refuses what this package cannot know: a missing required field, an attribute the class does not have,
  an option name that does not exist. Those come back as GraphQL errors with `BAD_USER_INPUT`.

To use a real site, replace `site.fetch` by `fetch` and `endpoint` by your site's `/api/graphql`. Never run an
example that writes against production.
