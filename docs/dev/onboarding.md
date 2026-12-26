# Development

The purpose, the rules and the plans are in [`ROADMAP.md`](https://github.com/d34dman/drupal-js-sdk/blob/main/ROADMAP.md).

## Folders

- `packages/drupal-js-sdk/src`: the SDK. Each file only imports files to its right:

```mermaid
graph LR
  index --> auth & menu --> http --> error
```

- `packages/drupal-js-sdk/tests`: `unit.test.ts`, and `drupal.test.ts` for a real Drupal
- `tests/drupal`: installs a Drupal for the tests
- `apps/demo-svelte-spa`: a small app
- `docs`: this site

## Commands

```bash
pnpm install
pnpm check     # everything except the tests with Drupal
pnpm test
pnpm format
```

## Tests with Drupal

Needs PHP with SQLite, and Composer.

```bash
tests/drupal/setup.sh /tmp/drupal 11
cd /tmp/drupal/web   # the path of the database is relative
PHP_CLI_SERVER_WORKERS=4 php -S 127.0.0.1:8888 .ht.router.php

# In another terminal
DRUPAL_URL=http://127.0.0.1:8888 pnpm test
```

## Release

1. Give "Unreleased" in `CHANGELOG.md` the version and the date, and set the version in `packages/drupal-js-sdk/package.json`.
2. Commit, push to `main`, and wait for CI.
3. `pnpm release`. To try it: `pnpm -r publish --dry-run`.
4. Tag the commit with the version, for example `0.7.0`, and push the tag.
