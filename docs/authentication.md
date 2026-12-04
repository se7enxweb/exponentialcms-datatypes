# Authentication

**What this is.** What `@exponentialcms/datatypes` does about signing in: nothing, because it never sends a request;
and what the requests that carry its values need. **When to use it.** Before you send fields you built with this
package.

Quick example, the values come from here, the credentials from the client:

```ts
import { fieldInput } from '@exponentialcms/datatypes';

// endpoint: https://www.example.com/api/graphql; apiKey: a key with graphql:write, on a server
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

await graphql('mutation ($f: [FieldInput!]!) { updateContent(id: 312, fields: $f) { status } }', { f: [fieldInput('title', 'ezstring', 'New title')] });
```

With `@exponentialcms/client` the same is `createClient({ url, auth: apiKey(key) }).request(query, variables)`, with retries, typed errors and multipart uploads; the blocks here use plain `fetch` so they need nothing but this package.

## This package

- sends no request, reads no credential, holds no secret;
- is safe to bundle into browser code (types and pure functions only).

## What the requests need

| You send | Needs |
|---|---|
| a query that reads public content | nothing (anonymous) |
| a query that reads drafts or restricted content | a personal API key with `graphql:read`, or a user's OAuth token |
| a mutation with `fieldInput()` values | a key with `graphql:write` (and `graphql:read`), or a user's OAuth token; never anonymous unless the site allows it |
| `contentClasses` (the datatypes of a class) | a signed-in request (introspection is for signed-in requests by default) |

Mutations run with the policies of the user they run as: `content/create` below the parent, `content/edit` of the
object, in the language. Keys belong on servers and build steps, never in browser code.

The details (key scopes, public read keys, OAuth refresh) are in the authentication guide of
`@exponentialcms/client`, and the server side in [exponential-background.md](exponential-background.md#signing-in-anonymous-keys-tokens).
