---
title: "Switch Controls"
verified: 2026-12-01
---

# Switch Controls

`pds_toggle_controls()` prints a list of on/off switches for a settings form, in the same style as the plugin's **Optimization** tab. It **echoes** its output; it doesn't return a string.

```php
function my_general_panel() {
    ob_start();
    pds_toggle_controls(array(
        array('name' => 'my_feature', 'title' => __('Enable my feature', 'my-textdomain')),
        array('name' => 'my_other',   'title' => __('Other option', 'my-textdomain'), 'value' => true),
        array('name' => 'my_icon',    'title' => __('With an icon', 'my-textdomain'), 'icon' => get_stylesheet_directory_uri() . '/icon.svg'),
    ));
    return ob_get_clean();   // admin page panels return their HTML
}
```

| Key | Notes |
|---|---|
| `name` | The option name, and the checkbox `name`. Register it with `register_setting()` in your settings group |
| `title` | The label |
| `value` | Optional. `true` forces the switch on. Without it, the switch is on when `get_option(name)` is truthy |
| `icon` | Optional image URL shown before the label |

A checked switch submits `on`, and an unchecked one submits nothing, so the option is saved empty. Read it with a strict comparison:

```php
if (get_option('my_feature') === 'on') { … }
```

The markup is the Phenix [option control](/design-system/forms/form-controls) in switch mode (`label.option-control[data-type="switch"]`). On a page built with [`pds_add_admin_page()`](./admin-pages) under a `pds-*` slug, the plugin's admin styles are loaded for it.
