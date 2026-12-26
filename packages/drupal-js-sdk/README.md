# drupal-js-sdk

The small client for JavaScript apps that use a Drupal session, for example a Svelte, React or Vue app inside a Drupal page. It handles the login, CSRF tokens, errors and menus, for the routes of Drupal and of your own modules.

No dependencies. Works in browsers and in Node.js, with Drupal 11 and 12.

```
npm install drupal-js-sdk
```

```ts
import { DrupalSDK, DrupalError } from "drupal-js-sdk";

const sdk = new DrupalSDK({ baseURL: "/" });

if (!(await sdk.auth.isLoggedIn())) {
  await sdk.auth.login("alice", "secret");
}

// Any route. The CSRF token is added to changes.
const board = await sdk.request<Board>("/api/my-module/board/1");
await sdk.request("/api/my-module/board/1", { method: "PATCH", json: board });

try {
  await sdk.auth.register({ name: "alice", mail: "alice@example.com" });
} catch (error) {
  if (error instanceof DrupalError) {
    error.status; // 422
    error.fields; // { name: ["The username alice is already taken."] }
  }
}
```

[Documentation](https://d34dman.github.io/drupal-js-sdk/) · [Changelog](https://github.com/d34dman/drupal-js-sdk/blob/main/CHANGELOG.md) · [Roadmap](https://github.com/d34dman/drupal-js-sdk/blob/main/ROADMAP.md)
