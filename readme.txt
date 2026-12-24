=== Phenix Design System - Blocks ===
Contributors: abdullahramadan
Tags: blocks, design system, rtl, custom post types, utility classes
Requires at least: 7.0
Tested up to: 7.2
Requires PHP: 8.0
Stable tag: 2.0.0-alpha.2
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A design system for the block editor: blocks that share one set of utility classes, RTL support, and tools for post types and custom fields.

== Description ==

Phenix Blocks brings the Phenix Design System to the block editor. Every block speaks the same utility classes (`pd-15`, `col-md-6`, `flexbox`), so layouts stay consistent from page to page, survive a theme switch, and are easy to read, reuse and generate.

The plugin is the engine and the theme is the paint: the plugin holds the blocks, the CSS framework, the front-end scripts and the admin tools; a theme only supplies `theme.json`, template parts and colours.

= Blocks =

* **Layout:** Container, Grid Row, Grid Column, Group.
* **Content:** Text Element, Button, Icon Element, Multimedia (images, video, sliders), Phenix Logo, List Item, Card.
* **Navigation:** Dynamic Menu, Menu Item, Breadcrumb, Page Head.
* **Dynamic content:** Posts Query, Users Query, Taxonomies, User Template, Theme Part, Logic Content.
* **Interactive:** Tabs, Accordion, Popup/Modal, Progress, Countdown Timer, Languages (a language switcher), Google Maps.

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

* Documentation: https://design.phenixthemes.com/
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

== Installation ==

1. In WordPress, go to Plugins → Add New Plugin, search for "Phenix Design System" and install it. Or upload the plugin folder to `/wp-content/plugins/`.
2. Activate the plugin.
3. Open **Design System** in the admin menu to choose fonts, icons and the features you need.
4. Add Phenix blocks from the block inserter. They are grouped under "Phenix".

== Frequently Asked Questions ==

= Do I need a special theme? =

No. The blocks work with any block theme. A theme can map its own colours and fonts through `theme.json`.

= Does it support right-to-left languages? =

Yes. RTL stylesheets load automatically on RTL sites.

= Does the plugin send data anywhere? =

Only when you choose a Google font or add the Google Maps block, and in the editor when you open its Choose on Map popup (see External services). It has no tracking.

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

= 2.0.0-alpha.2 =
* See the full changelog: https://github.com/EngCode/phenix-blocks/blob/main/changelog.md

== Upgrade Notice ==

= 2.0.0-alpha.2 =
Requires WordPress 7.0 and PHP 8.0.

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
