---
title: "Data Manager in the Site Editor"
verified: 2026-12-18
---

# Data Manager in the Site Editor

Administrators can open the Data Manager without leaving the Site Editor (PB-547). The database icon in the Site Editor's top bar, or **Options (⋮) → Data Manager**, opens a sidebar with the sections:

- **Post Types**
- **Taxonomies**
- **Custom Fields**
- **Theme Parts**
- **Menu Locations**

Each button opens the Data Manager in a full-screen window on that tab. It is the same page as **Design System → Data Manager**, with the same forms and the same save, so nothing differs between the two. **Escape** (when no form is open) or **×** closes the window.

After a save, a notice offers **Reload**: new post types, taxonomies and fields show in the editor after it reloads.

- The sidebar loads only in the Site Editor, not in the post editor.
- It needs the `manage_options` capability (administrators); other users don't see it.
- Values of custom fields for one post are edited on the post screen, or through the REST API (see [Custom Meta Fields](./custom-meta-boxes.md#rest-api)).

For developers: `pds_data_manager_editor_assets()` loads `assets/js/editor/data-manager.js` (built from `src/editor/data-manager/index.js`). The window shows `admin.php?page=pds-data-collection&pds-embed=1`, where `pds_data_manager_embed()` hides the admin menu, bar and footer. Because the Site Editor runs isolated, it can't script that page directly, so the page posts its saves and Escape to the editor with `postMessage`.
