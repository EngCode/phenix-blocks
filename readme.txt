=== Phenix Design System - Blocks ===
Contributors: abdullahramadan
Tags: blocks, design system, rtl, custom post types, utility classes
Requires at least: 6.8
Tested up to: 7.2
Requires PHP: 8.0
Stable tag: 1.9.3
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A design system for the block editor: blocks that share one set of utility classes, RTL support, and tools for post types and custom fields.

== Description ==

Phenix Blocks brings the Phenix Design System to the block editor. Every block speaks the same utility classes (`pd-15`, `col-md-6`, `flexbox`), so layouts stay consistent from page to page, survive a theme switch, and are easy to read, reuse and generate.

The plugin is the engine and the theme is the paint: the plugin holds the blocks, the CSS framework, the front-end scripts and the admin tools; a theme only supplies `theme.json`, template parts and colours.

= Blocks =

* **Layout:** Container, Grid Row, Grid Column, Group.
* **Content:** Text Element, Button, Icon Element, Multimedia (images, video, sliders), Phenix Logo, List Item, Card, Progress (bar, circle or radial meter), Google Maps (a map with optional locations beside it, no API key needed).
* **Navigation:** Dynamic Menu, Menu Item, Breadcrumb, Page Head, Languages (a language switcher for Polylang, WPML, TranslatePress or your own list).
* **Dynamic content:** Posts Query, Users Query, Taxonomies, User Template, Theme Part, Logic Content.
* **Interactive:** Popup/Modal, Tabs, Accordion, Countdown Timer (to a date and time, or a stopwatch).

Every block has the same options: spacing, sizes, colours, typography, borders, flexbox, grid, position, effects, animations, sliders, and values per screen size with visibility toggles.

= Dynamic values =

Bind block text, links and images to post fields, custom fields and site data.

= CSS framework and front-end runtime =

* Utility classes on a 0 to 100 spacing scale, a 12-column grid and breakpoints (`sm`, `md`, `lg`, `xl`).
* Right-to-left stylesheets built in.
* `window.Phenix`, a small library for menus, dropdowns, popups, tabs, sliders, sticky headers, counters, scroll animations and form validation. Extra libraries load only on pages that use them.

= Data Manager =

Create custom post types, taxonomies, custom fields, theme parts and menu locations from one screen, move them between sites with JSON import and export, and add demo content (a Services post type, sample posts and pages) that you can remove again.

= Patterns =

Ready-made sections (hero, features, services, pricing, team, testimonials, FAQ, stats, contact) and full pages (home, about, services, contact), built from Phenix blocks.

= Optimization =

Optional clean-up of head tags, scripts, styles, images and core features, a page loading screen, and a spacing collector that turns custom spacing values into one small stylesheet.

= WooCommerce =

Theme support, product query and cart helpers, and a separate WooCommerce script, loaded only when WooCommerce is active.

= Documentation and source =

* Documentation: https://engcode.github.io/phenix-blocks/
* Source code (TypeScript, Sass and block sources, build scripts): https://github.com/EngCode/phenix-blocks
* Build from source: `npm install`, then `npm run build`.

== External services ==

The plugin connects to these services only in the cases listed.

= Google Fonts =

When you choose a Google font on the Design System screen (font settings, with **Enable Google Fonts** on), the site's pages load that font's stylesheet from fonts.googleapis.com and its files from fonts.gstatic.com. The visitor's browser sends its IP address and user agent to Google. When you also enter a Google Fonts API key, the settings screen asks the Google Fonts Developer API (www.googleapis.com) for the current font list, sending that key.

* Terms of service: https://developers.google.com/fonts/terms
* Privacy policy: https://policies.google.com/privacy

= Google Maps =

When you add the Google Maps block, the pages with that block, and the block editor while you edit it, show Google's embedded map from www.google.com. The browser sends Google its IP address and user agent, the address or coordinates set in the block, and the page's language. Pages without the block load nothing from Google Maps.

* Terms of service: https://maps.google.com/help/terms_maps/
* Privacy policy: https://policies.google.com/privacy

= OpenStreetMap =

When you press **Choose on Map** in the Google Maps block, the block editor shows a map from tile.openstreetmap.org and searches for places with nominatim.openstreetmap.org. Your browser sends OpenStreetMap its IP address and user agent, your site's address, the part of the map you look at, and the text you search for; if the block already has a typed address, it is searched when the popup opens. Nothing is sent before you open the popup, and visitors of your site never connect to OpenStreetMap.

* Terms of use: https://wiki.osmfoundation.org/wiki/Terms_of_Use
* Privacy policy: https://wiki.osmfoundation.org/wiki/Privacy_Policy

= YouTube and Vimeo =

When you set a Multimedia block or a media popup to a YouTube or Vimeo video, the page shows that service's embedded player from www.youtube.com or player.vimeo.com, in a popup only after it is opened. The browser sends the service its IP address and user agent, the video's address and your site's address, and the service may set cookies. The iFrame and Others types show the address you enter in the same way. Pages without such a video load nothing from these services.

* YouTube terms of service: https://www.youtube.com/t/terms
* YouTube privacy policy: https://policies.google.com/privacy
* Vimeo terms of service: https://vimeo.com/terms
* Vimeo privacy policy: https://vimeo.com/privacy

== Installation ==

1. In WordPress, go to Plugins → Add New Plugin, search for "Phenix Blocks: Design System" and install it. Or upload the plugin folder to `/wp-content/plugins/`.
2. Activate the plugin.
3. Open **Design System** in the admin menu to choose fonts, icons and the features you need.
4. Add Phenix blocks from the block inserter. They are grouped under "Phenix".

== Frequently Asked Questions ==

= Do I need a special theme? =

No. The blocks work with any block theme. A theme can map its own colours and fonts through `theme.json`.

= Does it support right-to-left languages? =

Yes. RTL stylesheets load automatically on RTL sites.

= Does the plugin send data anywhere? =

Only when you choose a Google font, add the Google Maps block or show a YouTube, Vimeo or other embedded address, and in the editor when you open the Choose on Map popup (see External services). It has no tracking.

= What happens to my content if I deactivate the plugin? =

Static blocks keep their saved HTML, but their styles and scripts stop loading, so the layout loses its styling. Dynamic blocks (queries, menus, Theme Part) print nothing without the plugin.

= Where do I report a bug? =

In the support forum here, or on GitHub: https://github.com/EngCode/phenix-blocks/issues

== Screenshots ==

1. Phenix blocks in the block editor, with the shared block options.
2. The Design System settings screen.
3. The Data Manager: post types, taxonomies and custom fields.
4. A page built with Phenix blocks on the front end, in English and Arabic.

== Changelog ==

= 1.9.3 =
* Search with the Posts Query block shows products, pages and posts, as WordPress's own search does. Set the block's Post-Type to limit it.
* A theme card that fails on one post is left out, and the rest of the page shows.
* Arabic: ready sections, demo content, help texts, messages and plain buttons. Block names, option labels and design terms stay in English.

= 1.9.2 =
* New blocks: Tabs, Accordion, Countdown Timer, Progress, Languages and Google Maps.
* Button: text, background and border colors on hover and on the current item.
* The block editor keeps WordPress's own look around Phenix blocks.
* New sites start without the old sample post type, article and demo patterns. Existing sites keep theirs.
* Saved settings are kept when several visitors arrive on the first load after an update from 1.9.0 or older.
* Fixes for the color panel in narrow fields and for closing a dropdown with a click outside.

= 1.9.1 =
* Fixes from the WordPress.org review: every option, function and AJAX action starts with pds_, and saved settings carry over.
* Settings and imported content are cleaned and permission-checked; styles and scripts are enqueued.
* Placeholder images come from the plugin; the Logo block keeps its mobile logo.

= 1.9.0 =
* Abilities for AI agents (WordPress 6.9+): read blocks, patterns and design tokens, check block markup, create, update and trash content, set the site settings, menus and templates, upload images, and add post types, taxonomies and custom fields.
* Phenix patterns: 14 sections and 4 pages, and one-click demo content you can remove again.
* Full-width core sections stay full width; post content keeps the theme's padding.
* Container is full width in the editor; default icons no longer show empty boxes.

= 1.8.7 =
* Fixes a fatal error on sites running Phenix 1.3 to 1.5.6, which read the default options from the CDN.

= 1.8.6 =
* Post Exporter: All Post Types exports every public post type.
* Posts Import keeps the custom fields of exported posts.
* Product quick view shows published products only.
* Plugin Check fixes: input unslashed before sanitizing, direct file access guard.

= 1.8.5 =
* WordPress.org package: GPL licence, readme in the WordPress.org format, external services listed.
* Escaping fixes in the WooCommerce variation select, Page Head, the settings switches and the menu lists.
* Font Awesome 5 removed: sites that used it get Font Awesome 6 Free, which keeps the 5.x icon names.
* Full changelog: https://github.com/EngCode/phenix-blocks/blob/v1.9.3/changelog.md

== Upgrade Notice ==

= 1.9.3 =
Search with the Posts Query block shows every searchable type again, products included. Arabic translation.

= 1.9.2 =
New blocks for tabs, accordions, countdowns, progress, languages and maps. Existing content and settings need no change.

= 1.9.1 =
Security and naming fixes. Saved settings carry over.

= 1.9.0 =
Adds patterns, demo content and abilities for AI agents. Full-width fixes for block themes.

= 1.8.7 =
Fixes a fatal error on sites running old Phenix versions (1.3 to 1.5.6).

= 1.8.6 =
Security: the product quick view no longer renders drafts or private posts. Import/export fixes.

= 1.8.5 =
Font Awesome 5 is removed; sites that used it switch to Font Awesome 6 Free. Requires WordPress 6.8 and PHP 8.0.

== Credits ==

Bundled libraries, each under its own GPL-compatible licence:

* Splide 4.1.4, MIT, https://splidejs.com
* Leaflet 1.9.4, BSD-2-Clause, https://leafletjs.com (source: https://github.com/Leaflet/Leaflet)
* Masonry 4.2.2, MIT, https://masonry.desandro.com
* noUiSlider 14.5.0, MIT, https://refreshless.com/nouislider/
* marqueee 1.4.8, https://www.npmjs.com/package/marqueee
* tiny-typewriter, https://www.npmjs.com/package/tiny-typewriter
* Font Awesome Free: icons CC BY 4.0, fonts SIL OFL 1.1, code MIT, https://fontawesome.com/license/free
* Somar Sans and Somar Rounded fonts by Baianat Type Design
