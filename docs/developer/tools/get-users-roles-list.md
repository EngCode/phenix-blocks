---
title: "Get Users Roles"
status: unverified
source: https://phenix-projects.test/blog/blocks-docs/get-users-roles-list/
source_modified: 2025-01-10
---

# Get Users Roles

::: warning Unverified
Imported from the original docs post [Get Users Roles](https://phenix-projects.test/blog/blocks-docs/get-users-roles-list/) (last modified 2025-01-10). Check it against the current code before relying on it.
:::

## Get Users Roles List

a shortcut function to get the registered user’s rules, if you’re running a membership system in your theme.

```php
<?php
//===> Get List of the Registered Rules <===//
$users_roles = get_option("pds_users");

//===> Output Example <===//
array {
  ["administrator"] => array {
    ["name"]=>string
    ["capabilities"]=>array
  }
}
```
