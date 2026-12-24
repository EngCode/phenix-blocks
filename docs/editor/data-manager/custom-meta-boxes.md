---
title: "Custom Meta-Fields"
verified: 2026-12-24
source: https://phenix-projects.test/blog/blocks-docs/custom-meta-boxes/
source_modified: 2025-01-10
---

# Custom Meta Fields

**Data Manager → Custom Fields** (called Meta Boxes before 2.0.0-alpha.2) adds custom fields to posts or taxonomy terms: an icon for each category, features for a service, a price, a date …

![Two field groups in the Custom Fields list](/images/data-manager/custom-fields.webp)

A meta box is a group of fields. **Add Field Group** and **Advanced** open the full-screen builder:

- **Group** (side column): **Group Title**, **Group Key** and **Enabled**. A switched-off group shows nowhere; its saved values stay.
- **Show On**: **Posts** (the fields show in the post editor) and/or **Terms** (the term add/edit screens), the post types or taxonomies, and the **Box Position** on post screens (sidebar, or under the content).
- **Fields** (main area): **Add Field**, then click a field to open its settings. Drag a field by its head, or use the arrows, to change the order; the copy button duplicates it under itself with a new key; the delete button asks first (saved values stay).

Each field has:

| Setting | What it does |
|---|---|
| **Label** / **Key** | the label editors see / the meta key (filled from the label; lowercase letters, numbers, `-` and `_`, unique in the group) |
| **Type** | Text, Textarea, Number, Email, URL, Date, Time, Color; Select, Multi-Select, Radio Buttons, Checkboxes, Switch; Media File, Repeater |
| **Width** | Full, Half or One third of the box (full width in a narrow box such as the sidebar) |
| **Help Text** | a line under the field |
| **Placeholder** | text-like fields |
| **Default Value** | shown until a value is saved; for Select and Radio Buttons an option value. A Switch has **On by default** |
| **Required** | marks the field with `*` and the browser asks for a value |
| **Options** | Select, Multi-Select, Radio Buttons and Checkboxes: **A list I write** (rows of value and label; an empty label uses the value) or **Published posts of these post types** |
| **Sub-Fields** | Repeater: the fields of each row, set up like any field (every type, Media File and Select included). A sub-field can be a repeater too, three levels deep at most. In a row, fields set to **Auto** width share the line |

![The full-screen builder of a field group](/images/data-manager/field-builder.webp)

The list works like the Post Types list: **Quick Edit** changes the group title in the row, **Advanced** opens the full form, **Delete** asks first, and **Search** filters by title or key. Saved values stay in the database when a group is deleted.

The values are stored as normal post or term meta under the field name, so they can be read with `get_post_meta()` / `get_term_meta()`, shown by Query blocks and theme parts, and used for filtering. Meta boxes can be exported and imported as JSON. For developers: `pds_metabox_create()`.

On the post or term screen, **Add Row** adds a row to a repeater and **×** removes it. Rows left empty are not saved, and removing every row clears the value. A repeater is saved as an array of rows, each row an array of its sub-field keys (a nested repeater is an array of rows inside the row).

How choice fields are saved:

- **Checkboxes** with options: an array of the checked values; without options, one checkbox with the field's label, saved as `yes`.
- **Radio Buttons** without options: **Yes** and **No**, saved as `yes` or `no`.
- **Multi-Select**: an array of the chosen values.
- **Switch**: `yes`, or nothing when off (an empty value when it is on by default, so the default does not come back).

Options saved by the builder are rows of `value` and `label`; options set in code as `value => label` still work.

## REST API

Every field is registered with `register_post_meta()` / `register_term_meta()`. It shows under `meta` in the REST response of its post types and taxonomies, and the block editor and other REST clients can read and write it:

- Text-like fields, Select, Radio, Switch and Media File are strings. Numbers are strings too, and an empty number stays `""`.
- Multi-Select, and Checkboxes with options, are arrays of strings.
- A repeater is an array of objects with its sub-field keys; nested repeaters are arrays inside the row.
- Values are cleaned the same way as on the post screen: tags are removed, unsafe URLs are dropped and empty repeater rows are removed.
- Only users who can edit the post or term can write a field. Fields whose key starts with `_` are not registered and stay out of REST.
- A post type needs `custom-fields` support for its meta to show in REST, so the plugin adds it to the post types a group is shown on.

