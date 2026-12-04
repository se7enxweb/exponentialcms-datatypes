# SSR, SSG and the edge

**What this is.** How `@exponentialcms/datatypes` behaves on servers, in builds, at the edge and in browsers. **When
to use it.** Running the same code in more than one place.

Quick example, the same call works everywhere:

```ts
import { serializeFieldValue } from '@exponentialcms/datatypes';

serializeFieldValue('ezdatetime', new Date('2026-10-29T13:45:00Z')); // '1793281500' on every runtime
```

## Everywhere the same, with one exception

Every function is pure core JavaScript: no I/O, no Node API, no global state. It runs unchanged in Node.js, Bun, Deno,
Cloudflare Workers, edge functions, browsers and React Native.

The exception is **`eztime` from a `Date`**: it writes the `Date`'s local hours. On a server or an edge function the
local zone is usually UTC; in a browser it is the visitor's. The same `Date` can give `13:45:00` on a server and
`14:45:00` in Berlin. Pass the time as `HH:MM` text when it matters.

Date **strings without a zone** (`'2026-10-29T13:45'`) are read as local time too, with the same effect for
`ezdate`/`ezdatetime`. Always send ISO 8601 with `Z` or an offset.

## Server-side rendering

Use the value types to type what your loaders return; render `RichText.html` only after sanitizing if editors are not
fully trusted; build `<img>` attributes with `imageVariation()` (or `imageAttributes()` of `@exponentialcms/client`,
which also checks the URL).

## Static builds

Typing a whole site by hand does not scale: generate types with `@exponentialcms/codegen` in the build, then use these
value types for shared components (an image component takes `Pick<Image, 'alt' | 'variations'>` whatever the class).

## The edge

Serializing values at the edge (for a form that posts to the CMS through a worker) is safe and cheap. Keep the key that
sends the mutation in the platform's secret store.

## Browsers

Import types freely (`import type` has no cost). The serializers are small; a form can validate a value in the
browser with the same function the server uses, and show the `TypeError` message next to the field before sending.
