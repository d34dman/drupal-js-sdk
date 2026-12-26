# Another domain (CORS)

When the app does not come from the domain of Drupal, Drupal has to allow it. In `sites/default/services.yml`:

```yaml
parameters:
  cors.config:
    enabled: true
    # Protocol, host and port of the app. "*" does not work with a session.
    allowedOrigins: ["https://app.example.com"]
    allowedMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"]
    allowedHeaders: ["accept", "authorization", "content-type", "x-csrf-token"]
    exposedHeaders: false
    maxAge: 600
    supportsCredentials: true
```

Clear the caches afterwards.

## The session cookie

- **Same site**, for example `app.example.com` and `api.example.com`: works.
- **Different sites**, for example `my-app.com` and `example.com`: the cookie also needs `SameSite=None` and HTTPS. Some browsers still block it, because they block cookies of third parties. Then use a token, see [Authentication](authentication.md#without-a-session).

```yaml
parameters:
  session.storage.options:
    cookie_samesite: None
```

## Check it

The answer must have `Access-Control-Allow-Origin` with the origin of the app, and `Access-Control-Allow-Credentials: true`:

```bash
curl -i -X OPTIONS https://api.example.com/session/token \
  -H "Origin: https://app.example.com" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: content-type, x-csrf-token"
```
