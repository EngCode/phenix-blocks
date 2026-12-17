---
title: "Custom Taxonomies"
verified: 2026-12-18
source: https://phenix-projects.test/blog/blocks-docs/custom-taxonomies/
source_modified: 2025-01-10
---

# Custom Taxonomies

**Data Manager → Taxonomies** creates ways to group content: categories for a post type, countries, business sectors, service types …

![Taxonomies](/images/2025/01/taxonomies.avif)

| Field | What it sets |
|---|---|
| **Label** / **Singular Label** | the plural and singular names |
| **Name (key)** | the taxonomy key: lowercase letters, numbers, `-` and `_`, 32 at most |
| **Singular Name** | the singular key |
| **Post Types** | the content types it applies to |
| **Hierarchical** | parent/child terms like categories; off for tags |
| **Enabled** | register it or keep it switched off |

Also tick the new taxonomy under **Taxonomies** in the post type, so the editor shows it for that type.

![Add a taxonomy](/images/2025/01/taxonomies-add-png.avif)

Click **Add Taxonomy** to create one.

## The list

Each item is a row: its icon, label and key, what it is linked to, an **Enabled** switch and three actions (PB-542):

- **Quick Edit** opens a small form in the row for the common options (Label, Singular Label, Hierarchical). **Enter** saves, **Escape** closes it.
- **Advanced** opens the full form.
- **Delete** (×) asks first. Its terms stay in the database.

**Search** filters the list by label or key. Every save reloads the page, because WordPress registers taxonomies on the next request. The key can't be changed in the full form after the item is saved; saving it under a new key would add a second item.

Taxonomies can be exported and imported as JSON. For developers: `pds_tax_create()`.
