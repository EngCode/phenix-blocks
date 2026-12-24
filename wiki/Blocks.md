# Blocks

All 44 blocks are in `src/blocks/<folder>/` and use the `phenix/` namespace. The folder name and the block name don't always match: `grid-row` is `phenix/row`, `grid-column` is `phenix/column`. The full list, with each block's attributes, is on the docs site's block pages (generated from `block.json`).

## Anatomy

```
src/blocks/<folder>/
├── block.json     metadata and attributes (the source of truth)
├── index.js       registerBlockType(metadata, { icon, edit, save, deprecated })
├── edit.js        editor UI: toolbar (BlockControls), sidebar (InspectorControls), preview
├── save.js        optional: save() in its own file (Text)
├── deprecated.js  optional: older saved markup (Text); the others use ../pds-deprecations.js
├── preview.jpg    inserter preview
└── index.php      dynamic blocks only: the render callback, nothing else
```

`block.json` rules:

- `"apiVersion": 3` and `"category": "phenix-blocks"`. The category is added by the `block_categories_all` filter in `src/blocks/blocks.php`.
- `"editorScript": "file:./index.js"`. WordPress registers the handle `phenix-<name>-editor-script` with the dependencies from the built `index.asset.php`.
- `supports.renaming` and `__experimentalMetadata` let users rename blocks in List View. Don't rename blocks by changing the List View DOM.
- Attributes are grouped into objects (see [Renderer](Renderer)): `typography`, `style`, `responsive`, `flexbox`, `slider`, `setting`, `query`. Scalars are `id`, `className`, `tagName`, `content` and `preview`.

## Registration

There is one registration path, in `src/blocks/blocks.php`:

1. **`pds_blocks_list()`** maps each folder to its render callback, or to `null` for static blocks.
2. **`pds_blocks_register()`** runs on `init`. It:
   - registers the shared editor scripts `pds-blocks-logic` (`pds-helpers.js`) and `pds-blocks-data` (`pds-data-list.js`);
   - loads `assets/js/blocks/blocks-manifest.php` with `wp_register_block_metadata_collection()`, so WordPress reads all metadata from one PHP file instead of 19 JSON files;
   - calls `register_block_type()` on each built folder `assets/js/blocks/<folder>`, with the render callback;
   - makes every block's editor script depend on the two shared scripts, so `window.PhenixBlocks` exists before a block registers (`pds_blocks_add_editor_deps()`).
3. **`phenix_blocks()`** enqueues the two shared scripts on `enqueue_block_editor_assets`.
4. **The render callbacks.** At the bottom of `blocks.php`, every folder with a render callback gets its `index.php` included with `require_once`.

Blocks are always registered. There is no per-block on/off option; users hide blocks under **Preferences → Blocks**. Don't add `wp_enqueue_script()` or `register_block_type()` calls anywhere else.

## Static and dynamic blocks

| Static | Dynamic |
|---|---|
| Container, Row, Column, Group, Button, Text, Text List Item, Icon Element, Media Element, Logo, Popup, Tabs, Tabs Navigation, Tab Button, Tabs Panels, Tab Panel, Accordion, Accordion Item, Accordion Trigger, Accordion Content, Progress, Countdown Timer, Timer Unit, Timer Number, Timer Label, Language List, Google Maps, Map View, Map Location | Query, Taxonomies, Navigation, Page Head, Theme Part, Logic Content, Custom Code |
| `save()` writes the HTML into the post. It uses `PhenixBlocks.OptionsRenderer({ attributes, blockProps, isSave: true })` | `save()` returns `null`. The PHP callback in `index.php` renders on each request, most of them using `pds_blocks_options_render()` |
| Changing `save()` makes saved blocks invalid unless you add a deprecation | Markup can change freely. The editor shows the result with `ServerSideRender` |

Users Query (since 2.0.0-alpha.2, PB-125) is the first dynamic block moved to a saved block, the pilot for PB-210:

- **Users Query** saves `<InnerBlocks.Content />` (a Grid Row holding a Card), as Posts Query. Two deprecations: the alpha save with its own wrapper (`OptionsRenderer` through `src/blocks/users-query/render.js`; migrates the wrapper to a Grid Row, or a Group with only classes and styles) and the PHP-era `save: () => null`. It provides the `phenix/usersQuery` and `phenix/usersTemplatePart` block context.
- **User Template** (`parent: phenix/users-query`) saves `<InnerBlocks.Content />`, but its render callback ignores that content: for each user from `get_users(pds_users_query_args())` it renders the inner blocks again as `core/null` with `phenix/userId` in the context, the way core's Post Template does. With a Card Template it calls `get_template_part()` per user instead.
- **Card** (`phenix/card`, PB-503) replaces User Template in new Users Query blocks. `pds_card_render()` reads the query type from the context the parent provides: with `phenix/usersQuery` it calls `pds_user_template_render()` (per user, or the Card Template); with no query context it returns its rendered inner blocks once (bound blocks read the current post). The editor (`src/blocks/card/edit.js`) starts an empty Card from `TEMPLATES[type]` (Grid Column > Group > Phenix blocks bound to `phenix/data`). User Template is hidden from the inserter and transforms to a Card. With `phenix/postsQuery` (PB-504) it calls `pds_posts_query_cards()`. With `phenix/taxonomiesQuery` (PB-505) it calls `pds_taxonomies_cards()`.
- **Block bindings.** `phenix/user-data` is registered in PHP (`pds_user_data_binding()`, `uses_context: phenix/userId`) and in JS (`src/blocks/user-template/bindings.js`: editor values and the field list). Core blocks show user fields with no Phenix markup.
- **Posts Query** (`phenix/query`, PB-504) saves `<InnerBlocks.Content />` (a Grid Row holding a Card) and provides `phenix/postsQuery` and `phenix/postsTemplatePart`. `pds_query_render()` sends blocks with no inner blocks (saved before PB-504) to `pds_query_render_legacy()`, the old render unchanged, with the saved Card Template or `_placeholder` (the block.json default is now empty). With inner blocks it returns them and adds the pagination. The query arguments are built by `pds_posts_query_args()` for both paths; `pds_posts_query_run()` runs the query once per request for the Card and the pagination (a `WP_Query` for a post type, else `query_posts()` on the main query, as before). `pds_posts_query_cards()` renders the Card's blocks as `core/null` per post with `postId`/`postType` in context, or the Card Template per post. In the editor a deprecation (`save: () => null`) converts old blocks with `src/blocks/query/convert.js` (`gridRowAttributes()`, `queryAttributes()`); the value adjustments there keep the JS Grid Row output equal to the PHP wrapper (see the block's docs page for the numbers). Checked by `npm run test:site` (check 8).
- **Taxonomies** (`phenix/taxonomies`, PB-505) works as Posts Query: `<InnerBlocks.Content />`, context `phenix/taxonomiesQuery` and `phenix/taxonomiesTemplatePart`, `pds_taxonomies_render_legacy()` for blocks with no inner blocks, `pds_taxonomies_terms()` (get_terms() once per request with the old corrections) and `pds_taxonomies_cards()` (inner blocks as `core/null` per term with `phenix/termId` and `phenix/taxonomy` in context, or the Card Template with the term as its args). The deprecation reuses `src/blocks/query/convert.js`. In the editor, `phenix/data` reads the term record with `phenix/taxonomy` from context. Checked by `npm run test:site` (check 9).
- **phenix/data** (`inc/pds-block-bindings.php`, editor side `src/blocks/px-controls/data-binding.js`, imported by the four blocks and registered once): one source for post, user and term fields, by the item in context (`phenix/userId`, `phenix/termId`, `postId`, else the current post); user fields reuse `pds_user_data_binding()`. Bindable attributes come from `pds_data_binding_attributes()` and the `block_bindings_supported_attributes_{block}` filter. Core only writes bound values for attributes with an HTML `source`; Phenix attributes have none, so `pds_data_binding_render()` (a `render_block` filter) writes them into the saved markup with the HTML Tag Processor: Text content, Button label/title/href, Media Element img `src`/`alt` and `data-src`, Icon Element classes or img `src`. `src`, `alt` and `icon` are binding-only names (not stored attributes); the editor previews them in Media and Icon `edit.js`. `pds_data_binding_value()` applies the fallbacks (empty text: saved text, then `pds_data_binding_label()`; empty icon: featured image; numeric address: attachment URL) around `pds_data_binding_field()`. The Dynamic Values panel (an `editor.BlockEdit` filter in `data-binding.js`) writes the `meta` / `taxonomy` args; Data Manager fields reach it as `window.pdsDataFields` (`pds_data_binding_editor_fields()`). Blocks without bindings return unchanged. Checked by `npm run test:site` (check 6).
- **Card in the editor** (PB-522): the editor DOM is Grid Row > Card wrapper > one `.pds-card-item` per item (the editable inner blocks, or a block preview) > Column. Both wrappers are `display: contents`, so the Columns are the row's flex items, and `src/sass/admin/_canvas.scss` repeats the grid rules that select the row's direct children (`row-cols-*`, `gp*`, the default `.row` gutter, `col-*-no-gap`) for `.wp-block-phenix-card > * > *`. Change both when the grid rules change.
- **Post parts** (PB-520, plan task 9): `src/blocks/theme-part/post-parts.js` holds `post/info`, `post/tags` and `post/thumbnail` as Phenix block trees (`POST_PARTS`) bound to `phenix/data`. They are registered as Group variations, as Theme Part transforms (`isMatch` on `part_name`) and as a sidebar button that calls `replaceBlocks()`. The share buttons use the `share` post field (`pds_data_binding_share()`, `network` arg); Post Tags is a Taxonomies block with `query.current_post`, which `pds_taxonomies_terms()` turns into `object_ids` of the post in context. Theme Part itself and the theme files are unchanged. Checked by `npm run test:site` (check 11).
- **No PHP options renderer.** `pds_users_query_render()` returns the saved content. With none (blocks saved before, and the editor's Card Template preview through `/wp/v2/block-renderer`) it prints the card template per user with no wrapper (`pds_users_query_parts()`). A deprecation (`save: () => null`) adds a User Template when an old block is opened in the editor.

The Progress block (PB-180) saves the markup an existing Phenix script reads (`progress()`, started by `src/scripts/integration/wordpress.ts`) and adds no front-end code. They keep their own options in `setting` and pass `styleAttributes(attributes)` (that object set to `null`) to `OptionsRenderer`; the classes and `data-*` attributes are built in each block's `design.js`. Progress lets `progress()` draw into an element React leaves empty.

**Tabs** (PB-583) are dedicated blocks built on other blocks' edit and save (owner review, 2026-12-21): `phenix/tabs` > `phenix/tabs-navigation` > `phenix/tab-button`, and `phenix/tabs` > `phenix/tabs-panels` > `phenix/tab-panel`.

- **Parts on the Group.** `group/edit.js` takes a `part` prop and `group/save.js` exports `groupSave(part)`: `classes(attributes)` (the fixed classes), `containerClasses(attributes)` (on the inner layout box in the editor, on the block when saved: the `row` of the Side layout), `own` (attributes the renderer skips: `layout`, `isActive`), `inner` (`useInnerBlocksProps` options: allowed blocks, template, lock), `columnSize` (the Column Size control and `isColumn` for the renderer), and `helper`, `toolbar`, `panels` elements. With a part, the Group's link options are hidden. Each part block's `block.json` has the Group attributes (plus `size`, `layout` or `isActive`), so a new Group option reaches it.
- **Tab Button on the Button.** `button/edit.js` takes `part` (`hideLink` hides the link, trigger and lightbox options; `toolbar`); the save is `button/save.js`. Every Button has **Hover & Active** (`px-controls/sets/states.js`): `states.hover|active.color|background|border`, palette classes turned into CSS values by `colorValue()` and saved as `--color-hvr`, `--background-hvr`, `--border-hvr`, `--color-active`, … by `statesStyle()` (the renderer skips `states`). `_buttons.scss` applies them with `!important` on `:hover` and `.active` / `.px-active` / `.is-active` only when the variable is in the button's `style`, so buttons without them are unchanged.
- **Tools.** `tabs/parts.js`: `TabsTools` (rendered by the Tabs edit as the part's `helper`) keeps the parts in step in one effect with every change marked not persistent: deletes the other half of a deleted pair (pairs by the `#id` link, kept in a ref), keeps panel ids unique and `isActive` on the Shown First panel, links each button to a free panel or inserts one at its position (and a button for a panel without one), and moves the panels to the buttons' order or the buttons to the panels' order (whichever moved). It also has Add Tab, Show All Panels, Layout (Side sets the column sizes and `flow-columns`), Shown First and Hash URL (`htmlAttributes`). `CopyStyleButton` copies `BUTTON_STYLE` or `GROUP_STYLE` attributes to the siblings of the same block in one `updateBlockAttributes` call.
- **Older tabs.** `convertGroupTabs()` turns a Tabs Group variation into the blocks (**Convert to Tabs Blocks** in `TabsHelper`); the Tabs and Vertical Tabs variations are no longer registered. The first `phenix/tabs` and `phenix/tab-panel` saves are deprecations whose `migrate` builds the blocks (`migrateFixedTabs()`; the panel's title becomes its name and the button label), with the current attribute defaults.

**Accordion** (PB-584) is built the same way (owner review, 2026-12-23): `phenix/accordion` > `phenix/accordion-item` (an `ancestor`, so it can sit in a `phenix/column` of the Grid layout) > `phenix/accordion-trigger` + `phenix/accordion-content`.

- **Parts.** The Accordion, the Item and the Content are built on the Group (`part`); the Trigger on the Text: `text/edit.js` takes a `part` (`classes`, `own`, `label`, `title`, `toolbar`, `panels`, `helper`; no text type, link or list options) and `makeSave(getTag, legacyLists, renderer, part)` in `text/save.js`. The Item locks its inner blocks to one trigger and one content (`templateLock: 'insert'`).
- **Tools.** `accordion/parts.js`: `AccordionTools` (Layout: Grid wraps every item in a `phenix/column` 12 / md 6 and adds `row` to the wrapper, Stacked takes them out; Open on Hover saves `hover`, the `px-accordion-hover` class; Add Item copies the last item and its column), `ItemTools` (Open on Load saves `open` on the Item and copies it, not persistent, to the Trigger and the Content, whose classes it sets: `px-collapse-active`, or `hidden` on the content). `CopyStyleButton` takes `within: 'phenix/accordion'` to copy to every block of the same name in the Accordion.
- **Older accordions.** `convertGroupAccordion()` turns an Accordion Group variation into the blocks (**Convert to Accordion Blocks** in `AccordionHelper`; items in Grid Columns give the Grid layout); the variation is no longer registered. The first `phenix/accordion` and `phenix/accordion-item` saves are deprecations: `migrateFixedItem()` builds the trigger (title, icon, tag, size, weight of the old design) and the content, and `migrateFixedAccordion()` sets `hover` and wraps the items in columns for the old Grid Layout.

**Countdown Timer** (PB-181) is built the same way (owner review, 2026-12-23): `phenix/timer` > `phenix/timer-unit` > `phenix/timer-number` + `phenix/timer-label` (all three with `ancestor: ["phenix/timer"]`, so other blocks can sit between them).

- **Parts.** The Timer and the Unit are built on the Group, the Number and the Label on the Text. The Timer's own attributes `type`, `date`, `time` and `message` are written as `data-type`, `data-date`, `data-time` and `data-message` by the Group part's `props(attributes)` (`timerData()` in `timer/parts.js`); the Number's `unit` is its class (`days` … `seconds`), which `timer()` fills.
- **Tools.** `TimerTools` (the options; a block just inserted gets a date a month ahead; Add Unit copies the first unit with the missing unit's number and label, at its place) and `NumberUnit` (the Unit select). Copy Style to All works `within: 'phenix/timer'`.
- **Older timers.** `convertGroupTimer()` turns a Countdown Timer Group variation into the blocks (**Convert to Countdown Timer Blocks** in `TimerHelper`); the variation is no longer registered, and `group/components.js` registers no variation now. The first `phenix/timer` save is a deprecation whose `migrateFixedTimer()` builds the units from its `setting` (type, date, time, message, labels, boxed, size, weight, align).
- **Group helpers.** `group/edit.js` still renders `TabsHelper`, `AccordionHelper` and `TimerHelper` on a Group with `px-tabs`, `px-accordion` or `px-timer` (content built with the variations of 2.0.0-alpha). `TabsHelper` keeps its tools (panel ids, the button-panel pairs, Shown First, Hash URL, the panel shown in the canvas); all three convert the Group to the dedicated blocks.
- **Canvas.** `src/sass/admin/_canvas.scss` gives the parts a faint outline and labels while hovered or edited (`:hover`, `.is-selected`, `.has-child-selected`; the editor's `is-hovered` marks only the innermost block). On a block wrapper the label is `::before`, because the editor draws its hover, highlight and multi-selection box with the wrapper's `::after` at `inset: 0`. The trigger is a Text block whose icon is `::before`, so its label is `::after` and is left out while the editor uses `::after`. A closed item's content is cut to 50px until its item is selected or edited.

**Languages** (PB-182): `phenix/languages` > `phenix/language-button` (Dropdown layout) + `phenix/language-list` > `phenix/language-link`. All save their markup; the wrapper, the Button and the Link also have a render callback that fills it.

- **Parts.** The Languages and the List are built on the Group, the Button and the Link on the Button: `button/edit.js` takes a `part` (`own`, `classes`, `contents`, `hideLink`, `panels`) and `buttonSave(part)` in `button/save.js` makes the save.
- **Languages list.** `pds_languages_list($settings)` in `src/blocks/languages/index.php`: Polylang, WPML or TranslatePress (the first one active), or the block's own list; the `pds_languages` filter changes it. The wrapper gives its `languages` attribute to the children as the `phenix/languages` context. The WPML and TranslatePress parts follow their documentation and were not run on a site.
- **Rendering.** The Link callback repeats the saved link per language and skips one whose URL `esc_url()` empties; the wrapper returns nothing when there is no other language. The editor gets the languages from `window.pdsLanguages`.
- **Flags** come from the translation plugin only, so the WordPress.org package loads no remote images.

**Google Maps** (PB-183): `phenix/map` > `phenix/map-view` + `phenix/map-location`, with any blocks around them. All three are static and built on the Group.

- **Parts.** The view and the location write `data-address`, `data-zoom` and `data-view` through `props(attributes, blockProps)`; the view uses the Group part's `content` (no inner blocks: the live preview in the editor, nothing in the save). `googleMap()` (`src/scripts/components/google-map.ts`) adds the iframe.
- **Map address.** Google's keyless embed (`https://www.google.com/maps?q=…&output=embed`), built in `mapUrl()` (`map/parts.js`) and in `googleMap()`: change both together. Google does not document it.
- **Choose on Map.** `map/picker.js`: a popup in the editor with Leaflet (`assets/lib/leaflet/`, loaded on the first opening) and OpenStreetMap, because Google's embedded map cannot tell where it was clicked. The services come from `pds_map_picker_data()` (`window.pdsMapPicker`, filter `pds_map_picker`). Keep OpenStreetMap's rules: at most one search a second, sent by the user and never while typing, no repeated searches, the credit visible, and the Referer sent. The toolbar of a map alone has Choose on Map (`MapTools`).
- **Add Branch** (`MapTools`). One block for a map alone and a map with branches (owner, 2026-12-23), with no inserter variation: the first Add Branch replaces the view with a Row (branches, map) and moves the view's address to the first branch; later ones copy the last location.
- **Bindings.** The location's `address` can be bound to `phenix/data` (`pds_data_binding_map()`); an empty field keeps the saved address.

Slider mode in the editor: the slider is not started in the canvas, so `src/sass/admin/_canvas.scss` (`pds_slider_view`) sizes the slides from the wrapper's `data-items` / `data-sm` … `data-xl`; the JS renderer writes those in the editor from `flexbox.cols*` or, for older saves, from `slider.items|sm|md|lg|xl`.

Page Head and the Breadcrumb block (PB-525) are dynamic and share `pds_breadcrumb_items()` in `src/blocks/breadcrumb/index.php`; the Breadcrumb's `setting` object holds its own options because the PHP renderer reads only `flexbox`, `style`, `typography` and `slider` objects. Page Head converts to blocks with `src/blocks/page-head/convert.js` (a Group, a Text bound to `page_title`, a Breadcrumb); checked by `npm run test:site` check 14.

Logic Content is a mix of both. `save()` stores its inner blocks (`<InnerBlocks.Content />`), and the PHP callback only decides whether to show them: to everyone, to logged-in users only, or to visitors only. Unknown conditions hide the content. Since PB-523 the same rule (`pds_blocks_visibility_allows()`) is the `visibility` attribute of Group, Container and Grid Column: a `render_block` filter (`pds_blocks_visibility_render()`, in `src/blocks/logical-block/index.php`) returns an empty string when it doesn't match. The attribute is in `skip.attributes` of the options map, so it adds nothing to the saved HTML. Editor side: `src/blocks/px-controls/visibility.js` (the field, and an `editor.BlockListBlock` class for the canvas label). Logic Content is hidden from the inserter and transforms to a Group. Checked by `npm run test:site` (check 12; the visitor view is read from the REST API, because the Playground server signs in every page request).

Rules for render callbacks:

- **Return a string; never echo.** Most callbacks wrap their output in `ob_start()` / `ob_get_clean()`. Every early `return` must close the buffer first.
- **Escape every value that comes from an attribute.** `pds_blocks_options_render()` escapes the `slider_attrs` it returns; append it as it is. Its `grid_classes` are built from attribute names and values without escaping, so print them with `esc_attr()`. Everything else needs `esc_attr()`, `esc_url()` or `esc_html()`. Attributes come from post content, which Contributors can write. See [Security](Security).
- **Template parts.** A slug from an attribute (`template_part`, `part_name`) goes through `pds_blocks_template_slug()` before `get_template_part('template-parts/' . $slug)`.

The Media Element block is static, but its images get `width`, `height`, `srcset` and `loading` from WordPress:

- `pds_media_element_image_class()` adds the `wp-image-{id}` class on `render_block_phenix/media-element`.
- `pds_blocks_front_alignfull()` (`src/blocks/blocks.php`, a `render_block` filter) removes `alignfull` from the wrapper of the Container (`phenix/container`) and Popup (`phenix/popup`) blocks on the front end (not in admin or REST). They use the class in the editor only; on the front end core layouts would shift the popup by the root padding, and `.px-modal` keeps it full width in a constrained layout; every other block keeps its own. It replaced the front-end script line that removed every `alignfull` on the page and broke full-width sections of block themes. It runs in every theme, and only on the Container, the one block the class affects (owner, 2026-12-19).
- `wp_filter_content_tags()` does the rest.
- `pds_media_attachment_id()` finds the attachment from the image URL, including its `-WxH` and `-scaled` copies.

## Changing a static block's markup

WordPress compares each saved block with what `save()` produces now. If they differ, the editor shows "This block contains unexpected or invalid content". Before you change `save()` or the renderer's output for static blocks:

Images: a block without an image saves an `<img>` with no address, and `pds_block_placeholder()` (`src/blocks/blocks.php`) adds the bundled placeholder on the front end; never save a placeholder address. Up to 1.9.0 Media Element, Icon Element and Logo saved a remote one; their deprecations read it from the saved markup (`withSavedSource()` in `src/blocks/pds-deprecations.js`).

1. Keep the old `save()` as a **deprecation**: `{ attributes, save, migrate? }` in `deprecated.js`, newest first.
2. If the old markup can't be rebuilt from the attributes, read the content back from the saved HTML. The Text block does this: an attribute with `source: 'html'` and a selector.
3. Use `migrate` to move old attribute shapes to new ones.
4. Test against real content. Parse every saved block of that type with `wp.blocks.parse` in the editor and count the invalid blocks before and after; see [Testing](Testing).

The Text block (`src/blocks/text/`) is the example:

- `utils.js` holds the shared helpers: the list types, the tag for each type, and converting between list items and content.
- `save.js` exports `makeSave()`, so the current save and the deprecations share one implementation.
- `deprecated.js` has two entries. Lists saved with RichText `multiline` are read back from the HTML, and a headline saved as `<p>` becomes a paragraph again. Each also has a copy with the 1.3.0 renderer (below).

### Older releases (PB-269)

The static blocks get their classes, `data-*` attributes and styles from the shared `OptionsRenderer`, so most changes to saved markup come from the renderer, not from a block's `save()`. A copy of an old `save()` would still call today's renderer, so the old renderers are kept too:

- `scripts/legacy/build-legacy-saves.mjs` reads the release tags (1.0.0 to 1.3.0) from git and writes two files. Don't edit them by hand.
  - `src/blocks/pds-legacy-renderers.js`: `PhenixBlocks.LegacyRenderers`, one entry per distinct renderer, unchanged, named by the first release that shipped it (`'1.0.0'` … `'1.3.0'`). It loads after `pds-helpers.js` as `pds-blocks-legacy`, a dependency of every block editor script.
  - `src/blocks/legacy-saves.js`: per block, each distinct pair of a released `save()` and its release's renderer, newest first.
- `OptionsRenderer({ …, legacy: '<id>' })` hands the call to that entry.
- `src/blocks/pds-deprecations.js` builds the deprecations:
  - `legacyDeprecations(metadata, save, variants)`: today's `save()` (which takes a variant as its second argument), first with no variant, then once per variant. The default variants are the renderers in `LEGACY_RENDERERS` (`'1.3.0'`, for the untagged releases between 1.3.0 and 1.5.6). Media also lists `noAlt` variants.
  - `releaseDeprecations(metadata, saves)`: one entry per released save.
  - `withRepair()` wraps every entry: it repairs attributes an import damaged before 1.5.11 (`u002d` instead of `-`, PB-211) in `save()` and `migrate()`. It does nothing to clean attributes.
- Releases 1.5.6 to 2.0.0-alpha.2 save the same markup. When a change to the renderer or a `save()` changes saved markup, tag the release, add the tag to `TAGS` in the build script and run it, and add saved content from before the change to `tests/fixtures/blocks-legacy/`.

## Patterns

The plugin registers 14 section patterns and 4 page patterns (plus the hidden `services-query` section and `demo-services` page of the demo content, `inserter: false`) built from Phenix blocks (slugs `pds-blocks/<name>`, categories `phenix` + `sections` or `pages`).

- **Source:** `scripts/patterns/trees/<name>.json`, one block tree per section in the shape of the Phenix skill (`skills/phenix-blocks/`), and `scripts/patterns/patterns.json` with the titles, descriptions, keywords and the sections of each page. Edit these, never `patterns/`.
- **Build:** `npm run patterns` (`scripts/build-patterns.mjs`, with `npm run test:server` running). It serializes and checks every tree with `skills/phenix-blocks/scripts/check.mjs` (so the markup is what the blocks' `save()` writes) and writes:
  - `patterns/<name>.php`: the markup in a nowdoc, passed through `pds_blocks_pattern_markup()` with a table of its strings (`'English' => __('English', 'pds-blocks')`). Every Text content and Button label with letters is in the table; the script stops if a string is not a whole JSON value in a block comment and whole element text in the HTML.
  - `patterns/page-<name>.php`: `core/pattern` references to the sections. The editor replaces them with the sections when the page pattern is inserted.
  - `patterns/list.php`: slug => registration arguments, with translated titles and descriptions.
- **Registration:** `pds_blocks_patterns()` (`inc/pds-patterns.php`, `init` priority 20) registers each entry with `filePath`, so a pattern file is read only when its content is needed (the inserter, the REST API). Page patterns have `blockTypes: core/post-content` and `postTypes: page`, which puts them in the new-page pattern window.
- **`pds_blocks_pattern_markup($markup, $strings)`** writes each translation into the block comments (encoded as `serialize_block_attributes()` does) and, escaped, into the HTML, longest string first. It replaces `https://pds-pattern-home.invalid/` with the home URL and `https://pds-pattern-images.invalid/` with `assets/img/patterns/`.
- **Flex groups:** `gpx`/`gpy` are Row gutters; they space columns, not the children of a flex Group. Buttons and icons in a flex Group get their own `me`/`mb` margins.

## Adding a block

1. **Folder.** Copy a similar block into `src/blocks/<folder>/`: Text or Group for a static block, Custom Code for a small dynamic one.
2. **`block.json`.** Set `name` (`phenix/<slug>`), `title`, `description`, `category`, the grouped attributes, `apiVersion: 3`, `supports` and `editorScript`.
3. **`edit.js`.** Build it from `px-controls` and the option sets; see [Editor Controls](Editor-Controls). Put the main options in the toolbar and the rest in the sidebar.
4. **`index.js`.** Write `save` with `OptionsRenderer`, or `save: () => null` for a dynamic block.
5. **Dynamic blocks only.** Add `index.php` with the render callback only, following the rules above.
6. **Register.** Add `'<folder>' => '<callback>'` (or `null`) to `pds_blocks_list()`.
7. **Build.** Add `preview.jpg`, then run `npm run blocks:build` (this also rebuilds the manifest).
8. **Docs.** Run `npm run docs:ref` and write the usage notes on the new block page. `docs:check` fails without them.
9. **Test.** Use the editor (iframe canvas), the Site Editor and RTL; see [Testing](Testing).
