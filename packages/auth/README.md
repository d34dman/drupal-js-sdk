# @drupal-js-sdk/auth

## Overview

Helpers for Drupal core session endpoints: session token, login, logout, password reset and registration. It relies on the configured HTTP client/session in your `Drupal` instance.

## Usage

```js hl_lines="5 7-10"
import { Drupal } from "@drupal-js-sdk/core";
import { DrupalAuth } from "@drupal-js-sdk/auth";

const drupal = new Drupal({ baseURL: "https://example.com" });
const auth = new DrupalAuth(drupal);

await auth.getSessionToken();
const isLoggedIn = await auth.loginStatus();
if (!isLoggedIn) {
  await auth.login("username", "password");
}
```

## Public API

### class `DrupalAuth`

#### Constructor

```js title=""
constructor(drupal: Drupal)
```

??? example

    ```js hl_lines="3-4"
    import { Drupal } from "@drupal-js-sdk/core";
    import { DrupalAuth } from "@drupal-js-sdk/auth";

    const drupal = new Drupal({ baseURL: "https://example.com" });
    const auth = new DrupalAuth(drupal);
    ```

#### getSessionToken

```js title=""
getSessionToken(): Promise<XhrResponse>
```

??? example
    ```js hl_lines="1"
    await auth.getSessionToken();
    ```

#### login

```js title=""
login(name: string, pass: string): Promise<XhrResponse>
```

??? example
    ```js hl_lines="1"
    await auth.login("username", "password");
    ```

#### loginStatus

```js title=""
loginStatus(): Promise<boolean>
```

??? example
    ```js hl_lines="1"
    const isLoggedIn = await auth.loginStatus();
    ```

#### logout

```js title=""
logout(logoutToken?: string): Promise<XhrResponse>
```

Drupal only accepts a logout with a token. `login()` stores it. For a user who logged in elsewhere, for example at `/user/login`, pass the token from Drupal: `\Drupal::csrfToken()->get('user/logout')`.

??? example
    ```js hl_lines="1"
    await auth.logout();
    ```

#### forcedLogout

```js title=""
forcedLogout(logoutToken?: string): Promise<boolean>
```

Logs out, then asks Drupal for the login status. Resolves to `false` when the user is still logged in.

??? example
    ```js hl_lines="1"
    const isLoggedOut = await auth.forcedLogout(drupalSettings.myModule.logoutToken);
    ```

#### passwordResetByUserName

```js title=""
passwordResetByUserName(name: string): Promise<XhrResponse>
```

??? example
    ```js hl_lines="1"
    await auth.passwordResetByUserName("username");
    ```

#### passwordResetByMail

```js title=""
passwordResetByMail(mail: string): Promise<XhrResponse>
```

??? example
    ```js hl_lines="1"
    await auth.passwordResetByMail("user@example.com");
    ```

#### register

```js title=""
register(name: string, mail: string): Promise<XhrResponse>
```

??? example
    ```js hl_lines="1"
    await auth.register("newuser", "newuser@example.com");
    ```

Notes

- Uses HTTP client and session from the provided `Drupal` instance.
- Errors are `DrupalError` with `getErrorCode()`.
