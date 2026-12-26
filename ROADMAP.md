# Direction, guidelines and roadmap

## What this is for

**The small client for JavaScript apps that use a Drupal session.** Typical users are a Svelte, React or Vue app inside a Drupal page, a dashboard, or an SPA with the Drupal login.

Such apps all write the same code again: get the CSRF token, send it, log in, log out, find out who is logged in, and turn Drupal's errors into something to show. The SDK does this correctly, for Drupal's own endpoints and for the custom routes of a module.

```ts
import { DrupalSDK } from "drupal-js-sdk";

const sdk = new DrupalSDK({ baseURL: "/" });

await sdk.auth.login("alice", "secret");
const board = await sdk.request<Board>("/api/my-module/board/1");
await sdk.request("/api/my-module/board/1", { method: "PATCH", json: board });
```

### Other tools

| Need                                                   | Use                                                                                                                                                                  |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public content with JSON:API, tokens, server rendering | [`@drupal-api-client/json-api-client`](https://www.npmjs.com/package/@drupal-api-client/json-api-client), [`next-drupal`](https://www.npmjs.com/package/next-drupal) |
| Queries for JSON:API                                   | [`drupal-jsonapi-params`](https://www.npmjs.com/package/drupal-jsonapi-params), which the SDK accepts                                                                |
| Caching and state                                      | TanStack Query, or the stores of your framework                                                                                                                      |

### Not planned

- A query builder. `drupal-jsonapi-params` is one.
- Adapters for other HTTP clients or APIs. `fetch` can be replaced, and that is enough.
- Caching, state management, components for frameworks, GraphQL.

## Guidelines

### Design

1. **One package, no dependencies.** Files separate the parts.
2. **Imports go in one direction:** `index → auth, menu, content → http → error`. `auth`, `menu` and `content` do not import each other. A lint rule checks this.
3. **It works after `new DrupalSDK({ baseURL })`.** No registration and no `init()`.
4. **Add an abstraction with its second use, not before.**
5. **Use the platform:** `fetch`, `AbortSignal`, `FormData`, `Headers`. Options have the names that `fetch` uses.
6. **Return data, throw errors.** A method returns what the app needs, not a response object. Each failed request throws a `DrupalError` with `status`, Drupal's message, and the errors per field.
7. **Never guess.** If Drupal does not tell something, for example the total of a list, the SDK does not return a number that looks right.

### Security

1. Tokens and credentials only go to the site at `baseURL`.
2. Passwords and CSRF tokens are never stored. The logout token is, because Drupal only sends it at login.
3. No data is shared between instances. On a server, each request gets its own instance.
4. Values in a path are encoded.

### Tests

1. **Real Drupal decides.** Each feature has a test against a real site. A mock only shows what we believe Drupal does.
2. Unit tests use a fake `fetch` with answers recorded from Drupal. They cover what is hard to cause on a real site.
3. Test behaviour through the public API, not internal classes.
4. A bug fix starts with a test that fails.

### Working on it

1. **A feature needs a real app that wants it.** Name it in the issue or the commit.
2. `pnpm check` passes before each commit. The changelog changes with the code.
3. Before 1.0, breaking changes are fine in minor versions. The changelog says what to change, in a line or two.
4. Supported are the Drupal versions that get security updates, today 11 and 12, and the Node versions with long-term support.
5. Keep it small enough to read in one sitting. The goal is below 6 kB (gzip) in total. It was 12 kB in 0.6.0.
6. The rules are the same for code written by people and by AI. `AGENTS.md` points here.

## Roadmap

The order matters, the versions are a rough guide. There are no dates.

### 0.7: the session, done right

- One package. The `@drupal-js-sdk/*` packages end with 0.6.0.
- `sdk.request()` for any route:
  - gets the CSRF token when it is first needed, and once again when Drupal refuses it
  - sends and reads JSON, accepts files, `signal` and a timeout
- `sdk.auth`: login, logout, password reset, registration.
  - Logout also works for a user who logged in on a Drupal page, with the token from `drupalSettings`.
  - Basic auth, or a function that returns a token, instead of the session.
- `DrupalError` for the formats of the user routes, REST and JSON:API.
- `sdk.menu`: as today. A clear message when the endpoint is off, which is Drupal's default.
- Tests against Drupal 11 and 12 in CI.
- Removed: Axios, storage, the service container, `role`, `settings`, and the entity layer until 0.8.

**Done when** `pm_app` uses it and its own code for login, logout and tokens is gone.

### 0.7.1: small things from a second app

Tried with an editor that has its own routes and a list with pages. When the user logs in again in another tab, it could not save any more. With the SDK it can. What was awkward:

- A page of Drupal already has the CSRF token, but the SDK asks for it again. As a header it is never replaced when the session changes. New: `csrfToken` as an option, only as the first token.
- The app has to look into `cause` to see a timeout. New: a property for it on `DrupalError`.
- `baseURL: "/"` is wrong for a Drupal in a subfolder. Guide: `drupalSettings.path.baseUrl`.
- Routes can have their own format for errors. Guide: it is in `data`.
- Some libraries repeat failed requests by themselves, the SDK does not. Guide: say so.

### 0.8: content

- `sdk.content("node", "article")`: list, get, create, update and delete with JSON:API.
- Included entities are part of the result.
- `next()` for the next page.
- Queries from `drupal-jsonapi-params`, or as plain objects.
- File upload.
- The current user. Only JSON:API tells it for an existing session.
- A clear message when JSON:API is read-only, which is Drupal's default.

**Done when** an app creates and edits content with it.

### 0.9: types and a second app

- Types for the content of a site. First try the existing generators for Drupal, then decide if anything is missing.
- A second app uses the SDK. What is awkward there gets changed now.
- Guides for the common setups: inside a Drupal page, SPA on another domain (CORS and cookies), server rendering.

### 1.0: a promise

- Two apps have used it in production for a while.
- One minor version went by without a breaking change.
- After that, breaking changes only come with major versions.

### Later, if an app needs it

OAuth login, translations, revisions, Views, several requests in one.
