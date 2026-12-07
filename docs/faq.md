# FAQ

**What this is.** Short answers to common questions about `@exponentialcms/datatypes`. **When to use it.** Before
opening an issue.

Quick example: *Can I use it without TypeScript?* Yes, the serializers are plain JavaScript:

```js
import { serializeFieldValue } from '@exponentialcms/datatypes';
console.log(serializeFieldValue('ezdatetime', Date.now()));
```

**Does it send requests?** No. It types values and writes strings. Send with `@exponentialcms/client`, any GraphQL
client, or `fetch`.

**Why strings for every field?** The server reads every field of a mutation with the datatype's `fromString()`, the
CSV import's format. One format for every datatype keeps the API small; this package hides the formats.

**Why does `ezdate` take milliseconds but write seconds?** Inputs follow JavaScript (`Date.now()` is milliseconds);
the output follows the kernel (Unix seconds).

**Can I write images with it?** Yes, as an upload: `fieldInput('image', 'ezimage', { file, alternativeText })`
puts the file in `FieldInput.upload`, and `@exponentialcms/client` sends it as multipart. Files have no value format.

**Why is my datatype not in `FieldValueInputs`?** It is a file (`FileFieldInputs`: `ezimage`, `ezbinaryfile`,
`ezmedia`), one of the two that cannot be written (`READ_ONLY_DATATYPES`: `ezenum`, `ezsrrating`, which have no
`fromString()` in the kernel), or not one of the 38 built-in datatypes. For the last, write `{ identifier, value }`
yourself in the datatype's own format, if the server's datatype reads one.

**Why is `average` of `Rating` nullable but `count` not?** Without votes there is no average; the count is 0.

**Where do generated types come from?** `@exponentialcms/codegen`, which builds on these value types.

**Is `DATATYPE_GRAPHQL_TYPES` the schema?** It is the kernel's default mapping. A site's schema extensions can map
more datatypes; the server's schema is the truth.

**Does the naming style change `FieldInput.identifier`?** No. Mutations always take the administration's attribute
identifier.

**License?** MIT, GNU LGPL v2.1 or later, or GNU GPL v2.0 or later, at your choice (see [LICENSING.md](../LICENSING.md)).
