---
title: "Admin Pages"
verified: 2026-12-01
source: https://phenix-projects.test/blog/blocks-docs/admin-pages/
source_modified: 2025-01-10
---

# Admin Pages

`pds_add_admin_page()` builds a settings page with tabs, in the same look as the plugin's own **Design System** and **Data Manager** pages. It returns the page's HTML; you echo it from your menu page callback.

```php
pds_add_admin_page($page_title, $page_description, $form_page, $tabs_list, $submit_button);
```

| Argument | Description |
|---|---|
| `$page_title` | the `<h1>` of the page |
| `$page_description` | accepted but not printed |
| `$form_page` | the settings group: passed to `settings_fields()` and `do_settings_sections()` |
| `$tabs_list` | array of tabs, each `['title' => …, 'slug' => …, 'icon' => …, 'content' => 'callback', 'description' => …]`; `icon` and `description` are optional |
| `$submit_button` | `true` wraps the page in a form posting to `options.php` with a **Save Changes** button; `false` gives a plain page |

Each tab's `content` callback **returns** the panel's HTML (it is echoed for you). The first tab is open; the others are switched with the tab bar (the URL hash keeps the open tab).

```php
//===> Menu Entry <===//
add_action('admin_menu', function () {
    add_menu_page('My Settings', 'My Settings', 'manage_options', 'pds-my-settings', 'my_settings_page');
});

//===> Register the Options the Form Saves <===//
add_action('admin_init', function () {
    register_setting('pds-my-settings', 'my_option');
});

//===> Page <===//
function my_settings_page() {
    echo pds_add_admin_page(
        __('My Settings', 'my-textdomain'),
        '',
        'pds-my-settings',
        array(
            array(
                'title'   => __('General', 'my-textdomain'),
                'slug'    => 'my-general',
                'icon'    => 'fas fa-cog',
                'content' => 'my_general_panel',
            ),
        ),
        true
    );
}

function my_general_panel() {
    return '<input type="text" name="my_option" class="form-control" value="' . esc_attr(get_option('my_option')) . '">';
}
```

## Look and scripts

- The page uses WordPress admin markup (`.wrap`, `nav-tab-wrapper`, `submit_button()`), styled by the plugin's `pds-admin.css` and `pds-phenix-ui.css` under `.pds-ui`. Phenix front-end CSS is not loaded.
- Pages whose slug starts with `pds-` get the same styles and scripts as the plugin's own pages, including `phenix.js` (advanced selects with `.px-select`, uploaders, the repeater) and `admin/scripts.js` (tabs, notices).
- With another slug, enqueue what your panels need yourself.

The original post passed the returned HTML straight to `add_menu_page()` as its callback; that doesn't work, because `add_menu_page()` needs a callable.
