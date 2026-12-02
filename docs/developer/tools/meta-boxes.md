---
title: "Meta Boxes"
verified: 2026-12-01
---

# Meta Boxes

`pds_metabox_create()` adds groups of custom fields to post edit screens (as a meta box) or to taxonomy term screens (add and edit forms). It takes a **list** of groups, the same shape the Data Manager stores in the `pds_metabox` option.

```php
if (function_exists('pds_metabox_create')) {
    pds_metabox_create(array(
        array(
            'name'       => 'service_details',          // group key, also the nonce name
            'label'      => 'Service Details',          // meta box title
            'datatype'   => array('post_types'),        // or array('taxonomies')
            'post_types' => array('services'),          // for post_types
            // 'taxonomies' => array('service-type'),   // for taxonomies
            'position'   => 'side',                     // meta box context: side (default), normal, advanced
            'fields'     => array(
                array('name' => 'price',    'label' => 'Price',    'type' => 'number'),
                array('name' => 'summary',  'label' => 'Summary',  'type' => 'textarea'),
                array('name' => 'brochure', 'label' => 'Brochure', 'type' => 'media-file'),
                array('name' => 'level',    'label' => 'Level',    'type' => 'select',
                      'options' => array('basic' => 'Basic', 'pro' => 'Pro')),
                array('name' => 'related',  'label' => 'Related',  'type' => 'select',
                      'options' => 'post_type:services,post'),   // published posts of those types
                array('name' => 'featured', 'label' => 'Featured', 'type' => 'option-switch'),
                array('name' => 'faq', 'label' => 'FAQ', 'type' => 'repeater', 'sub_fields' => array(
                    array('name' => 'question', 'label' => 'Question', 'type' => 'text'),
                    array('name' => 'answer',   'label' => 'Answer',   'type' => 'textarea'),
                )),
            ),
        ),
    ));
}
```

Call it before the `add_meta_boxes` / `save_post` hooks run, for example from `functions.php`.

## Field types

| `type` | Field | Saved as |
|---|---|---|
| any input type: `text`, `date`, `time`, `email`, `number`, `url`, `color` … | `<input type="…">` | text, sanitised by type (email, URL, number, colour, or plain text) |
| `textarea` | `<textarea>` | text, `sanitize_textarea_field()` |
| `select` | a select. `options` is an array `value => label`, or `post_type:type1,type2` for the published posts of those types (value: post ID) | the chosen value |
| `multi-select` | a select that allows several values, with the same `options` | an array of the chosen values, or nothing when none is chosen |
| `option-radio` | one radio button per option (**Yes** / **No** when the field has no `options`) | the chosen value, or nothing |
| `option-checkbox` | one checkbox per option; without `options`, a single checkbox with the field's label | an array of the checked values; `yes` for the single checkbox; nothing when none is checked |
| `option-switch` | a switch | `yes`, or nothing when it is off |
| `media-file` | a **Replace** button that opens the media library | the file URL |
| `repeater` | rows of `sub_fields` (text, textarea or select), with add and remove buttons | an array of rows; every value is passed through `sanitize_text_field()` |

An unchecked switch or checkbox, and a radio or multi-select with nothing chosen, deletes the field's meta when the post or term is saved.

The values are stored as ordinary meta under each field's `name`:

```php
$price = get_post_meta(get_the_ID(), 'price', true);
$faq   = get_post_meta(get_the_ID(), 'faq', true);   // array of array('question' => …, 'answer' => …)
$icon  = get_term_meta($term->term_id, 'icon', true);
```

## Saving and security

- **Posts.** Values are saved on `save_post`, only for users who can `edit_post` that post, and only with the group's nonce.
- **Terms.** The fields show on the term add and edit forms (`{taxonomy}_add_form_fields`, `{taxonomy}_edit_form_fields`). Values are saved on `created_{taxonomy}` / `edited_{taxonomy}` for users who can `edit_term`.
- **Sanitising.** Every value is sanitised by its field type (`pds_metabox_clean_value()`), and every value is escaped when the edit screen shows it.
- **Escape on output.** The values are plain text: escape them in your templates (`esc_html()`, `esc_url()`, `esc_attr()`).

On the edit screens the fields are wrapped in `.pds-ui.pds-fields` and get the plugin's admin styles and `phenix.js` (uploader, selects, repeater). The front-end Phenix CSS doesn't load there.

The Data Manager screen for the same thing is described in [Custom Meta Fields](/editor/data-manager/custom-meta-boxes).
