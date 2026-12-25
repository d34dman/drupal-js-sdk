# @drupal-js-sdk/interfaces

## 0.6.0

### Minor Changes

- 5339b57: Entity layer enhancements: optional list/count, fluent builder params interop.

  - Interfaces:
    - Make `EntityAdapter.list` optional so custom adapters are not forced to implement it.
    - Add optional `EntityAdapter.count(options?)` for adapters that can return a total.
  - Entity package:
    - Expose `count()` via `EntityLoader` and `EntityService`.
    - Fluent builder adds `.params(obj)` and `.fromParams(instance)` interop (duck-type `.getQueryObject()`).
    - New helpers: `.findOne()` and `.count()`.
  - JSON:API adapter:
    - Implements optional `count()` using `meta.count` when available, falling back to `data.length`.

  These are additive changes designed to be backward compatible.

- 531131f: Improve developer experience for entity loading and listing.

  - interfaces (minor):
    - Add `EntityListOptions` and extend `EntityAdapter` with `list()`.
  - entity (minor):
    - Add `EntityLoader.list(options)` and convenience `EntityService.list(...)` / `EntityService.load(...)` methods.
  - jsonapi (minor):
    - Implement `list()` to GET collection results and normalize to `EntityRecord[]`.
  - xhr (patch):
    - Bind global `fetch` in `FetchClient` to avoid "Illegal invocation" errors in browsers.
    - Ensure request body from `config.data` is sent (JSON by default, preserves FormData/URLSearchParams/Blob).

  These changes enable cleaner collection queries and single-record loads (with optional `jsonapi.query`) and fix POST body handling.

- 07de4bd: Expose `getSessionService()` on `CoreInterface`.

  - Adds `getSessionService()` so consumers can access the configured `SessionInterface` directly from core.
  - Aligns interfaces with the default session store initialization in core for better DX and SSR safety.

  Backward compatible; additive interface surface.

- e9681cb: Add pagination result types and optional listPage API.

  - New types: `EntityPageInfo`, `EntityListResult<T>`
  - `EntityAdapter` gains optional `listPage(options?)` returning `{ items, page }`

  These are additive and backward compatible.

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

- 246c5af: Security fixes.

  - `FetchClient` and `AxiosClient` send the default headers (for example the CSRF token), `auth` and `withCredentials` only to the site at `baseURL`. Before, a request with the full URL of another site got them too. If you need them there, pass them with the request.
  - A `GET` request no longer removes the CSRF token from the default headers, and the ETag of a response is no longer sent with other requests.
  - Relations that are loaded at the same time are no longer shared between users on a server.
  - Menu names, entity types, bundles and IDs are encoded in the URL. `.` and `..` are refused. New: `encodePathSegment()`.

- 7de4c7c: HTTP client and auth lifecycle enhancements.

  - XHR
    - Add AbortSignal and request `timeoutMs` support
    - Pass through `mode` and `cache`
    - Support ArrayBuffer bodies
    - Add optional request/response interceptor signatures to `XhrInterface`
  - Auth
    - Defer CSRF token fetch to explicit `auth.init()`
    - On logout, clear session, reset user to anonymous, and clear `X-CSRF-Token`
  - Interfaces
    - Extend `XhrRequestConfig` and `XhrInterface` with the new options and interceptor hooks. No client implements `retry` or the interceptors yet

  Backward compatible; consumers can opt into the new features.

## 0.5.1

### Patch Changes

- 87d9ff8: Remove hard dependency on axios

## 0.5.0

### Minor Changes

- Revert to pnpm. BunTime is over.

## 0.4.2

### Patch Changes

- Fix dependency declaration

## 0.4.1

### Patch Changes

- Fix version issues

## 0.4.0

### Minor Changes

- Switched to Bun. Its Buntime!

## 0.3.13

### Patch Changes

- Remove postinstall script from package.json

## 0.3.12

### Patch Changes

- 3c9c115: Create separate build for node and browser.
- 419dbf3: Use rollup instead of siroc and tsc for compiling typscript
- 3c9c115: Dropped CommonJS exports
- 419dbf3: Switched to pnpm package manager (discontinued yarn berry)

## 0.3.11

### Patch Changes

- Added type 'module' to package.json
