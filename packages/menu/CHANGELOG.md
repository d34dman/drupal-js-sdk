# @drupal-js-sdk/menu

## 0.5.4

### Patch Changes

- dc98c20: Unify docs import style and add top-level DrupalSDK facade.

  - Aggregator now exports `DrupalSDK` facade exposing `auth`, `menu`, and `entities` for a smoother DX.
  - Docs updated to prefer `import { DrupalSDK } from "drupal-js-sdk"` and facade usage.
  - Menu adds verb-style aliases: `list()` for `getMenu()` and `raw()` for `getMenuRaw()`.

  No breaking changes; previous APIs remain available.

- ee6d3a5: Type menu linkset response and fix tree conversion loops.

  - Add `MenuLinkset` and `MenuLinksetItem` types and guard against legacy/current keys.
  - `getMenuRaw()` is now typed; `normalizeListItems()` uses a type guard.
  - Replace side-effectful `map` with `forEach` when building the tree.

  No breaking changes to the public API.

- 246c5af: Security fixes.

  - `FetchClient` and `AxiosClient` send the default headers (for example the CSRF token), `auth` and `withCredentials` only to the site at `baseURL`. Before, a request with the full URL of another site got them too. If you need them there, pass them with the request.
  - A `GET` request no longer removes the CSRF token from the default headers, and the ETag of a response is no longer sent with other requests.
  - Relations that are loaded at the same time are no longer shared between users on a server.
  - Menu names, entity types, bundles and IDs are encoded in the URL. `.` and `..` are refused. New: `encodePathSegment()`.

- Updated dependencies [5d8dc19]
- Updated dependencies [5339b57]
- Updated dependencies [531131f]
- Updated dependencies [07de4bd]
- Updated dependencies [e9681cb]
- Updated dependencies [01f5e9b]
- Updated dependencies [246c5af]
- Updated dependencies [7de4c7c]
- Updated dependencies [5eaba6e]
  - @drupal-js-sdk/core@0.6.0
  - @drupal-js-sdk/interfaces@0.6.0
  - @drupal-js-sdk/xhr@0.6.0
  - @drupal-js-sdk/error@0.5.2
  - @drupal-js-sdk/storage@0.5.2

## 0.5.3

### Patch Changes

- Updated dependencies
  - @drupal-js-sdk/xhr@0.5.3
  - @drupal-js-sdk/core@0.5.3

## 0.5.2

### Patch Changes

- Updated dependencies
  - @drupal-js-sdk/xhr@0.5.2
  - @drupal-js-sdk/core@0.5.2

## 0.5.1

### Patch Changes

- 87d9ff8: Remove hard dependency on axios
- Updated dependencies [87d9ff8]
  - @drupal-js-sdk/interfaces@0.5.1
  - @drupal-js-sdk/core@0.5.1
  - @drupal-js-sdk/xhr@0.5.1
  - @drupal-js-sdk/error@0.5.1
  - @drupal-js-sdk/storage@0.5.1

## 0.5.0

### Minor Changes

- Revert to pnpm. BunTime is over.

### Patch Changes

- Updated dependencies
  - @drupal-js-sdk/interfaces@0.5.0
  - @drupal-js-sdk/storage@0.5.0
  - @drupal-js-sdk/error@0.5.0
  - @drupal-js-sdk/core@0.5.0
  - @drupal-js-sdk/xhr@0.5.0

## 0.4.2

### Patch Changes

- Fix dependency declaration
- Updated dependencies
  - @drupal-js-sdk/interfaces@0.4.2
  - @drupal-js-sdk/storage@0.4.2
  - @drupal-js-sdk/error@0.4.2
  - @drupal-js-sdk/core@0.4.2
  - @drupal-js-sdk/xhr@0.4.2

## 0.4.1

### Patch Changes

- Fix version issues
- Updated dependencies
  - @drupal-js-sdk/interfaces@0.4.1
  - @drupal-js-sdk/storage@0.4.1
  - @drupal-js-sdk/error@0.4.1
  - @drupal-js-sdk/core@0.4.1
  - @drupal-js-sdk/xhr@0.4.1

## 0.4.0

### Minor Changes

- Switched to Bun. Its Buntime!

### Patch Changes

- Updated dependencies
  - @drupal-js-sdk/xhr@0.4.0
  - @drupal-js-sdk/core@0.4.0
  - @drupal-js-sdk/error@0.4.0
  - @drupal-js-sdk/interfaces@0.4.0
  - @drupal-js-sdk/storage@0.4.0

## 0.3.16

### Patch Changes

- Fix version dependencies by moving them from "devdependenceis" to "dependencies"
- Updated dependencies
  - @drupal-js-sdk/storage@0.3.14
  - @drupal-js-sdk/error@0.3.14
  - @drupal-js-sdk/core@0.3.15
  - @drupal-js-sdk/xhr@0.3.14

## 0.3.15

### Patch Changes

- Fix missing package dependencies on "error" and "storage" packages

## 0.3.14

### Patch Changes

- Remove postinstall script from package.json

## 0.3.13

### Patch Changes

- 3c9c115: Create separate build for node and browser.
- 419dbf3: Use rollup instead of siroc and tsc for compiling typscript
- 3c9c115: Dropped CommonJS exports
- 419dbf3: Switched to pnpm package manager (discontinued yarn berry)

## 0.3.12

### Patch Changes

- Added type 'module' to package.json

## 0.3.11

### Patch Changes

- 7aeaa4c: Moved "DrupalMenu" into its own package "@drupal-js-sdk/menu"
