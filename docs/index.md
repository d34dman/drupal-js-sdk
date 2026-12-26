# Drupal JavaScript SDK

The small client for JavaScript apps that use a Drupal session, for example a Svelte, React or Vue app inside a Drupal page.

- **Login and logout** with the session of Drupal
- **CSRF tokens** without any work
- **Any route** of Drupal or your own modules
- **Errors** with the message of Drupal, also per field
- **Menus** as a tree

It has no dependencies, and works in browsers and in Node.js. Supported are Drupal 11 and 12.

## Install

```bash
npm install drupal-js-sdk
```

## Quick start

```ts
import { DrupalSDK } from "drupal-js-sdk";

// "/" is the site that the page comes from. Otherwise use the full URL.
const sdk = new DrupalSDK({ baseURL: "/" });

await sdk.auth.login("alice", "secret");
const board = await sdk.request("/api/my-module/board/1");
await sdk.request("/api/my-module/board/1", { method: "PATCH", json: board });
const menu = await sdk.menu.getMenu("main");
await sdk.auth.logout();
```

## Options

| Option    | Purpose                                                                            |
| --------- | ---------------------------------------------------------------------------------- |
| `baseURL` | The URL of the site. A path only works in browsers.                                |
| `auth`    | Used instead of the session, see [Authentication](guide/authentication.md).        |
| `csrfToken` | The CSRF token, if the page has it already, see [Requests](guide/requests.md#csrf-tokens). |
| `headers` | Headers for each request to the site.                                              |
| `fetch`   | Replaces the global `fetch`, for example for tests or logging.                     |
| `storage` | Keeps the logout token. The default is the `localStorage`, or the memory on a server. |

!!! note "Drupal in a subfolder"

    In a page of Drupal, `baseURL: drupalSettings.path.baseUrl` is always right. It is `/` or, for example, `/my-site/`. The library of your app then needs `core/drupalSettings` as a dependency.

!!! warning "On a server"

    Create one `DrupalSDK` per request. An instance belongs to one user.

## Next

- [Requests](guide/requests.md)
- [Authentication](guide/authentication.md)
- [Errors](guide/errors.md)
- [Menus](guide/menu.md)
- [Another domain (CORS)](guide/cors.md)
