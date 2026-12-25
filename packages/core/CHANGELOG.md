# @drupal-js-sdk/core

## 0.6.0

### Minor Changes

- 5d8dc19: Add default browser session store with in-memory fallback.

  - `Drupal` now initializes `SessionInterface` automatically:
    - Uses `StorageInWeb(window.localStorage)` in browsers when available
    - Falls back to `StorageInMemory` otherwise (SSR, tests)
  - Accepts optional `session` in `DrupalConfig` to override the default.
  - `CoreInterface` now includes `getSessionService()`.

  This improves DX by ensuring `DrupalAuth` and other consumers have a session by default.

### Patch Changes

- 01f5e9b: Introduce explicit Entity loading layer with pluggable adapters and cleanup of unused core code.

  Highlights:
  - New "@drupal-js-sdk/entity" package providing EntityService and EntityLoader (adapter registry).
  - New "@drupal-js-sdk/jsonapi" adapter for JSON:API entity loading (explicit opt-in).
  - Aggregator now re-exports the new packages.
  - Core cleaned up: removed unused resource/entity handlers; removed the entities() convenience from core.

  Breaking note (interfaces):
  - Removed export of ResourceHandlerInterface from "@drupal-js-sdk/interfaces".

  Migration:
  - If you previously relied on ResourceHandlerInterface, remove those imports.
  - For entity loading, opt-in explicitly:
    1. import { EntityService } from "@drupal-js-sdk/entity";
    2. import { JsonApiEntityAdapter } from "@drupal-js-sdk/jsonapi";
    3. const svc = new EntityService(drupal);
    4. svc.registerAdapter("jsonapi", (ctx) => new JsonApiEntityAdapter(ctx));
    5. const loader = svc.entity({ entity: "node", bundle: "article" }, "jsonapi");
       await loader.load("<id>");

- Updated dependencies [5339b57]
- Updated dependencies [531131f]
- Updated dependencies [07de4bd]
- Updated dependencies [e9681cb]
- Updated dependencies [01f5e9b]
- Updated dependencies [246c5af]
- Updated dependencies [7de4c7c]
- Updated dependencies [5eaba6e]
  - @drupal-js-sdk/interfaces@0.6.0
  - @drupal-js-sdk/xhr@0.6.0
  - @drupal-js-sdk/error@0.5.2
  - @drupal-js-sdk/storage@0.5.2

## 0.5.3

### Patch Changes

- Updated dependencies
  - @drupal-js-sdk/xhr@0.5.3

## 0.5.2

### Patch Changes

- Updated dependencies
  - @drupal-js-sdk/xhr@0.5.2

## 0.5.1

### Patch Changes

- 87d9ff8: Remove hard dependency on axios
- Updated dependencies [87d9ff8]
  - @drupal-js-sdk/interfaces@0.5.1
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
  - @drupal-js-sdk/xhr@0.5.0

## 0.4.2

### Patch Changes

- Fix dependency declaration
- Updated dependencies
  - @drupal-js-sdk/interfaces@0.4.2
  - @drupal-js-sdk/storage@0.4.2
  - @drupal-js-sdk/error@0.4.2
  - @drupal-js-sdk/xhr@0.4.2

## 0.4.1

### Patch Changes

- Fix version issues
- Updated dependencies
  - @drupal-js-sdk/interfaces@0.4.1
  - @drupal-js-sdk/storage@0.4.1
  - @drupal-js-sdk/error@0.4.1
  - @drupal-js-sdk/xhr@0.4.1

## 0.4.0

### Minor Changes

- Switched to Bun. Its Buntime!

### Patch Changes

- Updated dependencies
  - @drupal-js-sdk/xhr@0.4.0
  - @drupal-js-sdk/error@0.4.0
  - @drupal-js-sdk/interfaces@0.4.0
  - @drupal-js-sdk/storage@0.4.0

## 0.3.15

### Patch Changes

- Fix version dependencies by moving them from "devdependenceis" to "dependencies"
- Updated dependencies
  - @drupal-js-sdk/storage@0.3.14
  - @drupal-js-sdk/error@0.3.14
  - @drupal-js-sdk/xhr@0.3.14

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

- 7aeaa4c: Moved "DrupalRole" to its own package "@drupal-js-sdk/role"
- 7aeaa4c: Moved "DrupalSettings" to its own package "@drupal-js-sdk/settings"
- 7aeaa4c: Moved "DrupalMenu" into its own package "@drupal-js-sdk/menu"
- 7aeaa4c: Moved "DrupalAuth" to its own package "@drupal-js-sdk/auth"

## 0.3.10

### Patch Changes

- ec139b1: Extract Xhr functionality into its own module
- ec139b1: Improved robustnuss of fetch client
- 18c367c: Refactored code to move all interefaces into @drupal-js-sdk/interfaces
- ec139b1: Bumped axios version to 0.26.1

## 0.3.9

### Patch Changes

- Introduce package dependency

## 0.3.8

### Patch Changes

- 5be26d8: Moved error and storage into its own sub packages
- 1e93c59: Migrated to yarn berry
