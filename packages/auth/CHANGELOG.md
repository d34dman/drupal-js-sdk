# @drupal-js-sdk/auth

## 0.6.0

### Minor Changes

- 9e21e92: Fix the login status and the forced logout.

  - `loginStatus()` understands the plain text answer of Drupal. With `FetchClient` it always returned `true`.
  - `forcedLogout()` returns `false` when the user is still logged in. Before, it always returned `true`.
  - `logout()` and `forcedLogout()` accept a logout token, for users who did not log in with `login()`.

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

- Update DrupalAuthStore keys to match response from Drupal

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

- 7aeaa4c: Moved "DrupalAuth" to its own package "@drupal-js-sdk/auth"
