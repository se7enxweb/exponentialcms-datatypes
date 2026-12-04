# Performance

**What this is.** What `@exponentialcms/datatypes` costs at run time and in bundles. **When to use it.** Importing
large amounts of content, or watching bundle size.

Quick example, types cost nothing:

```ts
import type { Image, RichText } from '@exponentialcms/datatypes'; // erased at compile time: 0 bytes shipped
```

## Run time

| Operation | Cost |
|---|---|
| `serializeFieldValue` for scalars | one `String()` or a regular expression test |
| lists (`ezselection`, `ezauthor`, `ezmatrix`) | linear in the text length (one replace and split per value) |
| `imageVariation` | a linear search over the variations asked for (a handful) |
| `DATATYPE_GRAPHQL_TYPES` lookup | an object property |

Serializing a million values takes well under a second on current hardware; an import is limited by the server, not
by this package. For imports: batch a few mutations per request, respect the rate limit (600 per minute for a key by
default), and send requests in parallel only as far as the server allows.

## Bundle size

ESM, `sideEffects: false`, no dependencies. `import type` costs nothing. Importing `fieldInput` brings
`serializeFieldValue` and `implodeStr` with it (a few hundred bytes minified); `DATATYPE_GRAPHQL_TYPES` is a small
object.

## Reading performance

The value types do not make queries cheaper; the selection does. Ask only for the fields and image aliases you
render; `variations(aliases: [...])` with the two or three sizes of your `srcset`, not all.
