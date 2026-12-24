---
title: "Countries API"
verified: 2026-12-24
source: https://phenix-projects.test/blog/blocks-docs/countries-list-api/
source_modified: 2025-01-10
---

# Countries List

The plugin keeps a list of countries, with their dial codes, capitals and flag images, in the `pds_countries_list` option, for themes and forms.

- `pds_countries_register()` builds the list from the bundled `assets/json/countries.json` and `countries-phones.json`. It runs when the plugin is activated, and only if the option is empty.
- Flag images are not bundled: their URLs point to the `pdb-assets` repository on jsDelivr.
- The option is also returned by the [options endpoint](./api-end-point-creator#the-plugin-s-own-endpoint).

```php
//===> Build the list if it's missing (for example on a site where the plugin was activated before) <===//
if (!get_option('pds_countries_list') && function_exists('pds_countries_register')) {
    pds_countries_register();
}

$countries = get_option('pds_countries_list');
echo esc_html($countries['eg']['name']);      // Egypt
echo esc_html($countries['eg']['dial_code']); // +20
```

Up to version 1.9.0 the option was named `countries_list`. A theme that has to work with both can read `get_option('pds_countries_list', get_option('countries_list'))`.

Each entry is keyed by the lower-case country code:

| Key | Value |
|---|---|
| `iso` | from `countries.json` |
| `name` | country name |
| `code` | ISO 3166-1 alpha-2 code |
| `dial_code` | phone prefix, such as `+20` (empty if unknown) |
| `capital` | capital city (the country name if unknown) |
| `flag` | 4×3 flag image URL |
| `flag_1x1` | square flag image URL |

## In Contact Form 7

A Contact Form 7 select named `pds-country` gets every country as an option. See [Custom Functions](./custom-functions#contact-form-7-dynamic-selects).
