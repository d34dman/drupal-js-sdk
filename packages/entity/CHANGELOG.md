# @drupal-js-sdk/entity

## 0.6.0

### Minor Changes

- 5339b57: Entity layer enhancements: optional list/count, fluent builder params interop.

  - Interfaces:
    - Make `EntityAdapter.list` optional so custom adapters are not forced to implement it.
    - Add optional `EntityAdapter.count(options?)` for adapters that can return a total.
  - Entity package:
    - Expose `count()` via `EntityLoader` and `EntityService`.
    - Fluent builder adds `.params(obj)` and `.fromParams(instance)` interop (duck-type `.getQueryObject()`).
    - New helpers: `.findOne()` and `.count()`.
  - JSON:API adapter:
    - Implements optional `count()` using `meta.count` when available, falling back to `data.length`.

  These are additive changes designed to be backward compatible.

- 531131f: Improve developer experience for entity loading and listing.

  - interfaces (minor):
    - Add `EntityListOptions` and extend `EntityAdapter` with `list()`.
  - entity (minor):
    - Add `EntityLoader.list(options)` and convenience `EntityService.list(...)` / `EntityService.load(...)` methods.
  - jsonapi (minor):
    - Implement `list()` to GET collection results and normalize to `EntityRecord[]`.
  - xhr (patch):
    - Bind global `fetch` in `FetchClient` to avoid "Illegal invocation" errors in browsers.
    - Ensure request body from `config.data` is sent (JSON by default, preserves FormData/URLSearchParams/Blob).

  These changes enable cleaner collection queries and single-record loads (with optional `jsonapi.query`) and fix POST body handling.

- a84415f: Add relationship loader and pagination passthrough.

  - Attach non-enumerable `rel(name).load()` to loaded/listed records; coalesces concurrent loads
  - Add `EntityService.listPage()` and `FluentEntity.listPage()` that return `{ items, page }` when adapter supports it

  Backwards compatible; existing `list()`/`load()` unaffected.

- 401451c: Add fluent entity builder for improved DX.

  - New `FluentEntity` with chainable API: `select`, `include`, `sort`, `page`, filters (`whereEq`, `whereContains`, `whereIn`, `whereRange`).
  - Add `DrupalEntity.node(bundle)` to obtain a fluent builder.
  - Support `id(...).get()` for single record and `.list()` for collections.
  - Export `FluentEntity` from `@drupal-js-sdk/entity`.

  These changes enable concise, discoverable entity queries while remaining adapter-agnostic.

- 01f5e9b: Introduce explicit Entity loading layer with pluggable adapters and cleanup of unused core code.

  Highlights:
  - New "@drupal-js-sdk/entity" package providing EntityService and EntityLoader (adapter registry).
  - New "@drupal-js-sdk/jsonapi" adapter for JSON:API entity loading (explicit opt-in).
  - Aggregator now re-exports the new packages.
  - Core cleaned up: removed unused resource/entity handlers; removed the entities() convenience from core.

  Breaking note (interfaces):
  - Removed export of ResourceHandlerInterface from "@drupal-js-sdk/interfaces".

  Migration:
  - If you previously relied on ResourceHandlerInterface, remove those imports.
  - For entity loading, opt-in explicitly:
    1. import { EntityService } from "@drupal-js-sdk/entity";
    2. import { JsonApiEntityAdapter } from "@drupal-js-sdk/jsonapi";
    3. const svc = new EntityService(drupal);
    4. svc.registerAdapter("jsonapi", (ctx) => new JsonApiEntityAdapter(ctx));
    5. const loader = svc.entity({ entity: "node", bundle: "article" }, "jsonapi");
       await loader.load("<id>");

- 246c5af: Security fixes.

  - `FetchClient` and `AxiosClient` send the default headers (for example the CSRF token), `auth` and `withCredentials` only to the site at `baseURL`. Before, a request with the full URL of another site got them too. If you need them there, pass them with the request.
  - A `GET` request no longer removes the CSRF token from the default headers, and the ETag of a response is no longer sent with other requests.
  - Relations that are loaded at the same time are no longer shared between users on a server.
  - Menu names, entity types, bundles and IDs are encoded in the URL. `.` and `..` are refused. New: `encodePathSegment()`.

### Patch Changes

- 9afdbcc: Strengthen generics and remove `any` in entity and JSON:API layers.

  - EntityLoader: replace `(as any)` with typed narrowing for optional adapter methods.
  - FluentEntity: add precise filter value typing and safer param building; remove `any`.
  - JsonApiEntityAdapter: parse response with type guards and return `EntityRecord<T>` with stricter attributes/relationships typing.

  No breaking API changes; improvements are internal typing and safety.

- Updated dependencies [5339b57]
- Updated dependencies [531131f]
- Updated dependencies [07de4bd]
- Updated dependencies [e9681cb]
- Updated dependencies [01f5e9b]
- Updated dependencies [246c5af]
- Updated dependencies [7de4c7c]
  - @drupal-js-sdk/interfaces@0.6.0
