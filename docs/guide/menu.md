# Menus

```ts
const items = await sdk.menu.getMenu("main");
```

```json
[
  {
    "id": "0",
    "name": "Products",
    "href": "/products",
    "level": 1,
    "items": [{ "id": "0.0", "name": "New", "href": "/products/new", "level": 2, "items": [] }]
  }
]
```

The menu only has the items that the user may see.

The endpoint is off by default. Turn it on at `/admin/config/services/linkset`, or with Drush:

```bash
drush config:set system.feature_flags linkset_endpoint true --yes
drush cache:rebuild
```
