---
"@drupal-js-sdk/xhr": minor
"@drupal-js-sdk/interfaces": minor
"@drupal-js-sdk/entity": minor
"@drupal-js-sdk/jsonapi": patch
"@drupal-js-sdk/menu": patch
---

Security fixes.

- `FetchClient` and `AxiosClient` send the default headers (for example the CSRF token), `auth` and `withCredentials` only to the site at `baseURL`. Before, a request with the full URL of another site got them too. If you need them there, pass them with the request.
- A `GET` request no longer removes the CSRF token from the default headers, and the ETag of a response is no longer sent with other requests.
- Relations that are loaded at the same time are no longer shared between users on a server.
- Menu names, entity types, bundles and IDs are encoded in the URL. `.` and `..` are refused. New: `encodePathSegment()`.
