# Errors

Each failed request throws a `DrupalError`.

| Property  | Content                                                       |
| --------- | ------------------------------------------------------------- |
| `message` | The message of Drupal, or a description                       |
| `status`  | The HTTP status, or `0` when there was no answer              |
| `fields`  | Messages per field after a failed validation                  |
| `data`    | The whole answer                                              |
| `isTimeout` | Whether the `timeout` of the request was over               |
| `cause`   | The original error, for example when the network is down      |

```ts
import { DrupalError } from "drupal-js-sdk";

try {
  await sdk.auth.login(name, pass);
} catch (error) {
  if (!(error instanceof DrupalError)) throw error;
  message = error.status === 0 ? "Please check your connection." : error.message;
}
```

## Your own format

The answer of your route is in `data`. For example, when it sends `{ "errors": { "title": "required" } }`:

```ts
const { errors } = error.data as { errors: Record<string, string> };
```

If it sends a `message`, the error has it as its message too.

## Aborted requests

When your app aborts a request with a `signal`, it gets the reason of the signal, not a `DrupalError`.
