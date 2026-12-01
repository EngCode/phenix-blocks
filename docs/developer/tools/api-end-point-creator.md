---
title: "API End-Point"
verified: 2026-12-01
source: https://phenix-projects.test/blog/blocks-docs/api-end-point-creator/
source_modified: 2025-01-10
---

# API End-Point

`pds_add_api()` registers a REST route under the plugin's namespace, `pds-blocks/v2`, with one callback for reading and one for writing. Call it on `rest_api_init`.

```php
pds_add_api(array(
    'api_slug'   => '/my-data',          // route: /wp-json/pds-blocks/v2/my-data
    'api_props'  => array(),             // "args" of the write routes (validation, sanitising)
    'get_method' => 'my_data_get',       // GET
    'set_method' => 'my_data_set',       // POST, PUT, PATCH
    'read_prem'  => '__return_true',     // see the note below
    'write_prem' => 'my_data_can_write', // permission for every method
));
```

| Key | Used for |
|---|---|
| `api_slug` | the route, with a leading slash |
| `api_props` | the `args` of the POST/PUT/PATCH routes |
| `get_method` | callback for GET (`WP_REST_Server::READABLE`) |
| `set_method` | callback for POST, PUT and PATCH |
| `write_prem` | `permission_callback` of **all** routes, reading included |
| `read_prem` | accepted, but not used |

::: warning Known issue
Reading uses `write_prem`, not `read_prem`, so a public read endpoint needs a separate `register_rest_route()` call. Make `write_prem` check a capability and the REST nonce (`X-WP-Nonce`), as the plugin's own `/options` route does.

Tracked as PB-212.
:::

## Example

```php
add_action('rest_api_init', function () {
    pds_add_api(array(
        'api_slug'   => '/my-data',
        'api_props'  => array('value' => array('sanitize_callback' => 'sanitize_text_field')),
        'get_method' => fn() => array('value' => get_option('my_data', '')),
        'set_method' => function (WP_REST_Request $request) {
            update_option('my_data', $request->get_param('value'));
            return array('saved' => true);
        },
        'read_prem'  => '__return_true',
        'write_prem' => fn() => current_user_can('manage_options') && wp_verify_nonce($_SERVER['HTTP_X_WP_NONCE'] ?? '', 'wp_rest'),
    ));
});
```

```js
// In the admin or the editor (PDS_WP_KEY carries the REST nonce)
const data = await wp.apiFetch({ path: '/pds-blocks/v2/my-data' });
await wp.apiFetch({ path: '/pds-blocks/v2/my-data', method: 'POST', data: { value: 'new' } });
```

## The plugin's own endpoint

`/wp-json/pds-blocks/v2/options` is built with `pds_add_api()` in `admin/pds-admin.php`:

- **GET** returns every option of the [options list](/developer/options) that is marked for the API.
- **POST** saves each parameter of the request as an option.
- Both need `manage_options` and a valid REST nonce.

The editor controls and the Design System / Data Manager pages read and save their settings through it.
