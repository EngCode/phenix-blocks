---
title: "Custom Meta-Fields"
verified: 2026-12-18
source: https://phenix-projects.test/blog/blocks-docs/custom-meta-boxes/
source_modified: 2025-01-10
---

# Custom Meta Fields

**Data Manager → Custom Fields** (called Meta Boxes before 2.0.0-alpha.2) adds custom fields to posts or taxonomy terms: an icon for each category, features for a service, a price, a date …

![Meta fields](/images/2025/01/metafields-png.avif)

A meta box is a group of fields:

- **Group Title** and **Group Name/Key**.
- **Data Location**: **Post Type** (the fields show in the post editor) or **Taxonomy** (on the term add/edit screens), and the types or taxonomies it applies to.
- **Fields**, each with a **Name** (the meta key), a **Label** and a **Data Type**: Text, Date, Time, Email, Numbers, Textarea, Select, Multi-Select, Media File, Radio button, Checkbox or Switch button. Code can also create a repeater field.

![Add a meta box](/images/2025/01/metafields-add-png.avif)

The list works like the Post Types list: **Quick Edit** changes the group title in the row, **Advanced** opens the full form, **Delete** asks first, and **Search** filters by title or key. Saved values stay in the database when a group is deleted.

The values are stored as normal post or term meta under the field name, so they can be read with `get_post_meta()` / `get_term_meta()`, shown by Query blocks and theme parts, and used for filtering. Meta boxes can be exported and imported as JSON. For developers: `pds_metabox_create()`.

The Data Manager has no place to enter a field's choices, so a field made here shows:

- **Checkbox**: one checkbox with the field's label, saved as `yes` (nothing when unchecked).
- **Radio button**: **Yes** and **No**, saved as `yes` or `no`.
- **Select** and **Multi-Select**: an empty list. Their choices, and the choices of radio and checkbox fields, are set in code (see `pds_metabox_create()`). **Multi-Select** saves an array of the chosen values.
