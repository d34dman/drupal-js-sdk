### Onboarding for Contributors

Quick orientation to the codebase and development flow.

#### Monorepo layout

- `packages/` contains publishable packages (core, interfaces, xhr, storage, auth, entity, jsonapi, menu, error).
- `drupal-js-sdk/` package re-exports most public APIs for convenience.
- `docs/` MkDocs site with guides and module docs.

#### Build and test

- Install: `pnpm i`
- Run all checks: `pnpm check`
- Build: `pnpm build`, test: `pnpm test`, lint: `pnpm lint`, check types: `pnpm typecheck`
- Format: `pnpm format`

The packages have no scripts or configuration of their own. The tools are set up once, in the root folder. Tests use the source of all packages, so they need no build.

#### Release

All packages share one version.

1. While you work, describe the changes in `CHANGELOG.md` under "Unreleased".
2. Give that section the new version and the date. Set the version: `pnpm -r --filter "./packages/*" exec npm pkg set version=0.7.0`
3. Commit, push to `main`, and wait for CI.
4. Publish with `pnpm release`. It runs all checks first. To try it, run `pnpm -r publish --dry-run`.
5. Tag the commit with the version, for example `0.7.0`, and push the tag.

#### Key packages

- `@drupal-js-sdk/interfaces`: shared types and contracts.
- `@drupal-js-sdk/core`: wires config, session and transport; exposes `Drupal`.
- `@drupal-js-sdk/xhr`: `FetchClient` and `AxiosClient` implementing `XhrInterface`.
- `@drupal-js-sdk/auth`: `DrupalAuth` (login/logout, session token, CSRF header).
- `@drupal-js-sdk/entity` + `@drupal-js-sdk/jsonapi`: entity loading via adapters.

#### Development tips

- Prefer `interfaces` types over widening types to keep boundaries clean.
- `DrupalError` should be thrown from transport boundaries for consistent error handling.
- For browser apps, set session via `drupal.setSessionService(new StorageInWeb())`.

See also:

- [System Architecture](architecture.md)
- [Runtime Architecture](runtime.md)
- [Login Sequence](sequence-login.md)
