---
title: "Countries API"
status: unverified
source: https://phenix-projects.test/blog/blocks-docs/countries-list-api/
source_modified: 2025-01-10
---

# Countries API

::: warning Unverified
Imported from the original docs post [Countries API](https://phenix-projects.test/blog/blocks-docs/countries-list-api/) (last modified 2025-01-10). Check it against the current code before relying on it.
:::

## Countries List API

Phenix Blocks comes with a countries api with their flags and information’s for Developers to use in Theme Development and you can use it like this:

```
<?php
//===> Register the Countries in Options (One Time Only) <====//
if (!get_option("countries_list") && function_exist("pds_countries_register")) {
    pds_countries_register();
}

//===> Get Countires List <===//
$countris_list = get_option("countries_list");

//===> Output Example <====//
array(
    ["CountryCode"] => array {
        ["iso"]  => boolean
        ["name"] => string
        ["code"] => string
        ["dial_code"] => string
        ["capital"] => string
        ["flag"] => string(URL)
        ["flag_1x1"] => string(URL)
    }
);
```
