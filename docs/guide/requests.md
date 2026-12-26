# Requests

`request()` works with any route and returns the data: parsed JSON, text, or `null` without content.

```ts
const board = await sdk.request<Board>("/api/my-module/board/1");
```

It takes the options of [`fetch`](https://developer.mozilla.org/en-US/docs/Web/API/RequestInit), and these:

| Option    | Purpose                                                      |
| --------- | ------------------------------------------------------------ |
| `json`    | Sent as JSON. The default method is then `POST`.             |
| `query`   | A string, an object, `URLSearchParams`, or `DrupalJsonApiParams` |
| `timeout` | Milliseconds until the request is given up                   |

```ts
await sdk.request("/api/my-module/boards", {
  query: { status: true, ids: [1, 2], filter: { title: "x" } },
  timeout: 5000,
});
```

## CSRF tokens

Drupal wants a token for changes with a session. The SDK asks for it before the first change, and again when the session changed. The route of your module needs this requirement to be protected:

```yaml
requirements:
  _csrf_request_header_token: "TRUE"
```

In a page of Drupal, your module can put the token into the page. This saves a request:

```php
use Drupal\Core\Access\CsrfRequestHeaderAccessCheck;

$build['#attached']['drupalSettings']['my_module']['csrfToken'] =
  \Drupal::csrfToken()->get(CsrfRequestHeaderAccessCheck::TOKEN_KEY);
$build['#cache']['contexts'][] = 'session';
```

```ts
new DrupalSDK({ baseURL: "/", csrfToken: drupalSettings.my_module.csrfToken });
```

Do not set it as a header. The SDK does not replace a token in `headers` when the session changes.

## Failed requests

They are not repeated, except once after a refused CSRF token. Some other libraries do this by themselves, for example `ky`.

## Files

```ts
const body = new FormData();
body.set("file", input.files[0]);
await sdk.request("/api/my-module/upload", { body });
```

## The whole response

`fetch()` returns the response, for example to read its headers. It throws the same errors.

```ts
const response = await sdk.fetch("/api/my-module/board/1", {
  headers: { "If-None-Match": etag },
});
if (response.status !== 304) {
  board = await response.json();
}
```

## JSON:API

Functions for content are planned for 0.8. Until then, `request()` works with [`drupal-jsonapi-params`](https://www.npmjs.com/package/drupal-jsonapi-params):

```ts
const query = new DrupalJsonApiParams().addFilter("status", "1").addPageLimit(10);
const { data } = await sdk.request("/jsonapi/node/article", { query });
```

A change needs the header `Content-Type: application/vnd.api+json`. By default, Drupal only allows to read. This is changed at `/admin/config/services/jsonapi`.

## Other sites

A full URL of another site works too. That site gets no cookies, tokens or default headers.
