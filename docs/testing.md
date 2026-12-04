# Testing with the mock

**What this is.** How to test code that uses `@exponentialcms/datatypes`: pure functions you call directly, typed
fixtures, and the mock end point of the examples that reads values back the way the server's datatypes do. **When to
use it.** Unit tests of importers, forms and renderers.

Quick example, a serializer needs no mock at all:

```ts
import assert from 'node:assert/strict';
import { serializeFieldValue } from '@exponentialcms/datatypes';

assert.equal(serializeFieldValue('ezselection', ['News', 'Featured']), 'News|Featured');
```

## Testing serialized values

The functions are pure: same input, same output. Assert the exact text, including escaping. To be sure a value round
trips, split it back the way the kernel does: `examples/_mock/site.ts` has `explodeStr(text, delimiter)`, the
counterpart of `implodeStr()`:

```ts
import assert from 'node:assert/strict';
import { implodeStr } from '@exponentialcms/datatypes';
import { explodeStr } from '../examples/_mock/site.js';

const names = ['A | B', 'C\\D'];
assert.deepEqual(explodeStr(implodeStr(names), '|'), names);
```

Test refusals with `assert.throws(fn, TypeError)`.

## Time zones in tests

`eztime` from a `Date`, and date strings without a zone, depend on the runtime's zone. Make tests deterministic: build
`Date`s with `new Date(year, month, day, h, m, s)` and read them locally (as example 07 does), or run tests with
`TZ=UTC`.

## Typed fixtures

The value types make fixtures checked: a fixture that misses a field or has a wrong type fails to compile.

```ts
import type { Image } from '@exponentialcms/datatypes';

export const emptyImage: Image = { url: null, width: null, height: null, mimeType: null, alt: null, variations: [] };
```

## The mock end point

`examples/_mock/site.ts` exports `mockSite({ classes, required })`: a `fetch` function that answers `createContent`
and `updateContent` like `/api/graphql`, and records what it stored, each field parsed as the datatype's `fromString()`
would read it (`stored[n].fields[m].parsed`). It refuses what the server would refuse:

| The request | The mock answers |
|---|---|
| no `Authorization` header | `FORBIDDEN` |
| an unknown class | `BAD_USER_INPUT` |
| an attribute the class does not have | `BAD_USER_INPUT` |
| a `format` on a field that is not rich text | `BAD_USER_INPUT` |
| a required field missing in `createContent` | `BAD_USER_INPUT` |
| another operation | `VALIDATION` |

Copy it into your tests (it is part of the examples, not of the package). Example 13 uses it end to end.

## What the mock cannot tell you

It does not know your site's option names, policies, workflows or the datatypes' own validation (e-mail addresses,
ISBNs). Run a few tests against a test site (never production) for those.
