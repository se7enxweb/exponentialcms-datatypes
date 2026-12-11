# Changelog

## 1.0.3 (2026-12-10)

- Updated: Published from GitHub Actions with npm provenance: the package page on npmjs.com links the commit
  and the workflow run that built this version. The code is the same as in 1.0.2.

## 1.0.2 (2026-12-09)

The GitHub tag v1.0.1 of this package (and its GitHub release) was never published to npm: the Release
workflow refused it, because the README still said the package was not on npm and the CHANGELOG had no 1.0.1
section. 1.0.2 is the first version on npm; it holds everything v1.0.1 did.

- Added: runtime cases (`test/runtime/cases.mjs`) that CI runs in Node.js, Bun, Deno and workerd on every push:
  serializers, refusals and dates give the same texts in each runtime, and a file field's `File` goes out in a real
  multipart request. The release gates block a failing run.
- Updated: The README follows the common layout of the @exponentialcms packages (install, quick start, API
  reference, configuration, errors, runtime compatibility with what CI really runs, security, related packages).
- Updated: docs/security.md no longer says `ezurl` links are unchecked: the serializers refuse script addresses;
  only links stored by other means need checking before rendering.
- Added: `serializeFieldValue()` and `fieldInput()` write every built-in datatype that can be written. New value
  formats for `ezgmaplocation`, `xrowmetadata`, `ngenhancedlink`, `sckenhancedselection`, `ngclasslist`, `ezoption`,
  `ezmultioption`, `ezrangeoption`, `ezmultiprice`, `ezsubtreesubscription`, `ezproductcategory` and `eztags`, each in
  the format its `fromString()` reads in the Exponential 6.0.15 kernel (33 datatypes written as values in all).
- Added: `fieldInput()` builds the field of a file datatype (`ezimage`, `ezbinaryfile`, `ezmedia`) from
  `{ file, alternativeText? }` or `{ file, fileName? }`: the file as `upload`, the text as `value`.
- Added: `READ_ONLY_DATATYPES` (`ezenum`, `ezsrrating`) with the reason each cannot be written: the kernel datatype
  has no `fromString()`, so the server would ignore the value. Both serializers refuse them with that reason.
- Added: `VALUE_DATATYPES`, and the types `FileFieldInputs`, `FileDatatype`, `WritableDatatype`, `FieldWriteInputs`,
  `ReadOnlyDatatype`. Every one of the 38 datatypes of `DATATYPE_GRAPHQL_TYPES` is exactly one of value, file or
  read-only, checked at compile time in the tests.
- Updated: checks before sending where the kernel refuses or ignores a value: `ezinteger` outside -2147483648 to
  2147483647 (the kernel's integer column; a larger `bigint` was accepted before), a control character in an
  `ezemail`, a script address (`javascript:` ...) in an `ezurl`, country codes that are not two letters, keywords
  over 255 characters, and an empty `ezselection`, `ezurl`, `ezidentifier`, `ezoption` or `ezmultioption`, which the
  kernel ignores (the field would keep its value).
- Updated: the forms the kernel's `toString()` writes are accepted as they are: `eztime` as `9:5:0`, `ezdate` and
  `ezdatetime` as Unix seconds in digits, `ezauthor` with the author id.
- Updated: tests for every datatype, with round trips through ports of the kernel's `fromString()` and the texts
  its `toString()` writes; the documentation (value formats, datatype mapping, configuration, errors, security,
  troubleshooting, FAQ) and examples 06, 12 and 14 cover all 38 datatypes.

## 1.0.0 (not released yet)

- Updated: The package builds itself when it is installed from its GitHub repository (`prepare`), checked in CI by
  installing it as a git dependency (`npm run test:install`).
- Updated: documentation: guides (getting started, installation, configuration, authentication, errors, caching,
  SSR/SSG/edge, languages and time zones, testing, security, performance, troubleshooting, FAQ, upgrading,
  maintainers, glossary), deep dives on value formats, reading values, writing mutations and the datatype mapping,
  an API reference generated from TSDoc with an example for every export, and 15 runnable examples; CI type-checks
  every code block of the documentation and runs the examples.
- Added: the value types of the GraphQL schema of Exponential and the GraphQL type of every built-in datatype.
- Added: `serializeFieldValue()`, `fieldInput()`, `implodeStr()` for the value formats of mutations;
  `imageVariation()`.

- Updated: The license expression is `MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later`, in that order everywhere.
  LICENSING.md explains the choice, the texts are in the root (LICENSE-*) and in LICENSES/ with REUSE.toml, so
  GitHub and npm both detect the licenses.
- Added: CONTRIBUTING.md, and the release workflow: a tag `v<version>` on main publishes the package to npm with
  provenance after the release gates (metadata, license, docs, npm pack contents, publint, Are the types wrong?).

