---
title: "Get Users Roles"
verified: 2026-12-01
source: https://phenix-projects.test/blog/blocks-docs/get-users-roles-list/
source_modified: 2025-01-10
---

# Users Roles List

The plugin copies the site's user roles into the `users_roles` option, so themes and editor controls can list them without loading `WP_Roles`. `pds_users_roles_register()` refreshes it on every `init` (WordPress writes the option only when the roles changed).

```php
$roles = get_option('users_roles');

foreach ($roles as $slug => $role) {
    echo esc_html($slug . ': ' . translate_user_role($role['name']));
}
```

Each entry is keyed by the role slug (`administrator`, `editor`, `author` …) and holds the role's `name` and its `capabilities` array, as in `$wp_roles->roles`. The option is also returned by the [options endpoint](./api-end-point-creator#the-plugin-s-own-endpoint).

The original post named the option `pds_users`; the option is `users_roles`.
