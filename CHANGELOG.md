# Changelog
All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Until 0.6.0, there were several packages. Changes that concern one of them name it.

## [0.7.1] - 2026-12-27

### Added
- `csrfToken` as an option, for a page that has the token already. It is replaced when the session changes.
- `isTimeout` for errors.
- Guides for Drupal in a subfolder and for errors in your own format.

## [0.7.0] - 2026-12-26

A new start as one small package. `@drupal-js-sdk/*` are not continued, everything is in `drupal-js-sdk`.

### Added
- `sdk.request()` and `sdk.fetch()` for any route, with the CSRF token for changes. A token from an old session is replaced.
- `auth: () => token` for access tokens.
- Errors have the `status`, the message of Drupal, and the messages per field in `fields`.
- `timeout` and `signal` also cover reading the answer.

### Changed
- `new Drupal()` is now `new DrupalSDK()`. It needs no `init()`.
- `auth.login()` returns the user. `loginStatus()` is now `isLoggedIn()`, `forcedLogout()` is part of `logout()`, `passwordResetByUserName()` and `passwordResetByMail()` are `resetPassword()`, and `register()` takes an object.
- `menu.getMenu()`: `items` is always a list, and the `id` is the position, for example "0.1".
- With `auth`, no cookies are sent. Without it, they are always sent to the site, also on another domain.

### Fixed
- Menus with several levels work with Drupal core. They only worked with the old contributed module.
- The logout works after a reload of the page.

### Removed
- Drupal 10, which is not supported any more.
- Entities and the JSON:API adapter. They come back in a simpler form, see the roadmap. Until then, use `sdk.request()` or stay with 0.6.
- `AxiosClient`, the storage classes, services, `DrupalRole`, `DrupalSettings`, and the error codes.

## [0.6.0] - 2026-12-26

### Security
- **xhr:** the default headers (for example the CSRF token), `auth` and `withCredentials` are only sent to the site at `baseURL`. Before, a request with the full URL of another site got them too. All earlier versions with a default `auth` or header are affected.
- **menu, entity, jsonapi:** menu names, entity types, bundles and IDs are encoded in the URL. `.` and `..` are refused. New in **interfaces**: `encodePathSegment()`.
- The packages no longer run `npx only-allow pnpm` when somebody installs them.

### Breaking
- **xhr:** if another site needs your default headers or credentials, pass them with the request.
- **auth:** `forcedLogout()` resolves to `false` when the user is still logged in. Before, it always resolved to `true`.
- **auth:** the constructor no longer fetches the CSRF token. Call `auth.init()`.
- **interfaces:** `ResourceHandlerInterface` is removed. **core:** the unused resource and entity handlers are removed.
- `dist/browser/index.js` is removed. It was the same as `dist/index.js`.
- The code is built for ES2022.
- Packages only depend on the packages they use. If you import **role**, **settings**, **xhr** or **interfaces** in your project, add them to your own dependencies.

### Added
- **entity**, **jsonapi:** new packages to load and list entities, with a fluent query builder, relations, pagination and `count()`. See the entity guide.
- **drupal-js-sdk:** `DrupalSDK` with `auth`, `menu` and `entities`.
- **core:** a default session store: `localStorage` in browsers, otherwise in memory. `DrupalConfig` accepts `session`.
- **interfaces:** `CoreInterface.getSessionService()`.
- **auth:** `logout()` and `forcedLogout()` accept a logout token, for users who did not log in with `login()`.
- **menu:** `list()` and `raw()`, short names for `getMenu()` and `getMenuRaw()`, and types for the menu data.
- **xhr:** `signal`, `timeoutMs`, `mode` and `cache` for requests.

### Fixed
- **auth:** `loginStatus()` understands the plain text answer of Drupal. With `FetchClient` it always returned `true`.
- **auth:** `logout()` clears the session and the CSRF token.
- **xhr:** `FetchClient` sends `data`. Before, `login()` did not send the name and the password.
- **xhr:** `FetchClient` no longer fails with "Illegal invocation" in browsers.

## [0.5.3] - 2025-08-27
- **xhr:** made parsing the response more robust.

## [0.5.2]
- **xhr:** `FetchClient` accepts query parameters like Axios.

## [0.5.1]
- Removed the hard dependency on axios.

## [0.5.0]
- Back to pnpm.

## [0.4.0] - [0.4.2]
- Switched to Bun. Fixed versions and the declaration of dependencies.

## [0.3.8] - [0.3.16]
The packages had different versions, so this lists the changes from new to old.
- Moved dependencies from `devDependencies` to `dependencies`, and added missing ones.
- **auth:** the keys of `DrupalAuthStore` match the response from Drupal.
- Removed the postinstall script.
- Separate builds for Node and browsers, made with Rollup. Dropped the CommonJS exports. Switched to pnpm.
- Added the type `module` to `package.json`.
- Moved `DrupalAuth`, `DrupalMenu`, `DrupalRole` and `DrupalSettings` from core to their own packages.
- Moved the HTTP client to **xhr** and all interfaces to **interfaces**. Made the fetch client more robust. axios 0.26.1.
- **storage:** `get()` and `set()` for web storage.
- Moved errors and storage to their own packages. Migrated to Yarn Berry.
- Removed `Drupal.core`. Renamed `CoreService` to `Core`.

## [0.1.2] - 2021-06-17
### Added
- Started using CHANGELOG.md
### Changed
- `axios` is a proper dependency, and no longer just a dev-dependency.

## [0.1.1] - 2021-06-17
### Changed
- `AxiosApiClient` would be the default api client for the project

### Fixed
- Reverted changes in last release 0.1.0 due to unstability reason

### Removed
- `FetchApiClient`, `NodeFetchApiClient` removed
- Removed optional dependency on `node-fetch` and `what-fetch`
## [0.1.0] - 2021-06-17
### Added
- `FetchApiClient`, `NodeFetchApiClient` added
- Introduced optional dependency on `node-fetch` and `what-fetch`
### Changed
- `NodeFetchApiClient` would be the default api client for the project