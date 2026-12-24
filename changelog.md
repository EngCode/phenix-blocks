# Changelog

All notable changes to Phenix Blocks will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.9.3] — 2026-12-24

Search that shows products again, and an Arabic translation. Existing content and settings need no change.

### Added
- **Arabic translation**: the ready sections, demo content, block descriptions, help texts, messages and plain buttons show in Arabic on Arabic sites. Block names, option labels and design and development terms stay in English. Translations now load in the editor too, and `npm run i18n` builds the language files from `languages/pds-blocks-ar.po`.

### Changed
- **WordPress.org package**: `npm run dist:wporg` builds it as `phenix-blocks`, named "Phenix Blocks: Design System", and it stays off while the GitHub version is active on the same site. The GitHub version keeps its folder, name and updates.
- **Plugin description and README**: the real minimum, WordPress 6.8, and all 44 blocks. Development of version 2 continues in [phenix-blocks-v2](https://github.com/EngCode/phenix-blocks-v2).

### Fixed
- **Posts Query search without a post type**: the block's Search Results, with no Post-Type in the block or the address, show what WordPress's own search finds (products, pages and posts), as up to 1.3.0. The versions after it looked through blog posts only, so a store's search found no product. Set the block's Post-Type to limit it.
- **Posts Query cards that stop with an error**: a theme card that fails on one post (a product card that gets a page, for example) is left out and the error is logged, instead of stopping the whole page.

## [1.9.2] — 2026-12-23

New blocks for tabs, accordions, countdowns, progress, languages and maps, hover and active colors for buttons, and a cleaner block editor. Existing content and settings need no change.

### Added
- **Tabs blocks** (PB-583): **Tabs** is a set of blocks: Tabs > Tabs Navigation > Tab Button, and Tabs > Tabs Panels > Tab Panel. The wrappers and panels have the Group options, the Tab Button the Button options. The Tabs block has Layout (stacked or side), Shown First, Hash URL, Add Tab and Show All Panels; deleting, adding, copying or moving a button or a panel keeps its pair in step; **Copy Style to All** copies a button's or a panel's styling to the others.
- **Button hover and active colors** (PB-583): every **Button** gets **Hover & Active**: text, background and border colors on hover and on the current item, saved as CSS variables the Phenix button CSS reads.
- **Accordion blocks** (PB-584): Accordion > Accordion Item > Accordion Trigger and Accordion Content. The Accordion, the items and the contents have the Group options, the trigger the Text options with its icon. The Accordion has Layout (stacked, or a grid), Open on Hover and Add Item; an item has Open on Load; **Copy Style to All** copies an item's, a trigger's or a content's styling to the others. The FAQ pattern uses the new blocks.
- **Countdown Timer blocks** (PB-181): Countdown Timer > Timer Unit > Timer Number and Timer Label. The timer and the units have the Group options, the numbers and the labels the Text options; any block (a separator, an icon) can sit between the units. The timer has the type (countdown or stopwatch), date, time, message and Add Unit; **Copy Style to All** copies a unit's, a number's or a label's styling to the others.
- **A Progress block** (PB-180): **Progress** draws a bar, circle or radial meter (value, theme or custom color, track color, thickness, label, fill on scroll). The `progress()` script reads the new `data-track` for the color of the empty part.
- **Languages blocks** (PB-182): **Languages** is a language switcher: Languages > Language Button and Language List > Language Link. It links to the same page in the other languages, from Polylang, WPML, TranslatePress or your own list, as a dropdown or a list of links, with the name, the code or the flag. Developers can change the languages with the `pds_languages` filter.
- **Google Maps blocks** (PB-183): **Google Maps** holds a Map View and Map Locations. The map takes an address, coordinates or a Google Maps link, with zoom, ratio and satellite view, and needs no API key; clicking a location shows it on the map. **Choose on Map** opens a popup in the editor to search for a place or click it on an OpenStreetMap map (the `pds_map_picker` filter changes the service), and **Add Branch** adds a location, the first time putting the map beside a list of branches. A location is a Group with any blocks inside, and its address can come from a custom field.

### Changed
- **New sites start clean**: a new install no longer gets the "Blog Posts" post type, which replaced the WordPress Posts, opened every new post with a long Arabic sample article, added a blog archive at `/post/` and put posts under `/post/` whatever the Permalinks setting said. The 15 old demo patterns (images from a local site, old download links) and the file list of an old theme are gone too; the plugin's own patterns stay. Existing sites keep all of these, saved or not.
- **The block editor keeps WordPress's own look** (PB-609): the plugin no longer changes the editor around its blocks. Removed: the fixed block toolbar and the 4rem space around the Site Editor canvas, the icon fill rule, the rule that hid WordPress warning notices, the restyled WordPress fields, labels and panels, and the canvas rules for core images, covers, paragraphs, placeholders and heading margins. Adding a Phenix block no longer clears the placeholders of core blocks. The styles of the Phenix controls apply to the Phenix controls only (checked in the build), and `phenix.css` no longer reaches the editor's interface through a theme style that depends on it. The post title, the block inserter and core blocks are centered at the theme's content width in the editor, as WordPress does, also in themes that turn off the core layout styles; Phenix blocks keep their full width there. The canvas keeps the theme's colors, fonts and heading sizes and the outlines of Phenix blocks. Front-end CSS and saved markup unchanged.

### Fixed
- **Settings after updating from 1.9.0 or older**: when several visitors arrived at once on the first load after the update, some saved settings (menu locations, block patterns, excerpt length and the optimizer switches) could go back to their defaults. The saved values are now always kept.
- **Color panel of half-width fields** (PB-610): in Hover & Active, Dynamic Menu and Border, the panel opens as wide as the row, over the fields below without moving them, and closes from the toggle (its text and icon too), a click outside or Escape. Long color names stay on one line.
- **Dropdown**: a click outside closes the open dropdown (a dropdown alone on the page stayed open), and its button gets `aria-expanded`.

## [1.9.1] — 2026-12-23

### Changed
- **WordPress.org review fixes** (review of 1.9.0). Existing sites and themes need no change:
  - **Names**: 13 options, 21 functions, the `update_cart` AJAX action and the `fontawesome` style handle now start with `pds_`. Saved values are copied to the new option names once per site and the old rows stay. Themes that use the old option names, `pagination()`, `get_post_views()`, `get_product_price_data()` or `update_cart` keep working (`inc/pds-legacy.php`, GitHub package).
  - **Styles and scripts** of the page loader, the custom spacing, the Data Manager window and the loading screen settings are enqueued instead of printed.
  - **Placeholder images** come from the plugin, not from placehold.co. Blocks saved with the old address stay valid.
  - **WordPress.org package**: no Custom Code block, no bundled translations, no sample patterns, and Google Fonts off until chosen. The GitHub package keeps all of them.

### Fixed
- **Settings are cleaned before they are saved**, from the settings pages and the options endpoint; font names are cleaned again when printed in CSS.
- **Import**: each post needs an existing post type the user may publish, content is filtered for users without `unfiltered_html`, custom fields need the right to edit them, and serialized objects are not rebuilt (repeater fields neither).
- **Abilities**: `create-content` and `update-content` check the right to edit each custom field.
- **Old Data Manager patterns** are copied to editor patterns with WordPress's own filtering on.
- **Logo block**: a custom mobile logo was lost when the page was opened again.
- **`pds_get_post_views()`** only reads the counter; it no longer writes `post_views_count`. The old `get_post_views()` still does.
- **Old names keep working in the GitHub version**: the old block and helper functions (`px_query_render()`, `colsRender()` and the others) have aliases, a theme that saves an old option name saves the new one, and site admins can import posts whose post type is not registered yet, as in 1.9.0.
- **Popup** covers the whole screen on sites with WordPress layout styles: it is printed without `alignfull`, which moved it sideways by the page padding, and a constrained layout no longer caps its width.
- **Breadcrumb** labels are escaped when printed. AJAX calls use the site's real admin address, so sites with WordPress in another folder work.

## [1.9.0] — 2026-12-20

### Added
- **Abilities for AI agents** (PB-557): 18 abilities for the WordPress Abilities API (WordPress 6.9+; on 6.8 they are not registered), listed to agents as MCP tools by the MCP Adapter plugin: list the Phenix blocks and their attributes, list patterns and read their markup, read the design tokens (colours, fonts, breakpoints, spacing scale, direction), check block markup against the attribute schema, list the Data Manager items, create, list, update and trash content (with templates, featured images and custom field values), add Data Manager post types, taxonomies and field groups, read and set the site settings (home page, posts page, permalinks, title, tagline, logo, site icon), build menus and assign them to locations, list and edit the theme's templates and parts, and upload images from a URL or base64 data. Each one checks the same capability as the admin screen. The `pds_abilities_public` filter keeps them out of REST and MCP. See [Abilities for AI agents](https://engcode.github.io/phenix-blocks/developer/abilities).
- **AI agents guides** (PB-559): a new AI agents section on the docs site, with a guide for WordPress Studio's Studio Code and one for Claude Code with WordPress Playground, and a Playground blueprint (`/blueprint.json`) that installs Phenix Blocks, for Playground and `studio create --blueprint`.
- **llms.txt** on the docs site: `llms.txt` lists every docs page with a one-line description, and `llms-full.txt` holds every page's Markdown, for AI agents. Both are written when the docs are built.
- **30 skill examples** (PB-558): the phenix-blocks skill has 16 more checked sections (cards and stats grids, an icon feature list, a gallery slider, project details with a sidebar, an article layout, 404 pages and four calls to action; seven in Arabic), from the structures used most across 30 of the maintainer's sites, with the text, links and media replaced. Each passes `check.mjs` and was rendered on the front end in LTR or RTL.
- **Demo Content** (Data Manager → Import/Export): installs a Services post type, six services and three posts with cover illustrations, and the Home, About, Services, Contact and Blog pages from the Phenix patterns, and sets the front page; **Remove Demo Content** takes it away again.
- **Phenix patterns**: 14 sections (hero, features, about, numbers, services, process, pricing, testimonials, team, FAQ, call to action, latest posts, contact, page head) and 4 pages (Home, About, Services, Contact) built from Phenix blocks, in **Patterns → Sections / General Pages** and the new-page pattern window. Text is translatable and links point to the site; the images ship in `assets/img/patterns/`. Built from block trees by `npm run patterns`.
- **Phenix agent skill** (PB-558): `skills/phenix-blocks/` teaches coding agents to build with Phenix Blocks: the serialize-and-check workflow, the layout model, the attribute grammar, the class reference (generated from the stylesheets), RTL, dynamic data, common mistakes and 14 checked sections drawn from the 23 local sites. `node skills/phenix-blocks/scripts/check.mjs` serializes block trees and reports invalid blocks, unused attributes, classes with no CSS and Font Awesome icons the free fonts lack. Not part of the plugin zips.
- **Post content keeps the theme's padding**: Phenix CSS no longer sets `.entry-content { padding: 0 !important }`, a reset that removed block themes' root padding from the post content. Themes that need no padding there set it themselves (owner, 2026-12-18).
- **Themes can keep the core block layouts** (Phenix Starter): a theme that declares `add_theme_support('pds-core-layout')` keeps WordPress's layout and elements styles (Group, Row, Stack, Grid, columns) when **Remove Core Layout Styles** is on. The switch is now applied after the theme loads.
- **Full-width core sections stay full width with Phenix Blocks active**: the front-end script removed every `alignfull` class on the page, so block themes' full-width groups and covers shrank to the content width. Now only the Container block drops the class, from its own wrapper, on the server (`pds_blocks_front_alignfull()`); it keeps it in the editor.

### Changed
- **Docs site design**: a new landing page (what Phenix is, the numbers, the features with their pages, the AI agents tools, install steps) and a fluid layout: doc pages use the width of the window instead of a fixed 688px column, with the brand colours, a logo, and quieter tables, code blocks and callouts. The theme is in `docs/.vitepress/theme/`.
- **README and readme.txt**: rewritten for the launch (what Phenix is, building with an AI agent, patterns and demo content, requirements); the Data Manager description matches the screens, and the starter theme link is removed.

### Fixed
- **Defaults come from a local file**: the plugin reads its defaults from `assets/json/pds-defaults.json`. `default-options.json` stays in every release unchanged for Phenix 1.3–1.5.6, which read it from jsDelivr `@latest` (see 1.8.7), and `npm run docs:check` fails if it changes.
- **Container is full width in the editor** (owner, 2026-12-19): a Container without the `alignfull` class (saved without the alignment, or in a locked template) was capped at the theme's content width by the editor's constrained layout. The editor canvas now lets it span the canvas as on the front end; a Container with a size keeps that size.
- **Default icons showed empty boxes** (owner, 2026-12-18): the far (regular) defaults are not in the free Font Awesome regular set, so they are fas now: Icon Element (`fas fa-icons`; Icon Elements saved with `far fa-icons` still validate through a deprecation), Button icon, Dynamic Menu arrow, items and toggle icons, Breadcrumb home icon, Post Parts date and author icons, the lightbox close button and the bundled default content.

## [1.8.7] — 2026-12-19

### Fixed
- **Old Phenix sites (1.3–1.5.6) crashed with a fatal error**: they read `default-options.json` from jsDelivr `@latest` and write `pds_core->pds_core_woo`, and the `pds_core` key was removed in 1.7.0. The file has `"pds_core": {}` again; the plugin ignores it. Old sites recover on their own once jsDelivr serves this release.

## [1.8.6] — 2026-12-18

### Fixed
- **Plugin Check report from the WordPress.org upload**: `inc/import-export.php` exits when loaded directly (the one error); request values are unslashed before they are sanitized (Posts Query search and filters, shop sorting and filters, admin page checks, the REST route check, the custom field nonces); the `error_log()` calls are gone; checks that need no nonce (public GET filters, admin page slugs, fields saved after the caller's nonce check) say why. `readme.txt` uses the plugin header name, Phenix Design System - Blocks. `npm run check:wporg` runs the official Plugin Check on the WordPress.org package.
- **Product quick view shows published products only**: the public `pds_get_product` request rendered any post ID through the theme's quick-view part, drafts and private posts included. It now accepts published products only.
- **Post Exporter, All Post Types** (PB-564): exported nothing, because "all" went to the query as a post type name; it now exports every public post type. An unknown post type returns an error.
- **Posts Import keeps custom fields** (PB-565): import read `meta` while the exporter writes `post_meta`, so fields were lost on a round trip. It reads both now, unserialises the values and skips edit locks and the source site's featured image ID.

## [1.8.5] — 2026-12-18

The WordPress.org package, from 2.0.0-alpha.2 (v2 commits a99bbf3f, 67c7decf). Requires WordPress 6.8 or later and PHP 8.0 or later.

### Changed
- **WordPress.org package** (PB-554): `LICENSE` is the GPL-2.0-or-later text (it was the Phenix Themes premium licence) and the plugin header says GPLv2 or later. `readme.txt` follows the WordPress.org format with an External services section (Google Fonts) and the bundled libraries' licences. `npm run dist:wporg` builds the package without the GitHub updater and without the country flag images from jsDelivr (`PDS_BLOCKS_FLAGS_URL`, defined only in the GitHub package; owner, 2026-12-18); the updater loads only when its file is present, and the Updates section of the Optimization page shows only then.
- **Escaping for Plugin Check** (PB-554): the WooCommerce variation select escapes the attribute names, labels, values and image URLs (they were printed as they were); Page Head escapes the page title; the switches of the settings pages and the menu lists escape at output; the options REST route checks its nonce before the capability; the font placeholders use the plugin's text domain.

### Removed
- **Font Awesome 5** (owner, 2026-12-18): its font files and icon lists are gone (about 0.6 MB). A site with Font Awesome 5 selected gets Font Awesome 6 Free, whose stylesheet keeps the 5.x icon names as aliases.
- **MixItUp** (`assets/lib/mixitup.min.js`): nothing loaded it since the Phenix Grid Filter, and it needs a commercial licence.

## [1.8.1] — 2026-12-18

Fixes and improvements from 2.0.0-alpha.2 (v2 commits f8cfa752, 28fc630b, 9c1f5ffc, b7610735).

### Added
- **Escape and swipe close Phenix menus and popups** (PB-112, PB-534, PB-185): Escape closes the open popup (when it has a close control) and gives the focus back to its trigger; for menus it closes the focused submenu, then an open mobile menu (focus back on the toggle button), then any open submenu. A sideways swipe closes an open Offcanvas menu panel on touch screens. Menu toggle buttons get `aria-expanded`.
- **Posts Query Filter Bar and the Phenix Grid Filter** (PB-124): **Filter Bar → Filter by** a taxonomy prints buttons of the terms of the posts on the page above the posts; a click shows only that term's posts, without reloading. It runs on `Phenix('.px-filter').gridFilter()`, Phenix's own filter (no MixItUp, which needs a commercial licence), which also works from markup alone. Not used in slider mode.

### Changed
- **Optimization has its own page, Loading Screen its own tab**: **Design System → Optimization** holds the optimization switches, updates, excerpt length and image sizes (two tabs); **Design System** keeps Design Fonts and a new **Loading Screen** tab. Each page saves only its own options, so a save on one never clears the other's. After a save the page opens the tab you were on.

### Fixed
- **`/wp/v2/posts` and `/wp/v2/pages` REST routes**: a Data Manager item that replaces the core `post` or `page` type (the bundled Blog Posts item does) moved the route to `/wp/v2/post`, which broke apps and plugins that read posts over the REST API. Core types and taxonomies (`category`, `post_tag`) keep their core REST base unless one is set.
- **Image size checkboxes are visible**: the Image Sizes list showed only the size names, with no box to tick.

## [1.8.0] — 2026-12-18

The Data Manager release: lists with quick options and full forms for post types and taxonomies, a custom fields builder with repeaters, Theme Part options, fields in the REST API and the Data Manager in the Site Editor; plus the Block Migration screen. Requires WordPress 6.8 or later and PHP 8.0 or later.

### Added
- **Data Manager in the Site Editor** (PB-547): administrators get a Data Manager sidebar in the Site Editor (not the post editor); each section opens the Data Manager page in a full-screen window, with a Reload notice after a save.
- **Custom fields in the REST API** (PB-546): every Data Manager field is registered as post or term meta with a schema (repeaters as arrays of objects), cleaned like the meta box save, writable only by users who can edit the post or term. Keys starting with `_` stay private.
- **Theme Part options in the Data Manager** (PB-545): the plugin reads the theme's `template-parts/**/*.json` files (any depth, child theme included); themes' own copies of `pds_templates_meta_register()` are skipped. The new **Theme Parts** tab lists every part: the theme's options read-only, and options you add (text, number, select, switch, with a label and default), also for parts without a JSON file. They complete the theme's and never replace them. The Theme Part sidebar shows labels, selects and switches.
- **Custom fields builder** (PB-545): Add Field Group and Advanced open a full-screen builder. Group settings (title, key, enabled, screens, post types, taxonomies, box position) sit on the side; fields are rows you drag or move with arrows, duplicate and delete. Each field has label, key, type, width (full, half, one third), help text, placeholder, default value and required; choice fields get an options editor (value and label rows, or published posts of chosen post types); repeaters get sub-fields of every type (media file, select, … and nested repeaters, three levels deep). New types: URL and Color. The meta box shows the help text, placeholder, default, required mark and width, and radio buttons and checkboxes are visible again on post and term screens (PB-234).
- **All post type and taxonomy options in the Data Manager** (PB-543, PB-544): the options that were fixed in code are now in the full form, with the missing ones: visibility (public, front-end pages, search, admin screens and menu, menus, admin bar, REST API), URLs (slug, archive slug, permalink base, feeds, paging), supports, template lock, menu position, permissions like posts or pages, REST base, export and delete with author; for taxonomies also the default term, quick edit, admin column, tag cloud, URL slug and parent terms in URLs. Items saved before keep what they had. Labels (Add New, Edit, All, Search …) are made from the label and singular label. The menu icon has a searchable Dashicons panel. The rewrite rules are flushed once after a change.
- **Data Manager lists** (PB-542): Post Types, Taxonomies and Custom Fields (was Metaboxes) come first. Each list has search, an empty state and rows with the label and key, linked items, an **Enabled** switch, **Quick Edit** (the common options in the row), **Advanced** (the full form) and **Delete** (now asks first). The forms have visible labels and sections, and the key is locked once saved. Labels and keys are escaped in the lists, which printed them as HTML before.
- **Posts Query sorts by a custom field** (PB-189): a **Meta Key** field when Order By is Meta Value or Meta Value Num (Random and Menu Order were already in the list; the editor preview shows these orders on the front end only).
- **Block Migration screen** (PB-111): **Design System → Block Migration** lists every post, page, pattern, template and template part with Posts Query or Taxonomies blocks saved before 1.7.0, or Breadcrumbs saved without their wrapper, and converts them with **Convert All** (the editor's own conversion, one block at a time, the rest of the content unchanged, a revision kept). Templates from the theme's files are converted only when asked.
- **Dynamic Menu dropdown styling and Toggle Button** (PB-190): a **Dropdowns** panel (text and background colors, normal and hover; min width, item height and padding, radius, border, shadow) set as `--dropdown-*` CSS variables; **Collapse Below** (Tablet or Desktop); and a **Toggle Button** (text, classes, icon) printed by the block, shown only where the menu is collapsed. The old Trigger Button chip, which saved nothing, is gone.

### Changed
- **Breadcrumb saves its wrapper** (PB-111): the `<nav>` with its styling classes is saved by the editor; PHP only adds the items. Breadcrumbs saved before open and save as before (deprecation), and render as before until then.

### Deprecated
- **`pds_blocks_options_render()`** (PB-111): deprecated, removed in 2.0.0. It stays only as the fallback for Posts Query, Taxonomies and Breadcrumbs saved before 2.0.0-alpha.2; convert them in Design System → Block Migration. Other callers get a `_deprecated_function` notice.

### Fixed
- **Mobile menu toggle**: opening the offcanvas or mobile menu ran its fade or slide backwards (the menu faded out, then appeared at once), so it looked like it flashed. The Phenix menu now fades or slides in on open and out on close.

## [1.7.0] — 2026-12-17

The v2 work (2.0.0-alpha.1 and 2.0.0-alpha.2, Phases 3 and 4) for 1.x sites. Requires WordPress 6.8 or later and PHP 8.0 or later; Dynamic Values in the editor need WordPress 6.9. Saved content keeps working: older blocks convert when opened in the editor, and nothing converts by itself.

Phase 3: separate the editor and admin from the Phenix front-end design system.

### Added
- **Posts Query is saved by the editor, with a Grid Row and a Card** (PB-504, Phase 4): new Posts Query blocks hold a Grid Row (the grid or slider) and a Card inside it, repeated for each post on the server, with Phenix blocks bound to the post's fields (image, title, excerpt, Read More). The query's sidebar now has the query settings only; the layout and styling are on the Grid Row and the Card. A theme Card Template still works: the Card renders it per post. Blocks saved before render exactly as before on the front end until they are opened and saved in the editor, which converts them: the grid, slider and sizes move to a Grid Row, the Card Template stays. Checked on the 445 Posts Query blocks saved on the 22 local sites: all convert and save valid; 417 wrappers are the same at runtime, 17 sliders without Grid Mode get `row gpx-0` and 2 grids an `on` class, with no visible change. See [Posts Query](https://engcode.github.io/phenix-blocks/blocks/query).
- **"Dynamic Values" panel title**: the WordPress bindings panel ("Attributes", Arabic "السمات") is titled **Dynamic Values** in the editor; the Phenix panel with the meta key, taxonomy and network is now **Dynamic Value Options**.
- **Dynamic Menu: Custom Items** (PB-532, PB-533): a new **Custom Items** menu type built from the new **Menu Item** block (label in place; link, icon, new tab and dropdown in the sidebar), saved in the page. **Edit the Items Here** on a Classic, Taxonomies or Posts List menu saves its items (menu with dropdowns, terms with child terms, or posts) as Custom Items, and **Refresh from Menu / Terms / Posts** reads the source again (PB-531). See [Dynamic Menu](https://engcode.github.io/phenix-blocks/blocks/navigation#custom-items-pb-532-pb-533).
- **Page Head as blocks** (PB-525): a **Page Title** field in Dynamic Values (the archive title on archives, the post or page title on single views; PB-527), a new **Breadcrumb** block with its own separator, home icon and styling options, the items still from PHP (PB-528), and **Convert to Blocks** on Page Head, which turns it into a Group with a Text bound to the Page Title and a Breadcrumb that print the same (PB-529). Page Head and the Breadcrumb share `pds_breadcrumb_items()`; the current item now has `aria-current="page"` and a product's category link works. See [Breadcrumb](https://engcode.github.io/phenix-blocks/blocks/breadcrumb).
- **Custom Code Print In** (PB-524): HTML, CSS and JS code can print in the page head or footer instead of where the block is (**Print In**: Here, Page Head, Body Open, Page Footer), for snippets like Google Tag Manager. Existing blocks stay "Here".
- **Custom Code keeps HTML and works with the core blocks** (PB-524): the HTML, CSS, JS and Shortcode types all stay. HTML and Shortcode blocks show a note and a **Switch to Custom HTML** / **Switch to Shortcode** button, and core Custom HTML and Shortcode blocks can be changed to Custom Code from their Transform menu; the code is copied as it is. See [Custom Code](https://engcode.github.io/phenix-blocks/blocks/custom-code).
- **Visibility option on Group, Container and Grid Column** (PB-523, replaces Logic Content): **Visible to** (Everyone, Logged-in users, Visitors) in the block's own panel hides the block and its content on the front end for the others. It is stored in the block comment only, so the saved HTML does not change; the editor shows a small label on such blocks. Logic Content is no longer in the inserter; saved blocks keep rendering, and **Convert to Group** (sidebar or Transform menu) moves the content into a Group with the same rule. See [Group → Visibility](https://engcode.github.io/phenix-blocks/blocks/group#visibility).
- **Post parts as Phenix blocks** (PB-520, Phase 4): the theme parts `post/info`, `post/tags` and `post/thumbnail` are also available as Phenix blocks bound to Phenix Data: **Post Info** (date, author and share buttons), **Post Tags** (the post's tags as buttons) and **Post Thumbnail** (the featured image). Insert them from the inserter, or replace a Theme Part block that shows one of these parts from its sidebar (**Edit as Blocks**) or its Transform menu. Nothing is replaced by itself and the theme files are not changed. For this, Phenix Data has a **Share Link** post field (Facebook, X, LinkedIn, WhatsApp, Telegram or email, picked under Dynamic Values), and Taxonomies has a **Current Post** option that lists only the terms of the current post. See [Theme Part](https://engcode.github.io/phenix-blocks/blocks/theme-part#post-parts-as-phenix-blocks).
- **Users Query holds a Grid Row** (PB-125 follow-up): as Posts Query and Taxonomies, the block now saves a Grid Row with the Card inside it instead of its own grid wrapper, and its sidebar has the query settings only. Blocks saved with the wrapper, or before 2.0.0-alpha.2, are converted when opened in the editor with the same grid or slider settings. There were no saved uses on the 22 local sites.
- **Taxonomies is saved by the editor, with a Grid Row and a Card** (PB-505, Phase 4): as Posts Query, new Taxonomies blocks hold a Grid Row and a Card repeated for each term (name, description and a View All link to the term, bound to Phenix Data); a theme Card Template still works. Blocks saved before render as before until they are opened and saved, which converts them. Checked on the 41 Taxonomies blocks saved on the 22 local sites: all convert and save valid, with the same wrappers at runtime. In the editor, cards bound to term fields now show the term's values. See [Taxonomies](https://engcode.github.io/phenix-blocks/blocks/taxonomies).
- **Card block** (PB-503, Phase 4): `phenix/card`, the card of a query block. In Users Query it replaces User Template: new blocks start with a Card holding a Grid Column > Group with a round avatar (Media Element), the name (Text heading) and the biography (Text), bound to Phenix Data; the server repeats it per user, and a Card Template still takes its place when set. Outside a query block it shows its blocks once for the current post (the post card: featured image, title, excerpt, Read More). User Template stays for saved content, is no longer in the inserter, and can be changed to a Card from the block toolbar. Posts Query and Taxonomies use it since PB-504 and PB-505. See [Card](https://engcode.github.io/phenix-blocks/blocks/card).
- **Dynamic values on Phenix blocks** (PB-500, Phase 4): a block bindings source, `phenix/data` (**Phenix Data**), binds Text content, Button label and link, Media Element image and alt, and Icon Element icon to a field of the item in context: a post (title, excerpt, date, link, featured image and its alt, author, author link, terms, post meta), a user in a Users Query card (the User Data fields) or a term (name, description, count, link, term meta); outside a loop, the current post. Pick the field in the block's **Attributes** panel; the editor shows the value. Saved markup does not change: the binding is stored in the block's `metadata` and the value is written into the block's HTML on the front end (`pds_data_binding_render()`); blocks without bindings render as before. Only what a visitor can see is read (no private or password-protected posts, no protected meta keys). An empty text field shows the saved text, or the field's name when nothing is saved; an empty image or address keeps the saved value. Icon Element takes an image address too (an image icon from a meta field, or the featured image when the field is empty), shown as an image on font icons. A **Dynamic Values** panel picks the meta key (Data Manager fields, registered meta, or any key) and the taxonomy of the Terms field (PB-502). Meta values that are numbers are read as attachment IDs for addresses. See [Dynamic Values](https://engcode.github.io/phenix-blocks/editor/block-options/dynamic-values).
- **Users Query is saved by the editor, with a User Template block** (PB-125, the first block of Phase 4, PB-210): the block now saves its wrapper in `save()` with the JavaScript `OptionsRenderer` (grid and slider classes as in Grid Row), and the new **User Template** block inside it repeats its inner blocks once per user on the server (`pds_user_template_render()`), with the user's ID in the `phenix/userId` block context. A new block bindings source, `phenix/user-data` (**User Data**), gives core Paragraph, Heading, Image and Button blocks the user's display name, first and last name, biography, avatar URL, posts page URL, website and posts count (no private fields; text escaped, the biography filtered like post content). New blocks start with a card of an avatar, a name and a biography; the editor shows the first user's card to edit and the other users as previews. A theme **Card Template** still works: when one is picked, User Template renders that part per user. The block no longer uses the PHP options renderer: its classes come only from the JavaScript renderer. Blocks saved before this saved no markup: on the front end they print their card template per user with no grid wrapper, and they are updated (a User Template added, the card template kept) when opened and saved in the editor. There were no saved uses on the 22 local sites.
- **Custom Code to core blocks** (PB-210 step 1): the HTML and Shortcode types can be changed to the core Custom HTML and Shortcode blocks from the block's Transform menu. Opt-in, per block; CSS and JavaScript have no core block.
- **Custom fonts in the admin** (PB-200): Design Fonts → **Custom Fonts** adds a font by name and the URL of its CSS file (`pds_custom_fonts` option, http/https URLs only). It is listed as "&lt;Name&gt; (Custom)" in the font selects and its CSS loads when chosen, with the name entered as the font family. A font name keeps only letters (Arabic too), digits, spaces, hyphens and underscores; other characters are removed when saved.
- **Pagination options on the Query block** (PB-193): with Pagination on, a **Pagination** panel sets the list classes, button classes, page and current-page classes, and the previous/next icons: the parameters of `pagination()`, stored in the block's `query` attribute as `pagination_*` and removed before the `WP_Query` runs. `pagination()` now fills missing keys of a partial options array with its defaults (before, a partial array printed PHP warnings) and escapes the icon classes.
- **Fonts from the theme** (PB-207, PB-200): every CSS file in the active theme's `fonts/` folder (child theme first, then parent) is listed in Design Fonts as "&lt;Name&gt; (Theme)" and loaded when chosen (`pds_theme_fonts()`). The file name gives the value and the font-family name, as for bundled fonts.
- **Custom HTML attributes** (PB-196): the static blocks (Button, Container, Grid Row, Grid Column, Group, Icon Element, Media Element, Popup, Text, Text List Item) have an **HTML attributes** list in the sidebar's Advanced section. Each name and value is written on the block element in `save()` through the options map (`htmlAttributes` rule and `htmlAttribute` handler); event handlers, `class`, `style`, `id` and script URLs are refused by `PhenixBlocks.htmlAttributeAllowed()`. Blocks without the list save the same markup as before (the 672 golden cases are unchanged; 4 new ones cover the attribute). Dynamic blocks are left out while the PHP renderer is frozen (PB-111).
- **theme.json presets** (PB-110): the plugin adds the Phenix colours to the theme's palette for every slug the theme does not define (`primary`, `primary-hvr`, `secondary`, `text`, `background`, the status colours, the `*-offwhite` tints and the component levels: the 32 presets Phenix CSS reads), with the defaults from `_theme.scss`. Before, with a theme that is not a Phenix theme, those presets did not exist and Phenix colours were empty. It also adds the Primary, Secondary and Style fonts (`var(--primary-font)` …) as font families for core blocks and the Site Editor. A theme's own presets win; no block supports change, so saved markup is the same. See `inc/pds-theme-json.php`.
- **Site checks in WordPress** (PB-265): `npm run test:site` runs against the Playground site (SQLite, `WP_DEBUG` on): the `/options` endpoint returns the bundled defaults to an administrator and refuses visitors; every fixture is published and opened as a visitor with no PHP error, warning or deprecation and no unrendered Phenix block; the spacing collector prints CSS for off-scale values and the responsive values of the same side. CI runs it in the **WordPress checks (Playground)** job.
- **Editor smoke tests** (PB-113): `npm run test:editor` inserts every Phenix block in the editor, changes an option, saves, reopens the post and checks each block is valid, with no crash or script error. Runs in CI.
- **Block tools for agents and scripts** (PB-268): `npm run blocks:serialize` turns a JSON block tree into saved markup through the blocks' own `save()`, and `npm run blocks:validate` checks saved markup against the attribute schema and the editor's validation, with `--json` output. See the wiki page Testing.
- **Block attribute schema** (PB-267): `assets/json/block-schemas.json` types the 90 object attributes that `block.json` leaves as plain objects (`style`, `typography`, `responsive`, `flexbox`, `slider`, `setting`: spacing, positions, gaps, border widths and columns as numbers; backgrounds, colours, animations, support and display by shape). It is built from the options map by `npm run docs:ref`, and `npm run docs:check` fails when it is stale or rejects the saved-block fixtures. It accepts all 52,244 Phenix blocks saved on the local network. Kept outside `block.json` for now.
- **Options map** (PB-266): `OptionsRenderer` now reads its rules from `src/blocks/options-map.json` (printed into the editor as `window.pdsOptionsMap`): which attribute or sub-key becomes a class, a container class, a `data-*` attribute or a style, with special cases kept as named handlers. The output is unchanged: the 672 golden cases (save and editor) and the saved-block check pass as before. The PHP renderer does not read the map (frozen, PB-111). See `wiki/Renderer.md`.
- **Renderer golden tests** (PB-264): `npm run test:renderer` runs the JavaScript `OptionsRenderer` in Node on 672 cases (the attribute sets of the saved-block fixtures and hand-written inputs for every rule, in save and editor mode) and fails when its output (classes, container classes, `data-*` attributes, inline styles) changes. Five renderer bugs are recorded as known issues with their correct output: a comma left in lists of three or more classes, a media ratio class added twice, `pdt--1` for a -1 padding, `bound-*` values printed as classes, and an error for an icon with no type. CI runs it on every push.
- **Saved-block check** (PB-263): `npm run test:blocks` opens the block editor of a WordPress Playground site (`npm run test:server`) and runs WordPress's own block validation on the home page, header, footer and page head of three real sites (consulting, agency, and a WooCommerce store, with names and contact details replaced) and one docs page, with repeated blocks removed by the new `--dedupe` option: 472 Phenix blocks of 17 types. CI runs it on every push and fails when a change makes any of them invalid. The 35 blocks that older versions had saved differently (media `alt` added without a deprecation, older class order, old `pos-*-custom` markup) were rebuilt with the new `--recover` option, so the fixtures match the current output. See `wiki/Testing.md`.
- **Docs: settings, block options, migration** (PB-129, PB-131, PB-132): new pages for every Optimization switch (what it does, its default, when to turn it off, and what always runs), the block option sets (Style Options with style properties, radius, display, marquee, border, effects and animations; Padding and Margin; Position; Layout), Files Upload, Hover Effects and Shadows, and Icon Fonts. Every original title-only post now has a page. The migration page covers updating from 1.3–1.5.x: requirements, the manual zip install, what changes on the first load, changed and removed settings, behaviour changes, developer changes and going back to 1.x. Two bugs found on the way are tracked as PB-230 (position values outside the scale have no CSS) and PB-231 (Clean Comments CSS switch has no effect).
- **Every docs page checked against the code** (PB-127): the last 15 imported pages (getting started, editor and Data Manager, developer tools) were rewritten from the code and the v2 screens; `docs:check` now fails if a page is still marked `status: unverified`. Three bugs found on the way (PB-212, PB-213, PB-214) are fixed below.
- **Design-system docs checked against the code** (PB-127): all 54 pages under `docs/design-system/` (grid, utilities, components, JS components, forms, content, Sass, JavaScript API, getting started, helpers) were rewritten from `src/sass` and `src/scripts`; none is marked unverified any more. Class tables for 14 pages (breakpoints, containers, grid, gutters, spacing, sizing, colours, display, borders, backgrounds, other utilities, typography, and the `:root` CSS variables) are generated from the built CSS by `npm run docs:ref` and checked in CI by `docs:check`. Behaviour that differs from the old docs is marked "Known issue" on the page (code unchanged). Features that no longer exist (data tables, video/audio player, data generator, Swiper, popovers) are listed under "Removed in v2" on the migration page.
- **Block reference** (PB-128): every block page has verified usage notes (purpose, toolbar and sidebar options, front-end output) under the generated part; the imported v1 posts on those pages were checked against the code and replaced. New generated page **Editor controls** (`docs/developer/controls.md`): each `px-controls` control, its props and the blocks that use it. `npm run docs:check` (run in CI) fails when a block, option, hook or control has no page, a generated part is out of date, or a block page has no usage notes.
- **Docs site** (PB-127): `docs/` with VitePress, published to GitHub Pages by `.github/workflows/docs.yml` (pushes to `v2.0.0-alpha` and `main` only). It holds the 87 original docs posts as starting text (marked unverified, with their source URL and date), a list of the 22 posts that only had a title, and reference pages generated from the code by `npm run docs:ref`: one page per block from its `block.json`, the options list with bundled defaults, and the plugin's hooks. The plugin ZIP leaves `docs/` out.
- **Updates from GitHub Releases** (PB-134): the plugin header has `Update URI: https://github.com/EngCode/phenix-blocks`, so WordPress never matches it on wordpress.org and asks `inc/pds-updater.php` (`PDS_Updater`) instead. It reads the public releases API without a token (cached 12 hours, retried after an hour on errors or rate limits), offers the newest release of the installed major version that carries the `pds-blocks-<version>.zip` asset, shows the release notes in the "View details" popup, and keeps the installed folder name when unzipping. Design System → Optimization → Updates has "Include pre-releases (alpha, beta)" (`pds_update_prerelease`; on by default while a pre-release is installed) and a "Check for updates now" link, also on the Plugins screen.
- `pds-admin.css` (+ RTL): plugin UI stylesheet independent of Phenix, built from `src/sass/admin/` with WordPress admin tokens, scoped under `.pds-ui`; loads next to `admin.css` in the editor and on Phenix admin pages. Inspector panels and admin page roots carry the `.pds-ui` class. The block option icons (`.pxi-*`) moved into it.

### Changed
- **Sidebars for the other blocks** (PB-500): Popup, Navigation, Logo, Page Head, Theme Part, Custom Code, Logical Block and Text List Item use the Phase 4 layout (section bar, short fields side by side, check chips, sentence-case labels). Popup, Page Head and Text List Item get the screens bar and shared styling panels; the toolbars keep only the Sizes, Typography and Colors shortcuts (none on Logo, Theme Part, Custom Code, Logical Block). Saved markup unchanged.
- **Container sidebar** (PB-500): the Phase 4 layout (HTML Tag and Container Size side by side, Container Wrapper and Flexbox Layout chips, HTML ID last, then the per-screen Layout and styling panels); the toolbar keeps only the Sizes, Typography and Colors shortcuts. Saved markup unchanged.
- **Sidebar alignment** (PB-500): chips no longer use the Phenix `.option-control` rules, so the box and text are centred in LTR and RTL; `admin.css` no longer forces sizes, colours and offsets on WordPress inputs, selects, toggles, button groups and labels with `!important`; sidebar fields share one 40px height; the gap and column fields sit on the panel grid with shorter labels (Slides per view, Slides per view (sm)).
- **Sidebar follow-up** (PB-500): Flexbox Alignment uses the WordPress icon toggle groups (horizontal and vertical, as in the core Row block) and saves the same classes; the slider and flow options are check chips too, with a smaller chip font; sidebar labels are no longer uppercase; the toolbar has shortcuts to Sizes, Typography and Colors & Background again; the optional panels sit under an "Optional panels" header with a visible **Panels** button; Grid Column and Group no longer show Self Align twice; a new Users Query card starts as a Grid Column holding a Group (saved cards keep their blocks). Saved markup unchanged.
- **Compact block sidebars and smaller toolbars** (PB-404, PB-386): on Grid Row, Grid Column, Group, Text, Media Element, Icon Element, Button and Users Query the on/off options are small check chips, two per row, instead of one switch per line; short fields sit two per row; the HTML ID is the last field of the block's own panel (no General panel); Media's Ratio Size and Button's size open the Sizes panel; Button's trigger fields are in a closed Trigger panel and Users Query's options are in one panel. The toolbars keep only the link control (Group, Text, Media Element, Icon Element, Button); Grid Row, Grid Column and Users Query have none. Every removed toolbar option is in the sidebar. Saved markup unchanged.
- **Grid Row sidebar redesign** (PB-378, PB-379 to PB-382): the sidebar now shows Grid Row's own options first (Grid Row switches, General, Slider), then one set of screen tabs (Mobile, Tablet, Desktop, XL) that every per-screen panel follows (Layout with the columns or slides per view, Sizes, Typography, Padding, Margin, Position, Border), then Colors & Background, Effects and Animations, then a **More panels** menu that turns the optional panels on and off. Everything the toolbar drop-downs set is now also in the sidebar. The slider's class fields and **Sync with** moved to an **Advanced…** dialog. Editor only: `block.json`, `save()` and saved markup are unchanged; **More panels** writes the same `style.support` values as the old "Style Properties" select. Grid Column and Group follow the same layout (PB-398, PB-399): their own options (HTML tag, Flexbox Layout, Group's Link and URL) on top, and a per-screen **Layout** panel with the column size (Grid Column), Self Align and the flexbox options. Text (PB-400) has its type, heading tag, Link and Icon on top, with Link and Icon panels when they are on. Media Element (PB-401) has its type, source, video switches, Link, Lightbox and Icon on top, with Link, Lightbox and Icon panels when they are on, and a per-screen **Ratio Size** panel. Icon Element (PB-402) has its icon type, icon or upload, box size and Link on top. Button (PB-384) has its type, label, outline and hover style on top, an **Action** panel (Link, Lightbox, Menu ID, Modal ID), the Link, Lightbox and Icon panels, General, and a per-screen **Button Size** panel. Users Query (PB-385) has Query, Card, Display and Slider panels on top, and per-screen Layout and Sizes panels. New controls: `SectionBar`, `ScreensBar`, `MorePanels`, `AdvancedModal`, and the `StylingPanels` set shared by every redesigned block; `FlexboxSet` and `StylesSet` take `exclude`, `SliderSet` takes `options="basic"`.
- **Plugin UI icons are SVGs from `@wordpress/icons`** (GPL): the editor controls, block toolbars and admin pages use `pxi-<name>` classes (for example `pxi-check`, `pxi-columns`) instead of Font Awesome classes. The icons are masks in `pds-admin.css`, so they take the text colour; `npm run ui-icons` generates them from `scripts/build-ui-icons.mjs`. Admin pages no longer load an icon font, and the editor shell loads only the site's icon font, for the icon picker. The Font Awesome Pro SVGs in `admin.css` and `assets/img/blocks/` (alignment buttons, a select background) are removed. Front-end icons and the icon picker still use the site's icon font.
- **Assets reload after an update** : the plugin's own CSS and JS get the file's modified time in their `?ver=` (`pds_asset_file_version()`). Before, they kept `?ver=2.0.0-alpha.2` across pulls, so browsers kept the old `phenix.js` and editor helpers.
- **Animations load only the sets a page uses** (PB-123): the front end called `animations()` with every set, so `all.css` (32 KB) and `utilities.css` loaded on every page, even with no animated element. `animateCSS` has a new `'auto'` value, used by the plugin: it reads the entrance and exit names of the animated elements and loads only their sets (for example `fading.css` and `zooming.css`) plus `utilities.css`; a page with no animated element loads none, and a name in no set loads `all.css` as before.
- **Patterns no longer load on every request** (PB-199): the Data Manager's `block_patterns` option holds the markup of every pattern (606 KB of a site's 818 KB autoloaded options on the largest local site) and was autoloaded and registered on every request. It is now not autoloaded, and `pds_register_patterns()` registers the patterns only on admin screens, REST requests (the editor and Site Editor) and front-end requests that render a `phenix/` pattern block. A post type's starting pattern and pattern blocks in pages and templates work as before. `npm run test:site` checks the REST list and a page with a pattern block.
- Editor sidebar styles (`admin.css`) use WordPress admin tokens instead of Phenix variables: the admin colour scheme for primary/toggle/button-group colours, the system UI font for labels and inputs, WP greys for borders and muted text. The sidebar no longer re-themes `--wp-admin-theme-color` with the site's Phenix primary colour. The tokens are defined on `body.wp-admin` and `.pds-ui`, so they never reach the editor canvas. Canvas rules (block outlines, colour swatches) keep the site's Phenix colours.
- The editor style partials moved from `src/sass/editor/` to `src/sass/admin/` (same compiled output).
- **Phenix CSS no longer loads on WordPress admin screens or in the block editor shell**, only on the front end and inside the editor canvas iframe. `pds_is_editor_shell()` tells the editor page apart from the canvas: WordPress collects the canvas assets with `should_load_block_editor_scripts_and_styles` turned off. In the shell only the site's icon font loads (the icon picker previews it); text fonts stay in the canvas.
- Term and post screens with Data Manager custom fields load `phenix.js` (uploader, selects, repeater), `pds-phenix-ui.css` and `pds-admin.css`, never `phenix.css`; the fields are wrapped in `.pds-ui.pds-fields` and keep a native WordPress look from the new `src/sass/admin/_fields.scss`. Before, every taxonomy screen loaded the full Phenix CSS.
- **One Phenix source for the front end and the admin:** the new `pds-phenix-ui.css` (+ RTL) is built from the same Phenix partials as `phenix.css` / `phenix-utils.css` (grid, buttons, dropdown, tabs, form controls, uploader, all utilities and the reset helper classes), nested under `.pds-ui` in `src/sass/pds-phenix-ui.scss`. No reset, no base element rules, no WordPress/slider integration. Phenix variables are written at `:where(:root)` (zero specificity), so a theme's own values win. It styles the editor sidebar's inspector controls, the plugin's admin pages and custom-field screens. `npm run check:admin-css` (part of `build:sass`) fails if an admin sheet has a selector outside the plugin scope. Front-end CSS is byte-identical: `_theme.scss` / `utilities/_colors.scss` write to `$px-root` (default `:root`) and the reset helper classes moved to `assets/_reset-classes.scss`.
- **The plugin's admin pages no longer load Phenix CSS** (PB-109). They get `pds-phenix-ui.css`, `pds-admin.css` and `phenix.js` (advanced selects with search and multiple values, uploaders, notifications, the repeater). The page shell uses WordPress markup (`.wrap`, page title, `nav-tab-wrapper` tabs, `submit_button()`); Phenix colours follow the admin colour scheme there (`_admin-screens.scss`). Pages other code builds with `pds_add_admin_page()` under a `pds-*` slug get the same.
- `admin/scripts.js`: page tabs (URL hash), modals, native validation, remove buttons for repeater rows added by script, and `window.PdsAdmin` (`notify`, `selectValues`, `refreshSelect`, `modal`, `validate`) used by `admin/data-collection.js`; it runs next to `phenix.js` and falls back to plain JS without it. It no longer loads in the block editor. `admin.css` (editor styles) now loads only in the editor.
- The plugin's admin pages always load their styles and scripts. Before, "Admin UI Style" (`pds_admin_style`) off left them unstyled and the Data Manager without its script.
- Editor canvas rules (block outlines, empty-area hints, preview fixes) moved from `admin.css` into the new `pds-editor-canvas.css` (+ RTL), loaded only for the canvas iframe; before they reached the canvas only through WordPress's compatibility copy of editor-shell stylesheets. `admin.css` keeps the editor-shell fixes, and its control rules use the `--pds-*` tokens. The RTL heading font rule now applies to headings inside the canvas only, not to every heading of the editor (PB-104).

### Removed
- **Query block wrapper attributes** (PB-210 step 1): the Query block no longer prints `data-query`, `data-page` and `data-template` on its grid or slider wrapper, and no longer creates a `posts-query` nonce. Nothing read them (checked in the plugin and the local themes).
- **Bundled text fonts other than Somar** (PB-207): Bio Sans, Tarek, Tactic Sans, Dubai, GE SS Two, Palsam Arabic (and Cursive), Ping AR, Bahij TheSansArabic, Ara Hamah AlHorra, Howdy Party and Space Colony are commercial or "all rights reserved" fonts the plugin may not redistribute (about 2.7 MB). Somar Sans, Somar Rounded and the icon fonts stay. A site that chose a removed font shows the system font until it adds the font to the theme (below) or picks another. New sites default to Somar Sans (was Bio Sans).
- **Data Manager → Block Patterns** (PB-315): make patterns in the editor instead (Patterns, not synced for starting layouts). The first time an administrator opens the dashboard, each stored pattern is copied into an editor pattern with the same title, name and categories. Old `phenix/{name}` pattern blocks in pages and templates keep rendering (now from the editor pattern, hidden from the inserter), and a post type that started with an old pattern starts with its copy. The post type **Pattern Template** list shows editor patterns and the patterns themes and plugins register. The `block_patterns` option stays, unchanged, until the copies are checked; an import of older data that includes it is copied the same way. `pds_add_pattern()` is unchanged.
- Unused code (PB-176): the editor controls `GridSet`, `sets/slider-swiper.js` and `templates-meta.js` (no block used them), and the `type` option of `sticky()` and `player` option of `multimedia()`, which were never read.
- Dead styles (PB-176): `src/sass/_customize.scss` and `utilities/_hovers.scss` (imported by nothing), the unused `--table-background`, `--table-head-bg` and `--table-radius` variables, and the **Highlight** hover effect, whose CSS had been commented out (saved blocks keep the class, which never had an effect).
- The Documentation admin page (`admin/pds-dashboard.php`).
- The "Phenix Blocks" settings tab and the per-block on/off options: all 19 Phenix blocks are always registered; hide blocks in the editor (Preferences → Blocks). Also the unused core-blocks panel and `core-blocks-remover.js` (all commented out), and with it the `extendify_load_library` filter it added. Their option keys are no longer registered, returned by the options REST endpoint or added as defaults; values already stored stay in the database, unused.
- `pds-editor-phenix.css` and `scripts/build-scoped-phenix.mjs` (replaced by `pds-phenix-ui.css`).
- The "Admin UI Style" option (`pds_admin_style`): it had no effect once the plugin pages always loaded their own UI. A stored value stays in the database, unused.
- `src/sass/admin/_admin-pages.scss` (unused).

### Fixed
- **Dynamic Values on WordPress 6.8**: WordPress 6.8 binds only its own blocks, so the `phenix/data` values of Text, Button, Media Element and Icon Element are now read by the plugin there (`pds_data_binding_render()`), and the four blocks declare the `postId`, `postType`, `phenix/userId` and `phenix/termId` context. Front-end output is the same on 6.8, 6.9 and 7.0; the editor shows bound values from 6.9.
- **Slider mode in the editor**: a Grid Row or query in slider mode shows its slides per view in the editor (one line, 100% / N per slide for each screen, the rest reached by scrolling), as the running slider does; older saves that keep the count in the slider options too. Editor only.
- **Query cards in the editor** (PB-522): in Posts Query, Taxonomies and Users Query, the Card and its per-item wrappers sat between the Grid Row and the card's Column in the editor, so the column widths (`row-cols-*`) and gutters (`gp*`) did not apply and the cards stacked full width. The wrappers now take no box and the editor canvas styles repeat the grid rules for the Column under a Card (`pds-editor-canvas.css`). Editor only: the front-end markup is unchanged.
- **Bound alt text as classes in the editor** (PB-520): a Media Element with its alt text bound to Phenix Data showed the alt text as class names in the editor. The renderer now skips `alt` (a binding-only name); saved markup is unchanged.
- **Slider arrows and dots set to "true"** (PB-504): the slider reads `data-controls` and `data-pagination` as the classes of the arrows and dots unless the value is "1". The editor writes the switches as "true" and "false", so a Grid Row slider with arrows got the class `true` in place of the default arrow position, and pagination "false" turned the dots on. "1" and "true" now keep the default classes and "0" and "false" turn them off; saved markup is unchanged.
- **Slider navigation set to "true"** (PB-505): the slider read `data-is-navigation` as a number, so the editor's "true" (a Grid Row thumbnails slider synced to another) did nothing. "1" and "true" now both turn it on; saved markup is unchanged.
- **Button label type** (PB-500): the `label` attribute was declared as type `html`, which is not a block attribute type; WordPress printed a notice when it read the block's attributes (for example for block bindings). It is now `string`; saved content is the same.
- **Self Align no longer overwrites the flexbox alignment** (PB-403): Self Align (Grid Column, Group, and the flexbox options of Grid Row, Container, Popup and the query blocks) saved into `flexbox.align`, because `PhenixBlocks.set_flexbox()` maps every name with `align-` to the alignment key. So it replaced the alignment, and the select showed "None" after a reload; on the base screen the flexbox options also saved `align-selfundefined-center`, a class that doesn't exist. It now saves to its own key (`align-self`, `align-self-md` …) with the right class. Values saved the old way render as before and show in the select (`PhenixBlocks.alignSelfValue()`); picking a new value removes the old one. Saved markup of existing content is unchanged.
- **Query sliders: dots lost their classes** (PB-210 step 1): the slider reads `data-page` as the classes of its dots, and the Query block printed the page number there, so the dots of a Query slider got the class `1` instead of their default classes. Removing the attribute (above) fixes it.
- **Users Query roles**: the role list saved role names ("Shop Manager") where `get_users()` needs slugs, and several roles meant "has all of them". Roles are now saved as slugs, old names still match, and a user with any of the roles is listed. The query only passes the block's own options to `get_users()` (`pds_users_query_args()`); before, any key in the `query` attribute was passed on.
- **Security: grid classes escaped**: the Query, Taxonomies and Users Query blocks printed their grid classes without `esc_attr()`.
- **Content saved by older versions opens without "unexpected or invalid content"** (PB-269): the static blocks (Button, Container, Column, Row, Group, Icon, Media, Popup, Text, List Item) have deprecations for every tagged release from 1.0.0 to 1.3.0: each block's `save()` as released, with that release's renderer (8 distinct renderers, kept unchanged in `src/blocks/pds-legacy-renderers.js`; the saves in `src/blocks/legacy-saves.js`; both built from the git tags by `scripts/legacy/build-legacy-saves.mjs`). This covers sizes and border widths saved in px (1.0.0–1.0.2), custom spacing saved as `*-custom` classes with `--*` variables, `0` values left out, Media images without `alt`, and older icon markup. Today's `save()` with the 1.3.0 renderer covers the untagged releases up to 1.5.5. Blocks whose settings an import damaged before 1.5.11 (`u002du002dwp` instead of `--wp`, PB-211) are repaired when they open. The blocks are upgraded the next time the page is saved. On the local network this took the invalid blocks from 1,750 of 52,267 to 813 with the first part only (1.3.0); see the PR for the full run. Test content: `tests/fixtures/blocks-legacy/` (pages as older versions saved them, and two pages with import damage).
- Block editor (PB-113): `phenix.js` threw "Cannot read properties of null (reading 'getAttribute')" while the editor loaded, which stopped the rest of its start-up in that document. The third-party library loader and the schema fix now skip a document that has no body yet.
- **Security: Google Fonts API key removed** (PB-201): the plugin no longer carries a hard-coded Google Fonts API key. The font lists in Design System → Fonts use a bundled list of the Google Fonts families (`assets/json/google-fonts.json`, refreshed with `npm run fonts:google` from the public fonts.google.com metadata), so the screen makes no request to Google. A site that sets its own key in `pds_gfonts_api_key` still gets the live list, cached for 7 days.
- Block borders and offsets (PB-258): a block's own border widths (`--border-top`, `--border-top-md` …), position offsets (`--pos-top` …) and overlay colour (`--overlay-bg`) no longer pass to child blocks; before, a child with its own 1px border showed the parent's medium-screen width. They are registered with `@property` (`inherits: false`); component and theme variables (`--radius`, `--height`, colours) still inherit. A block with a Border width on some sides has no border on the others (it showed the browser's 3px default with `border-solid`).
- Custom spacing (PB-256): a custom value no longer overrides the responsive values of the same side. Example: padding-top 12 (`pdt-12`) with 20 on medium (`pdt-md-20`) kept 12 on every screen, because the custom CSS loads after the utilities. Now, when a side has a custom value, all its breakpoint classes are printed with it in order, on the front end and in the editor.
- Optimizer (PB-197): menu ID stripping has a switch, **Remove Menu IDs** (`pds_remove_menu_ids`), on by default so nothing changes.
- Admin performance (PB-198): the plugin's ~40 settings are registered only on `options.php`, where its forms save, instead of on every admin request.
- Optimizer (PB-197): Remove jQuery is skipped while WooCommerce is active (WooCommerce needs jQuery; the Optimization screen says so); the Contact Form 7 cleaner hooks in only when CF7 is active; archive titles drop their prefix through `get_the_archive_title_prefix` instead of replacing the whole title, so other title filters keep working.
- Slider dragging (PB-176): `data-drag="false"` (or `0`, or `drag: false`) turns dragging off; it was always on. Sliders without the attribute are unchanged.
- Data Manager labels (PB-176): the **singular Label** of a post type or taxonomy is used as its `singular_name` (before, the singular key was used and the field did nothing); Polylang registration reads the key the form saves (it read `label_singular` and warned for Data Manager items), and registers each taxonomy's own labels instead of the last post type's. `pds_data_label_singular()` reads both key spellings.
- Optimization switches (PB-231): the Clean Comments CSS switch did nothing and is removed (the Recent Comments widget CSS is still removed); new switches, on by default so nothing changes, for groups that always ran: Remove Admin Bar Top Spacing (`pds_remove_adminbar_spacing`), Image Title, Alt and Caption from File Name (`pds_image_metadata`) and Post Title as Missing Image Alt (`pds_missing_image_alt`). The unused options `comments_css`, `adminbar_css`, `adminbar_disable`, `wpc7_rm_styles`, `wpc7_rm_scripts`, `pds_seo_image_alt` and `pds_seo_link_titles` are no longer registered.
- Custom positions and gaps (PB-230): position values off the 0–50 scale (`pos-top-17`, `pos-start-md--10`) get CSS from the spacing collector like padding and margin; the editor canvas now shows custom padding, margin and position values as you type (before, only the front end had their CSS); the Gap-X / Gap-Y controls step by 10 up to 70 (`gpx-60`, `gpx-70` added; before they offered 5, which has no class).
- Core helpers (PB-175): `slideUp()` / `slideDown()` animate the top and bottom padding (the camelCase names did nothing) and put inline padding back; `mediaQuery()` uses the CSS breakpoints (500, 768, 1200, 1400); `audioTrigger()` uses the selectors it is given (`.audio-trigger` works) with one click listener instead of a 300 ms loop; `import()` warns once when a file fails instead of setting `src` again.
- Multimedia (PB-171): `data-size="75%"` works on an element without a ratio class (it gets `ratio` and `--ratio-size: 75%`; before it got an invalid `ratio-75%` class and no height); a named size next to an existing ratio class no longer sets a wrong `--ratio-size`; an element with no source shows the plugin's `placeholder-16x9.svg` (the old fallback was an invalid `background-image` value pointing to placehold.co).
- Dropdown (PB-170): a custom `toggle` selector works next to other dropdowns (opening one no longer throws or closes it at once); repositioning on scroll runs only while the dropdown is open, instead of a 300 ms timer per dropdown on every page; a wrapper without a toggle or target is skipped instead of stopping the others.
- Advanced select (PB-174): the `typing` and `focus` events fire, and every event's `detail` holds `select`, `original`, `list`, `search` and `value` (it was an empty object).
- Progress (PB-172): calling `progress()` again moves a circle to the new value (it counts up or down); `data-lazy="0"` turns lazy loading off; the bar markup no longer gets a stray `null` attribute.
- Collapse and accordion (PB-173): `data-related="false"` or `"0"` turns related mode off; UI Icons (`fi-plus`, `fi-angle-down` …) swap like Font Awesome; closing another panel gives its button its own icon back (before, it got the clicked button's icon); a button without an icon no longer gets a `null` class.
- DOM helpers (PB-154): `next(selector, true)` returns every following match (it was always empty, which broke the rating hover); `child(selector)` no longer throws; live `on(…, true)` attaches to elements added later and defaults to 300 ms; `Phenix()` unpacks a `NodeList` / `HTMLCollection` and an empty string selects nothing; `inView()` watches every selected element, not only the first.
- Counter, timer and validation (PB-157): `data-reverse` counts down to 0 and stops. The timer reads `MM-DD-YYYY` when the day is over 12, any date separator, and times like `9:5`. `validation()`: the `defaults` messages are used, `data-pos="before"` puts the message before the field, a `.control-icon` wrapper gets the message outside it, submitting again no longer adds listeners, messages are written as text, and a pattern can be a string.
- Notifications (PB-155): the Y part of `position` works (`top`, `center`, `bottom`); each position has its own area, so the first call no longer fixes the layout for later ones. Checked in LTR and RTL.
- Option checks in popup, tabs and slider (PB-156): `data-hash`, `data-onload`, `data-backdrop`, `data-rewind`, `data-intersection` and `data-center` set to `0` or `false` now turn the option off, and `popup({backdrop: false})` works. The Popup block's **Open from URL hash** (`data-hash_url`) now works. Tabs: `data-navigation` is read, a URL `#id` opens only a panel of the same wrapper and marks its `li` active, `tab-showed` fires once, and a click on an icon inside a tab button opens the tab.
- `utilities()` (PB-158): the groups can be given as a string (`utilities('form, other')`) as well as `{type: …}`. Before, a string ran every group, so admin screens and the editor canvas also ran the `seo` and `other` groups (hidden `<h1>`, link titles, `.remove-item` handlers); now admin screens run `form, other` and the editor canvas runs `form` only.
- Custom Code (PB-149): the **Code Type** select (toolbar and sidebar) offers **Shortcode**, which the renderer already supported.
- Table of content (PB-166): the scroll spy runs after `#table-of-content-list` is filled, so the generated links get `px-active` as their sections scroll into view; `h3` and `h4` items are nested under the `h2` before them; heading text is added as text, not HTML.
- Navigation `menu()` (PB-165): the `arrow` option no longer throws; submenu trigger links get `submenu-toggle`; a hover menu below 1100px opens its submenus on click; calling `menu()` again no longer adds a second click handler, so the mobile toggle and submenus open once; a `.menu-toggle` with an `href` of `#` or a missing target does nothing instead of throwing. `.px-navigation` lists use `display: flex`. `.remove-item` with the default ancestor relation removes every match.
- `.remove-item` (PB-167): an `href` of `#` or `javascript:…` is no longer used as the selector (it threw an error, so a close link did nothing); without `data-target` the parent is removed. `data-relation="closest"` works (the global branch caught every relation before it), clicking an icon inside the button works, and a missing target no longer throws.
- Slider autoplay (PB-151): `data-autoplay` is read as a yes/no value (`false`, `0` or empty turn autoplay off; no attribute keeps it on), and the `slider()` option `autoplay: false` turns it off. Before, any `data-autoplay` value turned autoplay off and the option worked backwards. Visible change: Query, Taxonomies and Users Query sliders with **Autoplay** ticked now autoplay (they printed `data-autoplay="1"`, which stopped them), and unticked ones stop (they printed an empty value, which left autoplay on). Row sliders don't change. The lightbox gallery slider no longer autoplays. The Autoplay checkbox in the slider options shows the saved state (it always showed ticked); editor previews never autoplay; `center` in the `slider()` call is read (it read `autoplay`); two stray `console.log` calls removed.
- Custom fields (PB-234): **Radio button** fields show one radio per option (Yes / No without options), **Checkbox** fields one checkbox per option (saved as an array) or a single checkbox saved as `yes`, and **Multi-Select** allows several values (saved as an array). Before, radio and checkbox showed a text box and multi-select kept one value. An unchecked switch or checkbox, or a radio / multi-select with nothing chosen, now clears the saved value; before, an unchecked switch on a post kept `yes`. New helpers `pds_metabox_field_options()` and `pds_metabox_clears_when_empty()`.
- With UI Icons as the icon font, `--icons-font` is now the CSS font family (`uicons-rounded` / `uicons-straight`) instead of the display name, so the breadcrumb's font icon separator and the form list icons show (PB-153).
- `img.ratio-16x14` had `aspect-ratio: 716 / 14`; it is now `16 / 14` (PB-159).
- Button breakpoint sizes are written smallest first (sm, md, lg, xl), so the widest matching one wins: `small-md large-lg` is now large from 1200px. Before, the smaller breakpoint class won on wide screens (PB-152).
- Rating: a starting `value` lights that many stars; `value="3"` lit four (PB-168).
- Tooltips: the base rule targets `.tooltip`, `.tooltip-top` and `.tooltip-bottom` only. It used `[class*="tooltip"]`, so any class containing the word (from WordPress or another plugin) got `position: relative` and a hidden `::after` (PB-169).
- Editor: the slider preview uses `row-cols-lg-*` / `row-cols-xl-*` for the large and xLarge slide counts; it used `row-cols-md-*` for both. The front end was not affected (PB-148).
- `pds_add_api()` uses `read_prem` for reading (PB-212); before, reading used `write_prem` and `read_prem` was ignored. Without `read_prem`, `write_prem` is still used. The plugin's `/options` endpoint can now be read by users who can edit posts, so the block editor's data selects, icon picker and Query / Taxonomies / Users / Theme Part blocks load their lists for editors and authors (they got 403 before); the Google Fonts API key is only returned to admins.
- Contact Form 7 `tax-{taxonomy}` selects are filled with the taxonomy's terms (PB-213); before, they were detected and left empty. `taxonomy-{taxonomy}` still works. Dynamic names must start with their prefix, a missing post type or taxonomy leaves the field as it is, and `pds-country` no longer fails when the countries list is empty.
- Data Manager → Import: posts were passed to `wp_insert_post()` and meta to `update_post_meta()` without `wp_slash()`, so WordPress removed every backslash. JSON escapes in block attributes turned into text (`u003cli` instead of `<li`), which made the blocks invalid in the editor, and backslashes in titles and meta were lost. Imported posts are now byte-identical to the export. Text blocks already damaged are repaired when opened (PB-204); other blocks need a re-import (PB-211).
- Text block: List Bullets / List Numbers used RichText `multiline`, which WordPress no longer supports, and List Numbers never saved what was typed. Lists are now edited item by item (Enter adds an item, Backspace in an empty item removes it) with the same saved markup. Changing the type resets the tag (a headline switched to Paragraph is a `<p>` again) and carries the text over between text, lists and List Custom. Two deprecations read the content back from the saved markup: of 15,003 Text blocks on the local network, 767 were invalid in the editor and 127 still are (all from older OptionsRenderer class/style output or empty saved markup, not the Text block itself); 641 blocks with a damaged content attribute (`u003c` from the import bug PB-211) are repaired on open. The oldest headlines saved as `<p>` open as paragraphs (PB-204).
- **Security:** Data Manager → Remove All Posts checked only `delete_posts`, so authors could permanently delete every post of any type, including other users' posts and pages. It now needs `manage_options`, validates the post type, asks for confirmation, and moves the posts to the trash unless "Delete permanently" is ticked (PB-177).
- **Security:** the Custom Code block printed JavaScript saved by users without `unfiltered_html` (WordPress filters tags in block attributes, not plain script text). New or changed JavaScript from such users is now emptied on save; code an administrator saved stays when other users edit the post. The HTML type keeps WordPress's own filtering (PB-178).
- **Security:** the Data Manager custom fields printed saved values, labels and options into the post and term edit screens without escaping, so a Contributor could store a field value that runs script when an editor or administrator opens the post. Every value is now escaped, and term fields are sanitised by field type like post fields (they were saved as sent). `pds_metabox_clean_value()` does both (PB-233).
- **Security:** dynamic blocks (Query, Taxonomies, Users Query, Navigation, Page Head) wrote their attributes (HTML ID, extra classes, slider and menu settings, the Navigation tag name) into the page without escaping, so a Contributor could save a block that adds event handlers or a `<script>` tag (stored XSS). Every attribute value is now escaped, the Navigation tag must be `nav`, `div`, `main` or `aside`, and attributes are separated by spaces (the slider attributes ran together before). The template-part names of Query, Taxonomies, Users Query and Theme Part are limited to letters, numbers, `-`, `_` and `/`, so `../` can no longer load other PHP files. Taxonomies no longer prints part of its markup when the taxonomy is missing or empty, and Navigation no longer lists garbage items when its taxonomy doesn't exist. Front-end output of 1,533 dynamic blocks on the local network is unchanged apart from the escaping and spacing (PB-232).
- **Security:** the `/options` REST endpoint saved every parameter as an option, so any option of the site (such as `siteurl` or `default_role`) could be changed through it. It still needed an admin with a valid nonce, but now only the plugin's own options (the API-enabled entries of `get_pds_options_list()`) are saved; other names are skipped and listed in the response (PB-214).
- Logic Content block: choosing **All** after another value saved an empty condition, and the block then hid its content from everyone. An empty or missing condition now shows the content to everyone, so blocks saved with the bug show again; an unknown condition value hides it. The renderer also no longer leaves an output buffer open (PB-147).
- `.px-form` / `.form-ui` wrappers work again: an invalid selector (`:not([type="radio")`) in `utilities()` threw on every page that had one, so their controls never got `.form-control` and the rest of `utilities()` (repeater, rating, remove buttons, counters, icon lists, SEO helpers, libraries) did not run on that page. Hidden inputs are skipped, and a wrapper without `data-size` no longer adds an empty class (PB-150).
- Timer: the `stopwatch` type is back (`data-type="stopwatch"`). It counts up to `data-time` (`hh:mm:ss`, `mm:ss` or `ss`, which also sets the units shown) and then shows the message, or keeps counting when the time is 0. It was dropped in v1.3.0, so stopwatch timers counted down to an invalid date (PB-157).
- Default options are added once per plugin version (activation, install, update; tracked in `pds_defaults_version`) instead of on every request. Before, each request parsed the 174 KB defaults JSON, ran 34 `add_option()` calls and rescanned the theme's template parts (about 2.3 ms); now it reads one autoloaded option. `add_option()` never overwrites stored values. A plugin option that isn't stored reads its bundled default (`default_option_*` filters; the JSON is parsed only then). The template-parts list is rescanned in the admin at most every 5 minutes, on theme switch and on a version change (PB-135).
- `pds_reset` works: set it to an option name (through the options REST endpoint, which checks `manage_options` and the REST nonce) and that option goes back to its bundled default, then `pds_reset` returns to `off`. It looked up `$defaults['on']` before, so it never reset anything. The legacy `pds_cdn` default is gone, so it is no longer re-added on the front end and deleted again in the admin (PB-135).
- Editor sidebar, block toolbars and admin pages get the Phenix element reset again, scoped to the plugin's UI at zero specificity (`:where(.pds-ui)`), so the controls look as they did with `phenix.css` and WordPress's own classes (notices, tabs, components) still win. `pds-phenix-ui.css` had only three base rules, so selects, buttons, lists and inputs inside the plugin's controls rendered differently (PB-140). `assets/_reset.scss` has `$px-reset-page` / `$px-reset-classes` switches so the admin build leaves out `html`, `body`, `:root` and view transitions; front-end CSS unchanged.
- Block toolbar controls (selects, dropdowns, option buttons) of all 17 blocks with a toolbar lost their styles once Phenix CSS left the editor shell: the plugin's `ToolbarGroup` now carries `.pds-ui`, like the inspector panels (PB-139).
- Phenix CSS/JS loaded on every taxonomy screen even with "Admin UI Style" off (operator precedence).
- Design System → Fonts: saving the page reset the icon font to Font Awesome 7 every time, and Optimization reset the loading screen type to Image: both selects ignored the saved value. They now show it (old icon font names map like `phenix_assets()` does).
- Data Manager: editing a second metabox in the same page load kept a stale field row, so saving duplicated a field.
- The media library script loaded on every admin page; it now loads only on Phenix pages and post/term screens.
- Image sizes: the repair of the core sizes zeroed by v1 now runs whenever all four are 0, not only once, so a site that runs a 1.x version again (rollback or branch switch) gets its sizes back.

### From 2.0.0-alpha.1 (2026-11-29)

First v2 alpha: requirements raised, one block registration path, a full build, and fixes for problems found in the v1 code. No block markup changes; existing content keeps validating.

#### Requirements
- WordPress 7.0+ and PHP 8.0+ (`Requires at least` / `Requires PHP` in the plugin header and `readme.txt`; previously 6.0 and 7.4).
- Version is the same everywhere: plugin header, `PDS_BLOCKS_VERSION`, `package.json`, `readme.txt`.

#### Added
- **Image Sizes** settings (Optimization): choose which sizes are generated on upload (default `medium`, `large` and theme/plugin sizes), "Generate all image sizes", and "Keep large originals as uploaded".
- **Enable Loading Screen** switch (`pds_loading_enable`). Kept on for sites that already had a loader, off for new installs.
- **Remove Core Layout Styles** switch (`pds_remove_layout_support`). On by default, so nothing changes until a site turns it off.
- `pds_three_utils_url` filter so a future 3D add-on can provide the media-element 3D viewer.
- `npm run icons`: rebuilds the icon picker lists from the font files (`-- --check` only reports).
- `npm run blocks:build`: builds the blocks and `assets/js/blocks/blocks-manifest.php`.

#### Changed
- Blocks are registered on the server from their built `block.json` by `pds_blocks_register()`, using a generated metadata manifest. This replaces the per-block `wp_enqueue_script()` calls and the duplicate `register_block_type()` calls (with `api_version => 2` and mismatched handles) in dynamic blocks. Each block's on/off option still applies.
- Block editor scripts use their real dependencies from `index.asset.php` and always load after `pds-blocks-logic` / `pds-blocks-data`.
- `npm run build` builds everything once: TypeScript, the WooCommerce extension, SASS, animations and blocks.
- Default options are read from the bundled `assets/json/default-options.json`; nothing is fetched from jsDelivr.
- The WooCommerce integration loads only when "Enable WooCommerce" is on **and** WooCommerce is active.
- The page loader is CSS-first: it hides when the page is ready and always fades out after 2.5s, even without JavaScript. It never shows in admin, the editor, REST/AJAX, feeds or embeds, and respects reduced motion. Theme loaders get the same fallback.
- Smooth scrolling uses the browser's own `scroll-behavior` (only when motion is allowed). `Phenix().smothScroll()` stays as a small wrapper that keeps `data-offset`, `data-into` and `data-delay`.
- The spacing collector builds its CSS while blocks render, so archives, templates and template parts get custom spacing too.

#### Removed
- "Phenix CDN" option (`pds_cdn`): all assets load from the plugin.
- Login screen restyle (its hook was already off).
- Post duplicator (it broke blocks when copying). Existing `_original_post_id` meta is left alone.
- Bundled three.js (~18 MB). Without an add-on the 3D viewer does nothing and makes no requests.
- `_new_block` scaffold, unused TypeScript modules (`datatable.ts`, `connect.ts`, `effects-scroll.ts`) and the empty GSAP folder.
- `image_dimensions_optimizer()` and the unused `pds_seo_image_dimensions` option (core adds dimensions now; see Fixed).

#### Fixed
- Image sizes: the optimizer no longer writes 16 options on every request or removes theme sizes, and `srcset` works again for new uploads (a one-time migration restores the zeroed core sizes).
- Media element images get `width`, `height`, `loading`, `decoding` and `srcset` from core, also on content saved before this version.
- Spacing collector: wrong CSS properties for top/bottom, wrong margin class prefix, wrong breakpoints, and negative margins being skipped.
- Icon picker: changing the Font Awesome weight kept showing the Solid list; UI Icons open in the style the front end uses.
- Icon picker lists only offer icons that exist in each weight (lists generated from the fonts).
- Excerpt length setting had no effect.
- Front-end icon font only loaded on screens 2500px or wider.
- WooCommerce JS and body class loaded even with the option off.
- Countries list setup could never read its bundled data.
- Duplicate `pds-loader` body class and duplicate Font Awesome enqueue in the editor.
- `get_current_screen()` null check in `pds_admin_style()`.
- Block category title used the wrong text domain.
- TypeScript build failed (TS5095) because of an invalid `moduleResolution`.
- Loader default image pointed at a development URL.

#### Security
- SVG uploads are limited to administrators (`manage_options` or `unfiltered_upload`) and every file is sanitised on upload (scripts, event handlers, `foreignObject`, `javascript:`/`data:` links, DOCTYPE/ENTITY removed or rejected). SVGs uploaded earlier are not re-checked.

## [1.6.0] — 2026-12-03

### Added
- Optimization → "Remove Core Layout Styles" (`pds_remove_layout_support`): turn it off to keep WordPress core layout support on rendered blocks. It stays on until a site turns it off, so nothing changes by default

### Changed
- The loading screen is opt-in: new "Enable Loading Screen" switch (`pds_loading_enable`). Sites that already had a loading setting keep it on; new installs start with it off. It never prints in admin, AJAX/REST requests, feeds, embeds, the Customizer preview or the editor. The overlay is CSS-first and fades out by itself after 2.5s even if no script runs, so it can't get stuck (it used to stay on after downloads, `mailto:` links and back navigation). The default loading image no longer points at a development URL
- Media Element images from the media library get `width`, `height`, `srcset` and `sizes` from WordPress (and `loading="lazy"` below the fold), by tagging them with the `wp-image-{id}` class. The old filter that gave every attachment image its full-size dimensions is removed.
- Image sizes: only the sizes checked under Optimization → **Image Sizes** are generated on upload (medium, large and the theme's sizes by default), with **Generate all image sizes** and **Keep large originals as uploaded** switches. Before, every request reset the core sizes to 0, so uploads got no medium/large copies and no `srcset`. The zeroed core sizes are restored (150, 300, 768, 1024) on the first request, and originals are still kept as uploaded on sites that had that behaviour.
- The icon font stylesheet loads on every screen (`media="all"`). Before, it was limited to screens 2500px wide, so icons that relied on it were missing on normal screens.
- Excerpts use the **Post Excerpt Length** setting (default 175 words). Before, the setting was ignored and excerpts had WordPress's 55 words.

### Fixed
- Block editor: `phenix.js` threw "Cannot read properties of null (reading 'getAttribute')" while the editor loaded, which stopped the rest of its start-up in that document. The library loader and the schema fix now skip a document with no body yet (PB-113, from c4ec1cf6).
- **Security: Google Fonts API key removed** (PB-201): the plugin no longer carries a hard-coded Google Fonts API key. The font lists use a bundled list of the Google Fonts families (`assets/json/google-fonts.json`, `npm run fonts:google`), so the settings screen makes no request to Google. A site with its own key in `pds_gfonts_api_key` still gets the live list.
- Custom spacing (PB-256): a custom value no longer overrides the responsive values of the same side (`pdt-12` with `pdt-md-20` kept 12 on every screen). When a side has a custom value, all its breakpoint classes are printed with it in order, on the front end and in the editor.
- Optimizer (PB-197): menu ID stripping has a switch, **Remove Menu IDs** (`pds_remove_menu_ids`), on by default so nothing changes.
- Admin performance (PB-198): the plugin's settings are registered only on `options.php`, where its forms save, instead of on every admin request.
- Optimizer (PB-197): Remove jQuery is skipped while WooCommerce is active (WooCommerce needs jQuery; the Optimization screen says so); the Contact Form 7 cleaner hooks in only when CF7 is active; archive titles drop their prefix through `get_the_archive_title_prefix` instead of replacing the whole title, so other title filters keep working.
- Slider dragging (PB-176): `data-drag="false"` (or `0`, or `drag: false`) turns dragging off; it was always on. Sliders without the attribute are unchanged.
- Data Manager labels (PB-176): the **singular Label** of a post type or taxonomy is used as its `singular_name` (before, the singular key was used and the field did nothing); Polylang registration reads the key the form saves (it read `label_singular` and warned for Data Manager items), and registers each taxonomy's own labels instead of the last post type's.

## [1.5.15] — 2026-12-02

### Fixed
- Optimization switches (PB-231): the Clean Comments CSS switch did nothing and is removed (the Recent Comments widget CSS is still removed); new switches, on by default so nothing changes, for groups that always ran: Remove Admin Bar Top Spacing (`pds_remove_adminbar_spacing`), Image Title, Alt and Caption from File Name (`pds_image_metadata`) and Post Title as Missing Image Alt (`pds_missing_image_alt`). The unused options `comments_css`, `adminbar_css`, `adminbar_disable`, `wpc7_rm_styles`, `wpc7_rm_scripts`, `pds_seo_image_alt` and `pds_seo_link_titles` are no longer registered.
- Custom spacing (PB-230): the spacing collector builds the CSS while blocks render (archives, templates and template parts too) instead of on save, so values work without re-saving a post; margin values off the scale get CSS (the old collector wrote `mg*` rules that no block used); negative margins and position values off the 0–50 scale (`pos-top-17`, `pos-top--10`) are covered; breakpoints match the CSS (500, 768, 1200, 1400); the editor canvas shows custom padding, margin and position values as you type; the Gap-X / Gap-Y controls step by 10 up to 70 (`gpx-60`, `gpx-70` added; before they offered 5, which has no class).
- Core helpers (PB-175): `slideUp()` / `slideDown()` animate the top and bottom padding (the camelCase names did nothing) and put inline padding back; `mediaQuery()` uses the CSS breakpoints (500, 768, 1200, 1400); `audioTrigger()` uses the selectors it is given (`.audio-trigger` works) with one click listener instead of a 300 ms loop; `import()` warns once when a file fails instead of setting `src` again.
- Multimedia (PB-171): `data-size="75%"` works on an element without a ratio class (it gets `ratio` and `--ratio-size: 75%`; before it got an invalid `ratio-75%` class and no height); a named size next to an existing ratio class no longer sets a wrong `--ratio-size`; an element with no source shows the plugin's `placeholder-16x9.svg` (the old fallback was an invalid `background-image` value pointing to placehold.co).
- Dropdown (PB-170): a custom `toggle` selector works next to other dropdowns (opening one no longer throws or closes it at once); repositioning on scroll runs only while the dropdown is open, instead of a 300 ms timer per dropdown on every page; a wrapper without a toggle or target is skipped instead of stopping the others.
- Advanced select (PB-174): the `typing` and `focus` events fire, and every event's `detail` holds `select`, `original`, `list`, `search` and `value` (it was an empty object).
- Progress (PB-172): calling `progress()` again moves a circle to the new value (it counts up or down); `data-lazy="0"` turns lazy loading off; the bar markup no longer gets a stray `null` attribute.
- Collapse and accordion (PB-173): `data-related="false"` or `"0"` turns related mode off; UI Icons (`fi-plus`, `fi-angle-down` …) swap like Font Awesome; closing another panel gives its button its own icon back (before, it got the clicked button's icon); a button without an icon no longer gets a `null` class.
- DOM helpers (PB-154): `next(selector, true)` returns every following match (it was always empty, which broke the rating hover); `child(selector)` no longer throws; live `on(…, true)` attaches to elements added later and defaults to 300 ms; `Phenix()` unpacks a `NodeList` / `HTMLCollection` and an empty string selects nothing; `inView()` watches every selected element, not only the first.
- Counter, timer and validation (PB-157): `data-reverse` counts down to 0 and stops. The timer reads `MM-DD-YYYY` when the day is over 12, any date separator, and times like `9:5`. `validation()`: the `defaults` messages are used, `data-pos="before"` puts the message before the field, a `.control-icon` wrapper gets the message outside it, submitting again no longer adds listeners, messages are written as text, and a pattern can be a string.
- Notifications (PB-155): the Y part of `position` works (`top`, `center`, `bottom`); each position has its own area, so the first call no longer fixes the layout for later ones. Checked in LTR and RTL.
- Option checks in popup, tabs and slider (PB-156): `data-hash`, `data-onload`, `data-backdrop`, `data-rewind`, `data-intersection` and `data-center` set to `0` or `false` now turn the option off, and `popup({backdrop: false})` works. The Popup block's **Open from URL hash** (`data-hash_url`) now works. Tabs: `data-navigation` is read, a URL `#id` opens only a panel of the same wrapper and marks its `li` active, `tab-showed` fires once, and a click on an icon inside a tab button opens the tab.
- `utilities()` (PB-158): the groups can be given as a string (`utilities('form, other')`) as well as `{type: …}`. Before, a string ran every group, so admin screens and the editor canvas also ran the `seo` and `other` groups (hidden `<h1>`, link titles, `.remove-item` handlers); now admin screens run `form, other` and the editor canvas runs `form` only.
- Custom Code (PB-149): the **Code Type** select (toolbar and sidebar) offers **Shortcode**, which the renderer already supported.
- Table of content (PB-166): the scroll spy runs after `#table-of-content-list` is filled, so the generated links get `px-active` as their sections scroll into view; `h3` and `h4` items are nested under the `h2` before them; heading text is added as text, not HTML.
- Navigation `menu()` (PB-165): the `arrow` option no longer throws; submenu trigger links get `submenu-toggle`; a hover menu below 1100px opens its submenus on click; calling `menu()` again no longer adds a second click handler; a `.menu-toggle` with an `href` of `#` or a missing target does nothing instead of throwing. `.px-navigation` lists use `display: flex`. `.remove-item` with the default ancestor relation removes every match.
- `.remove-item`: an `href` of `#` or `javascript:…` is no longer used as the selector, so a close link removes its parent; `data-relation="closest"` works; clicking an icon inside the button works. (v2 90d808d3, PB-167)
- Slider autoplay: `data-autoplay` is read as a yes/no value (`false`, `0` or empty turn it off; no attribute keeps it on), and `autoplay: false` in `slider()` turns it off; before, any value turned it off. Query, Taxonomies and Users Query sliders with Autoplay ticked now autoplay, unticked ones stop; Row sliders don't change. The Autoplay checkbox shows the saved state, editor previews never autoplay, stray `console.log` calls removed. (v2 1251762d, PB-151)
- Custom fields: **Radio button** fields show one radio per option (Yes / No without options), **Checkbox** fields one checkbox per option (saved as an array) or a single checkbox saved as `yes`, and **Multi-Select** allows several values. Before, radio and checkbox showed a text box and multi-select kept one value. An unchecked switch or checkbox, or a radio / multi-select with nothing chosen, now clears the saved value. (v2 3848cb4f, PB-234)
- With UI Icons as the icon font, `--icons-font` is now the CSS font family (`uicons-rounded` / `uicons-straight`) instead of the display name, so the breadcrumb's font icon separator and the form list icons show. (v2 a1cd04b0, PB-153)
- `img.ratio-16x14` had `aspect-ratio: 716 / 14`; it is now `16 / 14`. (v2 a1cd04b0, PB-159)
- Button breakpoint sizes are written smallest first (sm, md, lg, xl), so the widest matching one wins: `small-md large-lg` is now large from 1200px. (v2 54abb716, PB-152)
- Rating: a starting `value` lights that many stars; `value="3"` lit four. (v2 54abb716, PB-168)
- Tooltips: the base rule targets `.tooltip`, `.tooltip-top` and `.tooltip-bottom` only; `[class*="tooltip"]` also hit other plugins' classes. (v2 fc3191fe, PB-169)
- Editor: the slider preview uses `row-cols-lg-*` / `row-cols-xl-*` for the large and xLarge slide counts. (v2 54abb716, PB-148)

## [1.5.14] — 2026-12-01

Security release for the 1.5 line, taken from the 2.0 work. No new requirements.

### Security
- The Data Manager custom fields printed saved values, labels and options into the post and term edit screens without escaping, so a Contributor could store a field value that runs script when an editor or administrator opens the post. Every value is now escaped, and term fields are sanitised by field type like post fields (they were saved as sent). (v2 5164fed9, PB-233)

## [1.5.13] — 2026-12-01

Security release for the 1.5 line, taken from the 2.0 work. No new requirements.

### Security
- Dynamic blocks (Query, Taxonomies, Users Query, Navigation, Page Head) wrote their attributes (HTML ID, extra classes, slider and menu settings, the Navigation tag name) into the page without escaping, so a Contributor could save a block that adds event handlers or a `<script>` tag (stored XSS). Every attribute value is now escaped, the Navigation tag must be `nav`, `div`, `main` or `aside`, and attributes are separated by spaces. The template-part names of Query, Taxonomies, Users Query and Theme Part are limited to letters, numbers, `-`, `_` and `/`, so `../` can no longer load other PHP files (v2 e888adb9, PB-232).

### Fixed
- Taxonomies no longer prints part of its markup when the taxonomy is missing or has no terms, and Navigation no longer lists empty items when its taxonomy doesn't exist.

## [1.5.12] — 2026-12-01

Security and bug-fix release for the 1.5 line, taken from the 2.0 work. No new requirements.

### Security
- The `/options` REST endpoint saved every parameter as an option, so any option of the site (such as `siteurl` or `default_role`) could be changed through it. It still needed an admin with a valid nonce, but now only the plugin's own options (the API-enabled entries of `get_pds_options_list()`) are saved; other names are skipped and listed in the response (PB-214).

### Fixed
- `pds_add_api()` uses `read_prem` for reading (PB-212); before, reading used `write_prem` and `read_prem` was ignored. Without `read_prem`, `write_prem` is still used. The `/options` endpoint can now be read by users who can edit posts, so the editor's data selects, icon picker and Query / Taxonomies / Users / Theme Part blocks load their lists for editors and authors (they got 403 before); the Google Fonts API key is only returned to admins.
- Contact Form 7 `tax-{taxonomy}` selects are filled with the taxonomy's terms (PB-213); before, they were detected and left empty. `taxonomy-{taxonomy}` still works. Dynamic names must start with their prefix, a missing post type or taxonomy leaves the field as it is, and `pds-country` no longer fails when the countries list is empty.

## [1.5.11] — 2026-12-01

Bug-fix release for the 1.5 line, taken from the 2.0 work. No new requirements.

### Fixed
- Data Manager → Import removed every backslash from imported posts and meta (WordPress unslashes `wp_insert_post()` input), which broke block attributes (`u003cli` instead of `<li`) and made blocks invalid in the editor. Imports are now byte-identical to the export.
- Text block: List Bullets / List Numbers no longer use RichText `multiline` (no longer supported by WordPress); lists are edited item by item, and List Numbers saves what you type. Changing the type resets the tag (a headline switched to Paragraph is a `<p>` again) and carries the text over. Text blocks damaged by the import bug, and the oldest headlines saved as `<p>`, open without "invalid content" (repaired from the saved markup).
- Logic Content block: choosing **All** after another value hid the content from everyone; it now shows to everyone.
- `.px-form` / `.form-ui` wrappers: an invalid selector stopped the page utilities script on any page with one; the controls now get `.form-control` and the rest of the script runs.
- Timer: the `stopwatch` type (`data-type="stopwatch"`) works again; it counts up to `data-time` and then shows the message.

## [1.5.10] — 2026-11-30

Security release for the 1.5 line. Taken from the 2.0 work.

### Security
- Data Manager → Remove All Posts checked only `delete_posts`, so authors could permanently delete every post of any type, including other users' posts and pages. It now needs `manage_options`, validates the post type, asks for confirmation, and moves the posts to the trash unless "Delete permanently" is ticked.
- Custom Code block: JavaScript saved by users without `unfiltered_html` (authors, editors on a multisite) was printed on the page. New or changed JavaScript from such users is now emptied on save; code an administrator saved stays when other users edit the post. The HTML type keeps WordPress's own filtering.

## [1.5.9] — 2026-11-30

Maintenance release for the 1.5 line: fixes and in-plugin updates, no visible changes on sites and no new requirements. Taken from the 2.0 work.

### Added
- **Updates from GitHub Releases:** the plugin header has `Update URI: https://github.com/EngCode/phenix-blocks`, and the plugin checks the public GitHub releases itself (cached 12 hours, no token). It offers only 1.x releases that carry the `pds-blocks-<version>.zip` file, never 2.x. Design System → Optimization → Updates has "Include pre-releases" (off by default) and "Check for updates now", which is also on the Plugins screen.

### Fixed
- Design System: saving the settings no longer resets the icon font to Font Awesome 7 or the loading screen type to Image. The selects now show the saved values (old icon font names are mapped the same way the front end maps them).
- Data Manager: editing a second metabox in the same page load no longer leaves an extra field row, which duplicated a field when saving.
- Default options are added once per plugin version (on activation, install or update) instead of on every request. Before, every request parsed the bundled defaults file, ran an `add_option()` call per default and rescanned the theme's template parts. Stored settings are never overwritten, and a plugin setting that isn't stored reads its bundled default as before.
- The theme's template-parts list is refreshed in the admin (at most every 5 minutes), on theme switch and on a plugin update, instead of on every request.
- `pds_reset` works: set to an option name (through the options REST endpoint), that option goes back to its bundled default, then `pds_reset` returns to `off`. It looked up the wrong key before, so it never reset anything.

## [1.5.8] — 2026-11-29

Maintenance release for the 1.5 line: fixes only, no new requirements. Taken from the 2.0 work.

### Security
- **SVG uploads are now limited to administrators** (users with `manage_options` or `unfiltered_upload`). Editors and authors can no longer upload SVG files. Every SVG is cleaned when it's uploaded (scripts, event handlers, `foreignObject`, `javascript:`/`data:` links removed); files that can't be read safely are rejected. SVGs already in the media library are not changed.

### Fixed
- Icon picker: switching Font Awesome between Solid, Regular and Brands now shows that weight's icons (it kept showing Solid).
- Icon picker lists only show icons that exist in each weight, and include icons that were missing.
- WooCommerce: the plugin's WooCommerce script, body class, query filters and cart/product requests load only when "Enable WooCommerce" is on and WooCommerce is active.
- Default options no longer switch the WooCommerce core-blocks setting depending on whether WooCommerce is active.
- Countries list setup can read its bundled data again.
- Default settings are read from the file bundled with the plugin instead of being downloaded from GitHub (jsDelivr `@latest`), so a site always uses the defaults of the version it runs. The old downloaded copy is cleared on the next admin page load.
- No error on admin screens where `get_current_screen()` isn't available yet.
- Removed a duplicate Font Awesome stylesheet request in the editor and a duplicate `pds-loader` body class.
- Block category title can be translated (it used the wrong text domain).
- Developer: the TypeScript build no longer fails on TypeScript 5.9.

## [2.0.0] — 2025-06-17

### Added
- Extension build system: `typescript.webpack.ext.js` for compiling add-on JS (WooCommerce, etc.) as separate files
- WooCommerce integration as an extension: `assets/js/woocommerce.js` auto-enqueued when WooCommerce is active
- `phenix-stub.ts` for extensions to read `Phenix` and `PhenixElements` from `window` instead of bundling the core
- Script defer auto-propagation: any script that declares `phenix` as a dependency is automatically deferred
- `npm run build` one-shot production build command
- `npm run sass-debug` verbose SASS watch for debugging
- `PDS_Spacing_Collector` PHP class for generating flat CSS classes on `save_post` instead of nested CSS variables
- `wp_strip_all_tags()` sanitization on CSS collector output in `wp_head`

### Changed
- **Build scripts cleaned up:**
  - `npm run watch` replaces `npm run phenix-start` (runs all 4 watchers)
  - `npm run sass` replaces `npm run phenix-sass` (watch mode, `--poll` on Windows)
  - `npm run ts` replaces `npm run phenix-ts` (watch mode)
  - `npm run ext` replaces `npm run phenix-ext` (watch mode)
  - `npm run blocks` replaces `npm run phenix-blocks`
  - `npm run animate` replaces `npm run animate-sass`
- `typescript.webpack.js`: `library.type` changed to `umd` with `export: 'default'` to fix internal module resolution and make `window.Phenix` available to extensions
- `src/scripts/tsconfig.json`: `"module": "commonjs"` to remove ES module helper pollution from compiled output
- `src/scripts/index.ts`: `PhenixElements` now attached to `window.Phenix.PhenixElements` for external access
- All `get_option() == "on"` changed to strict `=== "on"` across all PHP files (`pds-assets.php`, `pds-optimizer.php`, `pds-woocommerce.php`, `woo-functions.php`, `admin/panels/optimization.php`)
- All critical `include()` calls changed to `require_once()` in `pds-blocks.php` and `inc/pds-assets.php`

### Security
- REST API write endpoint (`/options`) now verifies `X-WP-Nonce` with `wp_verify_nonce()` before allowing `update_option()` calls
- `pagination()` in `inc/pds-functions.php` now escapes class names with `esc_attr()` and link output with `wp_kses_post()`
- Admin panel rendering now escapes all dynamic output:
  - `page-creator.php`, `page-layout.php`: `esc_attr()` on tab slugs, `esc_html()` on descriptions
  - `toggle-controls.php`: `esc_attr()` on checkbox names, `esc_html()` on titles
  - `metabox-creator.php`: `esc_html()` on labels
  - `loading.php`: `esc_attr()` on background, `esc_url()` on image, `wp_kses_post()` on custom code, `esc_html()` on text
  - `pds-functions.php` template select: `esc_attr()` on option values, `esc_html()` on labels
  - `woo-functions.php`: `esc_attr()` on all form attributes, `esc_url()` on variation images, `esc_html()` on labels
  - All panels (`fonts-settings`, `post-types`, `metabox`, `taxonomies`, `import-export`): `esc_attr()` on option values, `esc_html()` on labels
- Constant typo fixed: `PDS_BLOCKS_VERSTION` → `PDS_BLOCKS_VERSION` across all 4 files

### Font Awesome & Icon Fonts
- **REMOVED Font Awesome Pro** — all pro font files (duotone, light, thin, sharp variants) removed from `assets/webfonts/` for WordPress.org compliance
- **ADDED Font Awesome Free** — legitimate free versions v5, v6, v7 with `all.min.css` and `woff2`-only webfonts
- **ADDED UI Icons (Flaticons)** — flaticons.com UI font with 2 styles (straight/rounded) and 3 weights (regular/bold/solid)
- **Restructured Font Awesome assets:**
  - `assets/webfonts/fontawesome-{5,6,7}-free.css` — minified CSS entry files
  - `assets/webfonts/font-awesome-{5,6,7}-free/` — `woff2`-only font directories
- **Restructured UI Icons assets (Font Awesome-style):**
  - `assets/webfonts/ui-icons-straight.css` — common font-family `uicons-straight`, 3 `@font-face` with font-weight mapping (400/700/900), weight classes (`.fi-regular`, `.fi-bold`, `.fi-solid`), style class (`.fi-straight`), unprefixed icon content classes (`.fi-add:before`)
  - `assets/webfonts/ui-icons-rounded.css` — same structure for `uicons-rounded`
  - `assets/webfonts/ui-icons/` — flat directory with 6 `woff2` files only (no `.woff`, `.eot`, `.ttf`)
- **Admin panel (`fonts-settings.php`)** — now offers 6 options: None, UI Icons Straight, UI Icons Rounded, Font Awesome v5/v6/v7 Free
- **Default icon font** changed from `fontawesome-6` to `fontawesome-7-free`
- **Added Disable option** (`none`) — when selected, no icon font CSS is enqueued
- **Backward compatibility:**
  - Old values `fontawesome-5`, `fontawesome-6`, `fontawesome-*-pro` automatically migrated to free equivalents
  - Old value `ui-icons` automatically migrated to `ui-icons-straight`
- **PHP (`pds-assets.php`)** — handles `ui-icons-straight`/`ui-icons-rounded` display names and paths, supports disable option, migrates old pro values
- **Icon Picker (`icons.js`)** — fully refactored:
  - Removed pro icon types (fat, fal, fad, fast, fasl, fass, fasr)
  - Added UI Icons support with 6 combined style+weight options (e.g., `fi-straight fi-regular`)
  - Dynamic type switching, single JSON file for all UI icons
  - FA7 brands included in free JSON (no separate brands file needed)
- **Generated JSON from CSS** — new `assets/json/` files:
  - `fa5-free.json` (1458 icons), `fa6-free.json` (1895 icons), `fa7-free.json` (1970 icons)
  - `ui-icons.json` (355 icons) — single file for all UI icon names
  - Removed old `fa5-pro.json`, `fa6-pro.json`, `ui-icons-{style}-{weight}.json` (6 files)
- **Old pro directories removed** — `font-awesome-5/` (pro), `font-awesome-6/` (pro), old CSS files `fontawesome-5.css`, `fontawesome-6.css`, combined `ui-icons.css`

### Removed
- `.pdt-custom`, `.pdb-custom`, `.pds-custom`, `.pde-custom` and margin equivalents from SASS source
- Nested CSS variable fallback cascade (`var(--pdt-md, var(--pdt-lg, var(--pdt)))`) from SASS utilities
- Inline style bloat from custom padding/margin values — now handled by the PHP collector
- `node-sass`, babel packages, `webpack-dev-server`, `eslint-plugin-react` from dev dependencies

## [1.5.0] — 2025-06-15

### Added
- `.npmrc` with `engine-strict=false` for Node 20+ compatibility
- Block auto-discovery via `glob` in `webpack.config.js`

### Changed
- Replaced `node-sass` with Dart `sass` (v1.80)
- Upgraded `webpack` to 5.95, `ts-loader` to 9.5.1, `typescript` to 5.6
- Upgraded `@wordpress/scripts` to v30
- Removed explicit babel packages (bundled by `@wordpress/scripts`)
- Removed `@wordpress/server-side-render` and `@wordpress/blocks` from explicit dependencies
- Removed `webpack-dev-server` and `eslint-plugin-react`

## [1.3.0] — 2025-06-10

### Added
- Initial release of Phenix 2.0 architecture
- CSS variable-based spacing system (now replaced in 2.0.0)
- JavaScript core with `Phenix` selector and `PhenixElements` class
- 20+ custom Gutenberg blocks
- WooCommerce integration (now split to extension in 2.0.0)
- Three.js 3D Viewer block
- Animation system with scroll-driven progress
- Admin tools: CPT creator, taxonomy creator, meta boxes, import/export
- RTL-first design system

## Bug Fixes — 2025-06-17

### Security Fixes
- **Custom Code block:** HTML output now uses `wp_kses_post()`, CSS uses `wp_strip_all_tags()`, JavaScript uses `wp_strip_all_tags()` to prevent injection
- **Metabox fields:** Regular fields now sanitize by type (`sanitize_text_field`, `sanitize_textarea_field`, `sanitize_email`, `sanitize_hex_color`, `esc_url_raw`, `is_numeric`) instead of saving raw `$_POST`
- **Import/Export AJAX:** All three endpoints (`pds_import_posts`, `pds_posts_remover`, `pds_posts_exporter`) now verify `current_user_can()` before executing. Also sanitizes imported meta keys and values, and post content with `wp_kses_post()`
- **Query block search:** Removed broken nonce verification that used the search string itself as a nonce. Search is now read-only with `sanitize_text_field()` on all `$_GET` inputs
- **Google Fonts API:** List of fonts is now cached in a transient (`pds_google_fonts_list`) for 7 days instead of fetching from the Google Fonts API on every admin page load. The hardcoded API key is also moved to `get_option('pds_gfonts_api_key')` with the old key as fallback.
- **Over-enqueueing:** Removed redundant `enqueue_block_editor_assets` hook for `phenix_core`. `enqueue_block_assets` already covers the editor. Prevents double-loading the core JS in the block editor
- **Thumbnail sizes:** Disabled-by-default thumbnail removal now requires `pds_disable_thumbnails === 'on'` option. Previously ran unconditionally on every `init`
- **Remote HTTP requests:** `pds_get_default_options()` now caches the fetched JSON in a transient (`pds_default_options`) for 24 hours instead of fetching on every `init`. Countries JSON fetch also uses a transient lock to prevent concurrent requests on slow connections

## Block API v3 Migration — 2025-06-18

### Breaking Change: WordPress 6.9+ / 7.0+ iframe enforcement
WordPress is moving the block editor inside an iframe. Blocks that rely on the shared-DOM model (API v2) will break. All Phenix blocks have been migrated to `apiVersion: 3` for iframe compatibility.

### Changes
- **All 20+ `block.json` files:** Changed `"apiVersion": 2` to `"apiVersion": 3`
- **6 `edit.js` files:** Removed the "List View Naming" pattern that used `document.querySelector('.block-editor-list-view-tree')` to update the sidebar list view. This pattern breaks in the iframe because the iframe has a different `document` than the admin page. WordPress 6.5+ handles block naming natively via `metadata.name` and `supports.renaming`.
  - `page-head/edit.js`
  - `navigation/edit.js`
  - `taxonomies/edit.js`
  - `users-query/edit.js`
  - `theme-part/edit.js`
  - `query/edit.js`
- **`pds-helpers.js` `viewScript`:** Removed the old iframe detection logic (`document.querySelector('iframe[name="editor-canvas"]')`) which returned `null` in the iframe context. Replaced with direct `document` usage, since in the iframe editor `document` is already the iframe's document.

### What was NOT changed (already iframe-safe)
- Utility CSS classes (`pdt-15`, `flexbox`, `col-6`) — no admin-specific selectors
- `useBlockProps()` — WordPress handles this in iframe context
- `apiFetch()` — WordPress API works in iframe
- `window.PhenixBlocks` — loaded via block assets, available in iframe context

### Verification
- Blocks tested in Site Editor (already uses iframe)
- Blocks tested in Post Editor with `apiVersion: 3` (renders in iframe when all blocks are v3)
- No console errors about `document` or `window` in iframe context

### Documentation
- `docs/block-api-v3-migration.md` — full migration guide with audit results, file-by-file changes, and verification checklist
