# Getting started

**What this is.** A guided first half hour with `@exponentialcms/datatypes`: typing what queries read, picking image
aliases, and writing field values for mutations that the server reads exactly as you meant. **When to use it.** You
read or write Exponential content from TypeScript and want the field values typed and the string formats right.

Quick example:

```ts
import { fieldInput, imageVariation, type Image } from '@exponentialcms/datatypes';

declare const image: Pick<Image, 'variations'> | null;
const medium = imageVariation(image, 'medium');                       // { alias, url, width, height, mimeType } | null
const title = fieldInput('title', 'ezstring', 'Ten minutes of mobility'); // { identifier: 'title', value: 'Ten ...' }
```

## What the package is

| It has | For |
|---|---|
| **value types** (`Image`, `RichText`, `Price`, `ContentBase` ...) | typing the answers of queries |
| **the datatype mapping** (`DATATYPE_GRAPHQL_TYPES`, `GraphQLValueTypes`, `FILE_DATATYPES`) | code generators and code that works with any class |
| **serializers** (`serializeFieldValue`, `fieldInput`, `implodeStr`) | writing field values in mutations |
| **one helper** (`imageVariation`) | picking an alias of an image |

It does **not** send requests. Use it with `@exponentialcms/client` (or any GraphQL client, or plain `fetch`).
It has no runtime dependencies and no side effects; importing only types costs nothing at run time.

## Step 1: install

```bash
npm install @exponentialcms/datatypes
```

More package managers: [installation.md](installation.md).

## Step 2: type what a query reads

Each datatype answers a GraphQL type; this package has a TypeScript type for each. A query asks for some fields of
it, so `Pick<>` the ones you ask for:

```ts
import type { Image, RichText } from '@exponentialcms/datatypes';

// node(urlAlias: "...") { ... on ng_article { title intro { html } image { alt variations(aliases: ["small", "medium"]) { alias url width height mimeType } } } }
interface Article {
  title: string;
  intro: Pick<RichText, 'html'>;
  image: Pick<Image, 'alt' | 'variations'> | null;
}
```

Fields of a value are `null` when the server has nothing for them (an empty image has `url: null`). An empty
relation or an unreadable one is `null` too. Handle `null` everywhere the type says so.

For a whole site, let `@exponentialcms/codegen` generate these interfaces from the site's classes; it builds on the
types of this package.

## Step 3: pick an image alias

```ts
import { imageVariation } from '@exponentialcms/datatypes';

const small = imageVariation(article.image, 'small');
const src = small?.url ?? '/placeholder.svg';
```

`imageVariation()` returns `null` when the image is empty or the query did not ask for that alias.

## Step 4: write a field value

Mutations (`createContent`, `updateContent`, `translateContent`) take fields as strings in each datatype's format.
`fieldInput()` writes them and refuses values the datatype would read differently:

```ts
import { fieldInput } from '@exponentialcms/datatypes';

const fields = [
  fieldInput('title', 'ezstring', 'Ten minutes of mobility'),
  fieldInput('intro', 'ezxmltext', 'First paragraph.\n\nSecond one.', 'TEXT'),
  fieldInput('publish_date', 'ezdatetime', new Date()),
  fieldInput('tags', 'ezkeyword', ['health', 'mobility']),
  fieldInput('kind', 'ezselection', ['News']),
  fieldInput('related', 'ezobjectrelationlist', [312, 318]),
];
```

The second argument is the attribute's **datatype**; TypeScript then checks the value's type.

## Step 5: send the mutation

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

const result = await graphql<{ createContent: { status: string; contentId: number } }>(
  `mutation ($fields: [FieldInput!]!) {
     createContent(parentId: 556, classIdentifier: "ng_article", fields: $fields) { status contentId }
   }`,
  { fields: [fieldInput('title', 'ezstring', 'Ten minutes of mobility')] },
);
```

With `@exponentialcms/client` the same is `createClient({ url, auth: apiKey(key) }).request(query, variables)`, with retries, typed errors and multipart uploads; the blocks here use plain `fetch` so they need nothing but this package.

Mutations need a key with `graphql:write` (or a user's token) and run on a server. `@exponentialcms/write` wraps the
mutations with types.

## Step 6: handle refusals

```ts
import { serializeFieldValue } from '@exponentialcms/datatypes';

try {
  serializeFieldValue('ezkeyword', ['salt, pepper']);
} catch (error) {
  if (error instanceof TypeError) console.warn(error.message); // a keyword cannot hold a comma
}
```

Every refusal: [errors.md](errors.md).

## Where next

| You want to | Read |
|---|---|
| every datatype's format and its edge cases | [value-formats.md](value-formats.md) |
| every value type and its `null`s | [reading-values.md](reading-values.md) |
| a full mutation flow | [writing-mutations.md](writing-mutations.md) |
| the datatype to GraphQL type table | [datatype-mapping.md](datatype-mapping.md) |
| every export | [api-reference.md](api-reference.md) |
| runnable programs | [examples/](../examples/README.md) |
