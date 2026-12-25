---
"@drupal-js-sdk/auth": minor
---

Fix the login status and the forced logout.

- `loginStatus()` understands the plain text answer of Drupal. With `FetchClient` it always returned `true`.
- `forcedLogout()` returns `false` when the user is still logged in. Before, it always returned `true`.
- `logout()` and `forcedLogout()` accept a logout token, for users who did not log in with `login()`.
