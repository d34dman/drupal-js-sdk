# @drupal-js-sdk/xhr

## 0.6.0

### Minor Changes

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

### Patch Changes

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

- 5eaba6e: Fetch client: bind for safety, preserve identity for tests.

  - Ensure the internal fetch function is bound to the global to avoid illegal invocation errors.
  - Expose the original (unbound) client via `getClient()` so identity comparisons in tests continue to work.

  No API changes; behavior is safer across environments.

- Updated dependencies [5339b57]
- Updated dependencies [531131f]
- Updated dependencies [07de4bd]
- Updated dependencies [e9681cb]
- Updated dependencies [01f5e9b]
- Updated dependencies [246c5af]
- Updated dependencies [7de4c7c]
  - @drupal-js-sdk/interfaces@0.6.0
  - @drupal-js-sdk/error@0.5.2

## 0.5.3

### Patch Changes

- Make parsing response more robust

## 0.5.2

### Patch Changes

- FetchClient can accept query param like Axios

## 0.5.1

### Patch Changes

- 87d9ff8: Remove hard dependency on axios
- Updated dependencies [87d9ff8]
  - @drupal-js-sdk/interfaces@0.5.1
  - @drupal-js-sdk/error@0.5.1

## 0.5.0

### Minor Changes

- Revert to pnpm. BunTime is over.

### Patch Changes

- Updated dependencies
  - @drupal-js-sdk/interfaces@0.5.0
  - @drupal-js-sdk/error@0.5.0

## 0.4.2

### Patch Changes

- Fix dependency declaration
- Updated dependencies
  - @drupal-js-sdk/interfaces@0.4.2
  - @drupal-js-sdk/error@0.4.2

## 0.4.1

### Patch Changes

- Fix version issues
- Updated dependencies
  - @drupal-js-sdk/interfaces@0.4.1
  - @drupal-js-sdk/error@0.4.1

## 0.4.0

### Minor Changes

- Switched to Bun. Its Buntime!

### Patch Changes

- Updated dependencies
  - @drupal-js-sdk/error@0.4.0
  - @drupal-js-sdk/interfaces@0.4.0

## 0.3.14

### Patch Changes

- Fix version dependencies by moving them from "devdependenceis" to "dependencies"
- Updated dependencies
  - @drupal-js-sdk/error@0.3.14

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
