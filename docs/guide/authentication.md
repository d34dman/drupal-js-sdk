# Authentication

## Session

```ts
const user = await sdk.auth.login("alice", "secret"); // { uid, name, roles }
await sdk.auth.isLoggedIn(); // true
await sdk.auth.logout();
```

Drupal leaves out what the user may not see of the own account, for example `roles`.

`logout()` throws when the user is still logged in afterwards.

### A user who logged in on a Drupal page

Drupal only accepts a logout with a token, and only tells it at login. For a user who did not use `login()`, your module has to put it into the page:

```php
$build['#attached']['drupalSettings']['my_module']['logoutToken'] =
  \Drupal::csrfToken()->get('user/logout');
$build['#cache']['contexts'][] = 'session';
```

```ts
await sdk.auth.logout(drupalSettings.my_module.logoutToken);
```

## Accounts

```ts
await sdk.auth.register({ name: "alice", mail: "alice@example.com", pass: "secret" });
await sdk.auth.resetPassword({ mail: "alice@example.com" });
```

`register()` needs the REST resource "User registration", and visitors must be allowed to create accounts. Drupal only accepts `pass` when it does not verify the mail address.

`resetPassword()` does not tell whether there is such a user, because Drupal does not either.

## Without a session

```ts
// A token, for example from OAuth. Called for each request.
new DrupalSDK({ baseURL, auth: () => getAccessToken() });

// Basic auth, only for servers.
new DrupalSDK({ baseURL, auth: { username: "bot", password: "secret" } });
```
