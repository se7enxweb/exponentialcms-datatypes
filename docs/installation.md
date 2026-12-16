# Installation

**What this is.** How to add `@exponentialcms/datatypes` to a project with each package manager and runtime.
**When to use it.** Setting up a project.

Quick example:

```bash
npm install @exponentialcms/datatypes
```

## Package managers

| Tool | Command |
|---|---|
| npm | `npm install @exponentialcms/datatypes` |
| pnpm | `pnpm add @exponentialcms/datatypes` |
| Yarn | `yarn add @exponentialcms/datatypes` |
| Bun | `bun add @exponentialcms/datatypes` |
| Deno | `deno add npm:@exponentialcms/datatypes`, or import `npm:@exponentialcms/datatypes` directly |

No runtime dependencies. If you only use the types, install it as a dev dependency (`npm install -D`); then nothing of
it ships.

### Before the first npm release

Until 1.0.0 is on the npm registry, install from GitHub. The package builds itself on install (its `prepare` script
runs `npm run build`, as npm does for every git dependency), so `dist/` is there and both ESM and CommonJS imports
work:

```bash
npm install github:se7enxweb/exponentialcms-datatypes
pnpm add github:se7enxweb/exponentialcms-datatypes
yarn add @exponentialcms/datatypes@github:se7enxweb/exponentialcms-datatypes
bun add github:se7enxweb/exponentialcms-datatypes
```

Pin a commit for reproducible builds: `github:se7enxweb/exponentialcms-datatypes#<commit>`. The build needs the
package's development dependencies (TypeScript), which npm installs for the build only. CI proves it on every push:
`npm run test:install` installs the repository as a git dependency into an empty project and imports it.

## Runtimes

| Runtime | Version | Tested in CI | Notes |
|---|---|---|---|
| Node.js | 20, 22, 24 | yes, every push | |
| Bun | 1.x | yes, runtime cases (Bun 1.4) | plain JavaScript, no APIs beyond `Date`, `String`, `Number` |
| Deno | 2.x | yes, runtime cases (Deno 2.9) | `npm:` import |
| Cloudflare Workers | current compatibility date | yes, runtime cases in workerd (Miniflare) | no Node API used |
| Vercel / Netlify edge, Deno Deploy | current | no | no Node API used, as Workers |
| Browsers | current Chrome, Edge, Firefox, Safari | no | |
| React Native / Expo | current | no | `bigint` for `ezinteger` needs a runtime with BigInt (Hermes has it) |

"No" means: the package uses only core JavaScript, which these runtimes provide, but CI does not run there. Report a
problem on one of them as a bug.

One runtime difference matters: **`eztime` from a `Date`** uses the runtime's local time zone, which is usually UTC on
servers and edge functions and the visitor's zone in browsers. See [i18n.md](i18n.md#time-zones).

## Module formats

| Import | Resolves to |
|---|---|
| `import { fieldInput } from '@exponentialcms/datatypes'` | `dist/esm/index.js` with `dist/esm/index.d.ts` |
| `const { fieldInput } = require('@exponentialcms/datatypes')` | `dist/cjs/index.js` with `dist/cjs/index.d.ts` |

`sideEffects: false`: bundlers drop what you do not import.

## TypeScript settings

`moduleResolution` `node16`, `nodenext` or `bundler`; `strict` recommended. `exactOptionalPropertyTypes` works (the
package is built with it).

```json
{ "compilerOptions": { "target": "ES2022", "module": "NodeNext", "moduleResolution": "NodeNext", "strict": true } }
```

`bigint` literals (`42n`) for `ezinteger` need `target` ES2020 or later.

## Checking the installation

```bash
node --input-type=module -e "import('@exponentialcms/datatypes').then(m => console.log(m.serializeFieldValue('ezboolean', true)))"
# 1
```
