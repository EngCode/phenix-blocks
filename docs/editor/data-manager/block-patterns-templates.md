---
title: "Block Patterns Templates"
verified: 2026-12-01
source: https://phenix-projects.test/blog/blocks-docs/block-patterns-templates/
source_modified: 2025-01-10
---

# Block Patterns

**Data Manager → Block Patterns** registers block patterns from blocks you copy out of the editor, so they show in the inserter's Patterns tab on every site that imports them.

![Patterns](/images/2025/01/patterns-png.avif)

| Field | What it sets |
|---|---|
| **Name** | the pattern key, registered as `phenix/{name}` |
| **Label** | the title shown in the inserter |
| **Categories** | Phenix, Headers, Footers, Sections, Cards, Elements, General Pages or Single Pages |
| **Width** | the width the inserter previews the pattern at (`viewportWidth`), so wide layouts don't look squeezed |
| **Content** | the block markup: select the blocks in the editor, copy, and paste here |

![Add a pattern](/images/2025/01/patterns-add-png.avif)

A pattern can also be a post type's starting content (see [Custom Post Types](./custom-post-types)). Patterns can be exported and imported as JSON. For developers: `pds_add_pattern()`.
