# Documentation of @exponentialcms/datatypes

**What this is.** The map of every page about `@exponentialcms/datatypes`: the value types of Exponential's GraphQL
API, the datatype mapping, and the string formats mutations write field values in. **When to use it.** Start here.

Quick example:

```ts
import { fieldInput, type Image } from '@exponentialcms/datatypes';

type Teaser = { title: string; image: Pick<Image, 'alt' | 'variations'> | null };
const field = fieldInput('publish_date', 'ezdatetime', new Date());
```

## Start here

| You are | Read, in this order |
|---|---|
| **new to Exponential or to this package** | [getting-started.md](getting-started.md), [exponential-background.md](exponential-background.md), [examples 01 to 03](../examples/README.md), [glossary.md](glossary.md) |
| **a framework developer** (components, forms, importers) | [reading-values.md](reading-values.md), [value-formats.md](value-formats.md), [writing-mutations.md](writing-mutations.md), [datatype-mapping.md](datatype-mapping.md), [errors.md](errors.md), [testing.md](testing.md) |
| **operations** (imports, the CMS side) | [writing-mutations.md](writing-mutations.md), [i18n.md](i18n.md), [security.md](security.md), [troubleshooting.md](troubleshooting.md), [exponential-background.md](exponential-background.md) |
| **a maintainer** of this package | [maintainers.md](maintainers.md), [api-reference.md](api-reference.md), [upgrading.md](upgrading.md), [value-formats.md](value-formats.md) |

## All pages

### Guides

| Page | What it covers |
|---|---|
| [getting-started.md](getting-started.md) | the first half hour |
| [installation.md](installation.md) | npm, pnpm, Yarn, Bun, Deno; runtimes; module formats |
| [configuration.md](configuration.md) | every parameter and every accepted input type |
| [authentication.md](authentication.md) | none here; what the requests carrying the values need |
| [errors.md](errors.md) | every refusal, and the server's errors for fields |
| [caching.md](caching.md) | what is static, what goes stale |
| [rendering-ssr-ssg-edge.md](rendering-ssr-ssg-edge.md) | runtimes, and the time-zone exception |
| [i18n.md](i18n.md) | languages, numbers, dates, time zones |
| [testing.md](testing.md) | pure tests, fixtures, the mock end point |
| [security.md](security.md) | delimiters, rich text, links, person data |
| [performance.md](performance.md) | run time and bundle size |

### Deep dives

| Page | What it covers |
|---|---|
| [value-formats.md](value-formats.md) | the exact text of every datatype, escaping, edge cases |
| [reading-values.md](reading-values.md) | every value type, its selection and its `null`s |
| [writing-mutations.md](writing-mutations.md) | from a value to stored content |
| [datatype-mapping.md](datatype-mapping.md) | datatype to GraphQL type to TypeScript type |

### Reference

| Page | What it covers |
|---|---|
| [api-reference.md](api-reference.md) | every export, generated from the source's TSDoc |
| [exponential-background.md](exponential-background.md) | the server: end point, keys, siteaccesses, content model, datatypes, cache tags, events, webhooks |
| [glossary.md](glossary.md) | terms |
| [troubleshooting.md](troubleshooting.md) | symptom, cause, fix |
| [faq.md](faq.md) | short answers |
| [upgrading.md](upgrading.md) | versions and deprecation policy |
| [maintainers.md](maintainers.md) | architecture, adding datatypes, releasing |

## Conventions

TypeScript blocks are compiled in CI against the built package; short blocks may use `article`, `endpoint` and
`apiKey`, declared in `scripts/doc-globals.d.ts`.
