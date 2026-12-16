# Writing mutations (deep dive)

**What this is.** The whole path from a value in your code to content stored in Exponential: building `FieldInput`s,
the mutations that take them, sending them, and what the server does. **When to use it.** Importing content, editing
tools, forms that create content.

Quick example:

```ts
import { fieldInput } from '@exponentialcms/datatypes';

async function graphql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ query, variables }),
  });
  const answer = (await response.json()) as { data: T; errors?: { message: string }[] };
  if (answer.errors?.length) throw new Error(answer.errors.map((e) => e.message).join('; '));
  return answer.data;
}

await graphql(
  'mutation ($id: Int!, $fields: [FieldInput!]!) { updateContent(id: $id, fields: $fields) { status version } }',
  { id: 312, fields: [fieldInput('title', 'ezstring', 'Twelve minutes of mobility')] },
);
```

With `@exponentialcms/client` the same is `createClient({ url, auth: apiKey(key) }).request(query, variables)`, with retries, typed errors and multipart uploads; the blocks here use plain `fetch` so they need nothing but this package.

## The mutations that take fields

| Mutation | Fields | Notes |
|---|---|---|
| `createContent(parentId, classIdentifier, fields, language, remoteId, publish)` | every **required** field of the class | publishes unless `publish: false` |
| `updateContent(id, fields, language, publish)` | only the fields to change; the others keep their value | a new version |
| `translateContent(id, language, fields, publish)` | the translated fields; the rest is copied from the main language | |

Each answers `status` (`PUBLISHED`, `DRAFT`, `PENDING` when an approval workflow holds it, `CANCELLED`), `contentId`,
`nodeId`, `version`, `content`.

## Steps

1. **Know the datatypes.** From the class definition: `contentClasses { identifier fields { identifier datatype required } }`
   (needs a signed-in request), or from the types `@exponentialcms/codegen` generated.
2. **Build the fields** with `fieldInput(identifier, datatype, value)`. Use the attribute identifier of the
   administration, not the GraphQL field name (`name` stays `name`, even though GraphQL reads it as `name_field`).
3. **Files** go as `{ identifier, upload: file }` (`fieldInput('image', 'ezimage', { file, alternativeText })`); the
   client sends them as multipart.
4. **Send** as variables (`$fields: [FieldInput!]!`), never interpolated into the query text.
5. **Read the answer**: a `status` other than `PUBLISHED` is not an error (a workflow may hold the publish).

## Who may write

Mutations are refused for anonymous requests; a personal API key needs `graphql:write` (with `graphql:read`); the
user's policies (`content/create` below the parent, `content/edit` of the object, in the language) decide each
change. Keys belong on servers only. See `@exponentialcms/client`'s authentication guide.

## Drafts and preview

```graphql
mutation { updateContent(id: 312, fields: [{ identifier: "title", value: "Draft title" }], publish: false) { status version } }
mutation { createPreviewToken(id: 312, version: 5, ttl: 600) { token expires } }
mutation { publishDraft(id: 312, version: 5) { status } }
```

## Idempotent imports

A mutation that timed out may have run. For imports, give each object a stable `remoteId` in `createContent`, and
before creating, look it up with `content(remoteId:)`: if it exists, `updateContent` it instead. That makes a re-run
of the import safe, whatever happened to the previous one.

## Batch size

Each mutation field runs one after the other; a request with many mutations is one long request. Send a few per
request (aliases: `a: createContent(...) b: createContent(...)`), and keep to the server's rate limit (600 per minute
for a key by default).

## Partial failure

When one mutation of a request fails, it answers `null` with an error, and the mutations before it keep their
results. Read `errors[].path` to see which one failed.
