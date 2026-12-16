# Maintainer guide

**What this is.** How `@exponentialcms/datatypes` is built, tested, documented and released; how to add a datatype or
a field; how to follow the server's schema; the release checklist. **When to use it.** Before your first pull request
and before every release.

Quick example, the full local check that CI runs:

```bash
npm ci
npm run lint && npm run typecheck && npm test && npm run build && npm run docs:check && npm run examples && npm pack --dry-run
```

## Architecture

```text
src/
  index.ts       the public API: re-exports, nothing else
  values.ts      the value types of the schema (types only, no run-time code)
  datatypes.ts   DATATYPE_GRAPHQL_TYPES, FILE_DATATYPES, VALUE_DATATYPES, READ_ONLY_DATATYPES,
                 FieldValueInputs, FileFieldInputs, FieldInput, implodeStr, serializeFieldValue,
                 fieldInput, imageVariation
test/            unit tests (node:test); kernel-roundtrip.test.ts parses what is written with ports of the
                 kernel's fromString()
examples/        runnable examples; _mock/ is a mock end point that reads values back like the server
scripts/         build, test, docs and examples tooling
docs/            these documents; api-reference.md is generated
```

Design rules:

- **No runtime dependencies, no I/O, no state.** Pure functions and types.
- **Refuse, never guess.** A value the datatype would read differently throws `TypeError` before sending.
- **Follow the kernel.** Formats and escaping match the kernel's `fromString()` and `eZStringUtils`; when in doubt,
  read the kernel's datatype class.
- **Full shapes.** Value types list every field of the schema type; consumers `Pick<>`.

## Build and scripts

| Script | Does |
|---|---|
| `npm run build` | ESM and CommonJS builds into `dist/` |
| `npm run typecheck` | `tsc --noEmit` over `src` and `test` |
| `npm run lint` | ESLint, typescript-eslint strict |
| `npm test` | compiles and runs `test/` with `node --test` |
| `npm run docs:api` | regenerates `docs/api-reference.md` from the TSDoc of `src/` |
| `npm run docs:check` | fails on a stale API reference or an export without TSDoc and `@example`; type-checks every code block of README, docs and example READMEs against the built package |
| `npm run examples` | compiles and runs every example against the mock |

`docs:check` and `examples` import the package by its name, which resolves to `dist/`: build first. On a shared host,
run builds niced and one at a time.

## CI

`.github/workflows/ci.yml`, job `check` on Node 20, 22 and 24, on every push to `main`, every pull request and on
demand: lint, typecheck, test, build, docs:check, examples, `npm pack --dry-run`. A change merges only when all three
are green.

## Documentation rules

- Every export has a TSDoc summary and an `@example` with a ` ```ts ` block (enforced).
- `docs/api-reference.md` is generated: never edit it by hand.
- Every Markdown code block names its language; TypeScript blocks compile against the built package and may use the
  ambient names of `scripts/doc-globals.d.ts` (`article`, `endpoint`, `apiKey`).
- Pages open with "What this is / When to use it" and a quick example; terms follow [glossary.md](glossary.md).
- `exponential-background.md`, `glossary.md` and `upgrading.md` are shared by every `@exponentialcms/*` package: change
  them in all of them.

## How to add a datatype

To **read** a newly mapped datatype:

1. Check the kernel: the GraphQL type it answers (`doc/eng-us/features/6.0/graphql.md`, "Datatypes", and the schema
   builder).
2. Add the datatype to `DATATYPE_GRAPHQL_TYPES` with that type string.
3. If the GraphQL type is new, add its value type to `values.ts` (every field, nullable as the schema says) and to
   `GraphQLValueTypes`.
4. Tests: the mapping in `test/datatypes.test.ts`.
5. Docs: the tables in [datatype-mapping.md](datatype-mapping.md), [reading-values.md](reading-values.md) and the
   shared [exponential-background.md](exponential-background.md#datatypes-and-their-graphql-types); an example if it
   needs explaining.
6. Tell `@exponentialcms/codegen` (it reads the mapping) and release both.

To **write** a datatype:

1. Read its `fromString()` in `kernel/classes/datatypes/<datatype>/`: the delimiters, the escaping, what it refuses.
2. Add its input type to `FieldValueInputs`, with TSDoc on the member.
3. Add a `case` to `serializeFieldValue()`: use `implodeStr()` for escapable lists; refuse with `TypeError` whatever
   the kernel would read differently.
4. Tests for the format, the escaping and every refusal; a round-trip test with the kernel's splitting if possible.
5. Docs: [value-formats.md](value-formats.md), [configuration.md](configuration.md), [errors.md](errors.md); the
   mock's `parse()` in `examples/_mock/site.ts`; an example.

## How to add a field to a value type

1. Confirm the field in the server's schema (`./console exp:graphql:schema`).
2. Add it to the interface in `values.ts`, nullable unless the schema says `!`.
3. A new field is a minor change; making one required or narrower is a major change.

## Regenerating from the schema

This package is written by hand, not generated: the value types are small and stable, and their TSDoc matters. To
check them against a server, print its schema (`./console exp:graphql:schema` or introspection with a key) and compare
each object type with its interface here. `@exponentialcms/codegen` is the package that generates code from a schema.

## Release checklist

Releases are made by a maintainer, by hand. **A published version is permanent**: never changed, replaced or
withdrawn, on npm or as a git tag; a mistake is fixed by the next version.

1. Choose the version by [upgrading.md](upgrading.md); check what exists first: `git fetch --tags && git tag -l 'v*'
   --sort=version:refname | tail -5` and `npm view @exponentialcms/datatypes versions`.
2. Update `version` in `package.json` and the `CHANGELOG.md` heading, in one commit.
3. On a clean checkout of that commit run the full check above; CI green on `main`.
4. `npm pack` and inspect the tarball (`dist/`, `src/`, `docs/`, README, LICENSE, CHANGELOG; no build output of tests,
   docs or examples; no secrets).
5. Tag `v<version>`, push the tag, publish with the maintainers' npm credentials, create the GitHub release.
6. Release `@exponentialcms/codegen` and `@exponentialcms/write` with the new range when they need it.
