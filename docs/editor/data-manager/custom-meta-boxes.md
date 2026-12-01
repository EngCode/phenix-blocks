---
title: "Custom Meta-Fields"
verified: 2026-12-01
source: https://phenix-projects.test/blog/blocks-docs/custom-meta-boxes/
source_modified: 2025-01-10
---

# Custom Meta Fields

**Data Manager → Meta Boxes** adds custom fields to posts or taxonomy terms: an icon for each category, features for a service, a price, a date …

![Meta fields](/images/2025/01/metafields-png.avif)

A meta box is a group of fields:

- **Group Title** and **Group Name/Key**.
- **Data Location**: **Post Type** (the fields show in the post editor) or **Taxonomy** (on the term add/edit screens), and the types or taxonomies it applies to.
- **Fields**, each with a **Name** (the meta key), a **Label** and a **Data Type**: Text, Date, Time, Email, Numbers, Textarea, Select, Multi-Select, Media File, Radio button, Checkbox or Switch button. Code can also create a repeater field.

![Add a meta box](/images/2025/01/metafields-add-png.avif)

The values are stored as normal post or term meta under the field name, so they can be read with `get_post_meta()` / `get_term_meta()`, shown by Query blocks and theme parts, and used for filtering. Meta boxes can be exported and imported as JSON. For developers: `pds_metabox_create()`.

::: warning Known issue
The **Radio button** and **Checkbox** types show a plain text box, and **Multi-Select** lets you choose only one value. Tracked as PB-234.
:::
