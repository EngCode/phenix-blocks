---
title: "Custom Taxonomies"
verified: 2026-12-01
source: https://phenix-projects.test/blog/blocks-docs/custom-taxonomies/
source_modified: 2025-01-10
---

# Custom Taxonomies

**Data Manager → Taxonomies** creates ways to group content: categories for a post type, countries, business sectors, service types …

![Taxonomies](/images/2025/01/taxonomies.avif)

| Field | What it sets |
|---|---|
| **Name** | the taxonomy key (lower case, no spaces) |
| **Label** / **singular Label** | the plural and singular names |
| **Singular** | the singular key |
| **Post Types** | the content types it applies to |
| **Is Hierarchical ?** | parent/child terms like categories; off for tags |
| **Enable once added ?** | register it right away |

Also tick the new taxonomy under **Taxonomies** in the post type, so the editor shows it for that type.

![Add a taxonomy](/images/2025/01/taxonomies-add-png.avif)

Taxonomies can be exported and imported as JSON. For developers: `pds_tax_create()`.
