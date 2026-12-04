# Changelog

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
