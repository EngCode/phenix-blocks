---
name: phenix-blocks
description: Build WordPress pages, patterns and templates with Phenix Blocks (the phenix/* blocks) and the Phenix design system. Use it whenever you write or change block markup that uses phenix/ blocks, a Phenix theme's templates, parts or patterns, or pick Phenix utility classes, so the result opens in the editor without "invalid content" and looks right on the front end in LTR and RTL.
---

# Building with Phenix Blocks

Phenix Blocks is a WordPress plugin. It provides a utility-first CSS framework (`phenix.css`), 23 blocks in the `phenix/` namespace and a front-end script (`window.Phenix`). Each block option is saved as an attribute, and a shared renderer turns attributes into Phenix classes. The plugin is the engine and the theme is the paint: the theme supplies colours, fonts and template files.

This skill was built from the plugin's code and from the maintainer's own sites: about 4,300 Phenix sections in pages, posts, templates and parts on 30 sites, grouped by structure and counted. The examples are the structures he uses most, with the text, links and media replaced by placeholders. Every example here passes the block validator and renders on the front end.

Files in this skill:

- `references/attributes.md`: the attribute grammar of every block. Read it before you set an attribute you haven't used.
- `references/classes.md`: every class Phenix CSS defines, generated from the stylesheets.
- `references/dynamic.md`: Posts Query, Taxonomies, Users Query, Card, Dynamic Values, Theme Part and Custom Code.
- `examples/*.json`: 30 checked sections. Start from the closest one:
  - **Page sections:** 01 split media, 03 feature grid, 04 hero image, 08 stats counters, 09 testimonials slider, 10 FAQ accordion, 15 cards grid, 17 image beside steps, 21 icon features (Arabic), 24 stats with icons, 26 hero with buttons and image, 28 heading and card grid, 30 panel and image.
  - **Calls to action:** 05 band, 22 centred (Arabic), 23 text and button in a row, 25 service intro (Arabic), 29 two buttons (Arabic).
  - **Dynamic:** 02 heading and posts grid, 12 taxonomies grid, 13 page head.
  - **Site parts and templates:** 06 header, 07 footer, 11 popup form, 16 and 19 the 404 page (Arabic and English).
  - **Content:** 14 Arabic split, 18 project details with sidebar (Arabic), 20 gallery slider (Arabic), 27 article.
- `scripts/check.mjs`: serializes and checks block trees or markup. `scripts/build-classes.mjs` rebuilds `classes.md`.
- Sections 9 and 10: building a whole site through the Phenix abilities (MCP), and the design rules to check it against.

## 1. The workflow: never hand-write saved HTML

Phenix layout blocks are **static**. The editor rebuilds each block's HTML from its attributes and compares it with the saved HTML. A single difference, such as a class in another order or a missing space, makes the editor show "This block contains unexpected or invalid content". So write attributes and let the blocks' own `save()` write the HTML.

1. **Plan the page as sections.** Each section is one `phenix/container`. Pick the closest file in `examples/`.
2. **Write a block tree as JSON.** Use the same shape the examples use: `{ "name", "attributes", "innerBlocks" }`. A file can hold one block or a list.
3. **Check it** from the plugin folder. Start the test site once with `npm run test:server` (WordPress Playground on port 9400), then run:
   ```
   node skills/phenix-blocks/scripts/check.mjs my-page.json --out build/
   ```
   The script serializes the tree with the real `save()` (`npm run blocks:serialize`), parses it again in the editor, and reports four kinds of problem: invalid blocks, attributes the block doesn't have, classes no Phenix stylesheet defines, and Font Awesome icons missing from the free fonts. Add `--css path/to/theme.css` when the theme defines classes you use. Fix every problem it reports.
4. **Use the markup** it wrote to `build/my-page.html`: post content, a block theme's `templates/` and `parts/`, or a pattern file.
5. **Look at it on the front end**, in LTR and in RTL (an Arabic site, or `dir="rtl"`), at mobile and desktop widths. Phenix entrance animations start when an element scrolls into view, so scroll the page before a full-page screenshot.

To check markup that already exists (a theme's `parts/header.html`, for example), pass the `.html` file to `check.mjs`. With no test site, `npm run blocks:validate -- file.html --offline` checks the attributes only, not the HTML.

Dynamic blocks (Posts Query, Taxonomies, Dynamic Menu, Page Head, Breadcrumb, Theme Part, Custom Code, Card) render in PHP on each request. Their saved content is the block comment plus inner blocks, so the serializer handles them too.

## 2. How a page is built

```
phenix/container    one per section: background, padding, max width
└── phenix/row      12-column flex grid, or a slider
    └── phenix/column   width per screen
        └── phenix/group    flex box or a card: icon + text, buttons, card content
            └── phenix/text, phenix/button, phenix/icon-element, phenix/media-element …
```

On the maintainer's sites, 222 sections on 22 of 23 sites are this exact shape (Container > Row > two Columns). The next most common are a section head (a Group with two Texts) followed by a Posts Query or a Row of cards.

### Container

- `size`: `container` (1200px), `container-xl` (1400px on wide screens; the maintainer's default, 878 of 1118 uses), `container-md`, `container-sm`, `container-fluid` (full width). An empty size means no width limit.
- `isSection: true` writes two elements. The outer element takes the section's background, padding and borders across the whole width; an inner `<div>` takes the size and the layout classes. Use it for every page section.
- `align: "full"` (as every section on the maintainer's sites does) lets the section span the editor canvas. The plugin removes `alignfull` from every Phenix block on the front end (`pds_blocks_front_alignfull()`), so a Phenix section takes its width from the Container, not from the theme's alignment rules.
- `tagName`: `div` (default), `section`, `header`, `footer`, `main`, `aside`, `article`.
- `isFlexbox: true` makes the inner element a flex box, so `flexbox.align` places the content (a header row: logo, menu, buttons).

**Full width in a theme.** A Phenix section is full width because its parent doesn't limit it. That holds in Phenix themes: the optimizer option **Remove Core Layout Styles** (on by default) stops WordPress from adding its constrained-layout CSS. A theme that keeps the core layouts with `add_theme_support('pds-core-layout')` (Phenix Starter does) limits every child of a constrained Group or Post Content to the content width. In such a theme, put Phenix sections where the layout is `default`, not `constrained`. Don't add CSS that strips `alignfull` or widens blocks to fight this.

### Row and Column

- A Row is `row`: flex, wrapping, with a 30px gutter by default. Gaps: `flexbox.gpx` / `flexbox.gpy` (0–70; `gpy: 30` is the maintainer's default between wrapped rows). They space only a Row's columns and a slider's slides: on a flex Group they do nothing. Space the children of a Group (buttons side by side, an avatar and its name) with margins on the children: `style.me: 15` (and `mb: 15` where they wrap) on each one but the last.
- **Column widths:** `size` is the mobile width, `responsive.size-sm|md|lg|xl` the width from that screen up. Values: `"1"`–`"12"` (twelfths, `col-6`), `"0"` (as wide as its content, `col-auto`; the default), `"13"` (fill the remaining space, `col`). Typical: `"size": "12", "responsive": {"size-lg": "6"}`.
- **Equal columns:** `flexbox.equals: "on"` with `flexbox.cols`, `cols-md`, `cols-lg`, `cols-xl` (`row-cols-*`). The columns then need no size. Use it for card grids.
- **Slider:** `flexbox.slider: true` with `flexbox.cols*` as slides per view, and `slider.*` for the carousel (`type`: `slide`, `loop`, `fade`; `speed`, `duration`, `controls`, `pagination`, `autoplay`). Each Column is a slide. See `examples/09-testimonials-slider.json`.
- `flexbox.align`: one string of classes, such as `"align-center-y align-between"`. Per screen: `flexbox.align-md: "align-md-start-x"`.

### Group

A plain wrapper, or a flex box with `isFlexbox: true` and `flexbox.*`. Use it for cards, button rows, icon + text pairs and section heads. It becomes a link with `style.isLink: true` and `style.url`.

### Breakpoints and the spacing scale

| Screen | Key | From |
|---|---|---|
| Mobile | (none) | 0 |
| Small | `sm` | 500px |
| Tablet | `md` | 768px |
| Desktop | `lg` | 1200px |
| Wide | `xl` | 1400px |

Write the mobile value first, then larger screens only where they change. Padding, margin and gaps have classes for 0–100 in steps of 5. Another value (`pdt: 17`, `mt-md: -50`) still works: the spacing collector prints its CSS on the front end. Prefer the scale.

## 3. Attributes become classes

Most attributes are objects: `style`, `typography`, `flexbox`, `responsive`, `slider` and `setting`. For each sub-key the renderer writes a class, a `data-*` attribute or an inline style. **For most sub-keys the value is written as a class name as it is.** This has three consequences:

- A value must be a real class: `"typography": {"size": "fs-18"}`, not `18`. Check `references/classes.md`.
- A sub-key the renderer doesn't know still writes its value as a class: `"style": {"pdy": 20}` writes the class `20`. Use only the keys in `references/attributes.md`.
- A colour is either a Phenix class (`bg-primary`, `color-white`) or a CSS value (`var(--wp--preset--color--primary)`), which becomes an inline style.

The sub-keys used most, with the values the maintainer uses most:

| Attribute | Example | Writes |
|---|---|---|
| `style.pdt`, `pdb`, `pds`, `pde` (+ `-md`, `-lg`, `-xl`) | `"pdt": 50, "pdt-md": 100` | `pdt-50 pdt-md-100` |
| `style.mt`, `mb`, `ms`, `me` (+ breakpoints) | `"mb": 20` | `mb-20` |
| `style.background` | `{"type": "color", "value": "bg-white"}` | `bg-white` |
| | `{"type": "gradient", "rotate": "bg-grade-45", "value": "bg-grade-primary-secondary"}` | both classes |
| | `{"type": "image", "value": "https://…"}` | `px-media` + `data-src` (lazy) |
| `style.radius` | `"radius-lg"` | `radius-lg` |
| `style.support` | `["enable-padding", "enable-margin"]` | nothing: it only opens editor panels, except `enable-border`, which adds `border-reset` |
| `style.animation` | `{"name": "fadeInUp", "delay": "300"}` | `data-animation` (on scroll) |
| `typography.size` (+ `size-md` …) | `"fs-16"`, `"display-h5"`, `"size-lg": "display-lg-h4"` | the class |
| `typography.weight`, `color`, `align`, `lineheight` | `"weight-bold"`, `"color-primary"`, `"tx-align-center"` | the class |
| `flexbox.align`, `gpx`, `gpy` | `"align-center-y align-between"`, `30` | the classes |
| `responsive.size-md` (Column) | `"6"` | `col-md-6` |

Set `style.support` to the panels you use, as the editor does (`enable-padding`, `enable-margin`, `enable-radius`, `enable-border`, `enable-position`, `enable-animations`, `enable-display`, `enable-effects`, `enable-marquee`). It keeps the block editable in the same panels later.

`className` adds classes as they are. Use it for classes that no attribute writes (`mgx-auto`, `overflow-hidden`, component hooks such as `px-accordion`), and for the theme's own classes.

## 4. Design tokens

- **Colours** come from the theme. Phenix reads the `theme.json` colour presets `primary`, `primary-hvr`, `primary-dark`, `primary-txt`, `primary-offwhite`, the same five for `secondary`, and `background`, `text`, `info`, `gray`, `dark`, `links`, `success`, `danger`, `warning`, `disable` (`src/sass/integration/_wp-themes.scss`). Use the classes built on them: `color-primary`, `bg-primary`, `bg-primary-dark`, `bg-offwhite-primary`, `bg-grade-primary`. Don't hard-code hex values in blocks: a theme change would miss them.
- **Surfaces:** `bg-white`, `bg-component-lvl-1|2|3` (light greys that follow the theme), `bg-dark`, `bg-alpha-05` … `bg-alpha-75` (dark transparent layers).
- **Type scale:** `fs-10` … `fs-30` for body text and small headings, `h1`–`h6` and `display-h1`–`display-h6` for large titles. Weights `weight-light` … `weight-black`. Fonts `primary-font`, `secondary-font`, `style-font`.
- **Radius:** `radius-sm`, `radius-md`, `radius-lg`, `radius-xl`, `radius-xxl`, `radius-circle`, `radius-height` (a pill on buttons, which set `--height`). Shadows `bx-shadow-dp-1` … `dp-5`, `bx-shadow-gls-dp-*`.
- **Icons:** Font Awesome classes. New sites load **Font Awesome 6 Free** (the free set only, even when a Pro option was saved). In the free fonts `far` (regular) has about 200 icons and `fas` (solid) has all of them, so `far fa-phone` shows an empty box. Use `fas` unless the name is in `assets/json/fa6-regular.json`; `check.mjs` reports these.

The maintainer's usual choices, as defaults when a design doesn't say otherwise:

- Section: `container-xl`, `pdt`/`pdb` 50 on mobile and 100 from `md`.
- Section head: centred Group, `mb: 50`; a small uppercase line (`fs-14`, `weight-bold`, `color-primary`, `tx-uppercase`) over an `h2` (`fs-24`, `size-lg: display-lg-h5`, `weight-bold`).
- Cards: `bg-white`, `radius-lg` or `radius-xl`, padding 20–30, a 1px `border-alpha-10` border or `bx-shadow-dp-1`, `height_size: h-100` so the cards in a row are the same height.
- Text: `mb` 10–30 between blocks; `fs-14`–`fs-16` for body text; `lineheight-150` for paragraphs.
- Buttons: `size: small` or `normal`, `radius-md` or `radius-sm`, colour from `style.background` (`bg-primary` gives `btn primary`).
- Animations: `fadeInUp` on text, `fadeInStart` / `fadeInEnd` on side content.

## 5. RTL

Phenix builds the same classes twice; on an RTL site the plugin loads `phenix-rtl.css` instead of `phenix.css`. Markup does not change between languages. To make that work:

- Use start/end, never left/right: `ms`/`me`, `pds`/`pde`, `tx-align-start`/`tx-align-end`, `pos-start`/`pos-end`, `radius-top-start`, animations `fadeInStart`/`fadeInEnd` (the script picks Left or Right from the page direction).
- `tx-align-left`, `tx-align-right` and `fadeInLeft`/`fadeInRight` stay physical. Use them only when the side must not flip.
- Phone numbers, code and Latin brand names in Arabic text: `typography.tx-direction: "ltr"` on that block.
- Directional icons don't flip by themselves: an arrow that means "next" is `fa-arrow-left` on an Arabic page.
- Arabic needs more line height: `lineheight-150` to `lineheight-170` for paragraphs.

See `examples/14-arabic-split.json`.

## 6. Dynamic data

- **Posts Query** (`phenix/query`) > Row > **Card** > Column > Group > blocks. The Card repeats for each post. Bind its blocks to the post with `metadata.bindings` and the `phenix/data` source: `{"content": {"source": "phenix/data", "args": {"key": "title"}}}`. Or set the query's `template_part` to a theme card (`cards/blog`) and leave the Card empty.
- **Taxonomies** (`phenix/taxonomies`) and **Users Query** (`phenix/users-query`) work the same way, for terms and users.
- **Dynamic Values** also work outside a query: a Text bound to `page_title` in a template shows the title of the page being viewed.
- **Theme Part** (`phenix/theme-part`, `part_name`) prints a PHP file from the theme's `template-parts/`.

Fields, query keys and the rules are in `references/dynamic.md`. See `examples/02-heading-posts-grid.json` and `examples/12-taxonomies-grid.json`.

## 7. Interactive parts

All of these use the Phenix front-end script. Keep using it; don't add another library or the Interactivity API for these.

| Part | How |
|---|---|
| Popup | `phenix/popup` with an `id`; a Button with `data_modal` set to that id opens it; a Button with the class `modal-close` inside closes it. `examples/11-popup-form.json` |
| Mobile menu | `phenix/navigation` with `menu_id` (a menu location) and `responsive: true`, and a Button with `data_id` set to the same `menu_id`. `examples/06-header.json` |
| Accordion | `phenix/accordion` (`hover: true` opens on hover; `layout: "grid"` with each item in a `phenix/column`) holding `phenix/accordion-item` blocks (Group styling; `open: true` on the one open on load), each with one `phenix/accordion-trigger` (`content`, `tagName`, Text styling; `style.hasIcon` and `style.icon: "fas fa-plus"`) and one `phenix/accordion-content` (Group styling, any blocks). Give the trigger and the content the same `open` as their item. See `examples/10-faq-accordion.json` |
| Slider | a Row with `flexbox.slider: true`. `examples/09-testimonials-slider.json` |
| Counter | `typography.animated-num: "px-counter"` on a Text whose content is a number; a suffix such as `+` or `%` is kept. `examples/08-stats-counters.json` |
| Lightbox | a Button with `isLink`, `isLightBox: true`, `lightbox_type` (`image`, `video`, `embed`) and `url` |
| Tabs | `phenix/tabs` (`layout: "side"` for vertical tabs; optional `htmlAttributes` `data-active`, `data-hash`) holding `phenix/tabs-navigation` (`isFlexbox: true`) of `phenix/tab-button` blocks (`label`, `url: "#panel-id"`, Button styling, `states.hover` / `states.active` colors) and `phenix/tabs-panels` of `phenix/tab-panel` blocks (`id: "panel-id"`, `isActive: true` on the first). The editor fixes ids and links, but write them matching |
| Progress | `phenix/progress` with `setting.type` (`bar`, `circle`, `radial`) and `setting.value` |
| Countdown | `phenix/timer` (`type`: `countdown` or `stopwatch`, `date` `YYYY-MM-DD`, `time`, `message`) holding `phenix/timer-unit` blocks (Group styling), each with a `phenix/timer-number` (`unit`: `days`, `hours`, `minutes` or `seconds`; Text styling) and a `phenix/timer-label` (`content`, Text styling). A stopwatch has only the units of its time format |
| Language switcher | `phenix/languages` (`layout`: `dropdown` or empty for a list; `languages`: `{}` for Polylang, WPML or TranslatePress, or `{source: "custom", custom: [{name, code, url}]}`) holding a `phenix/language-button` (dropdown only) and a `phenix/language-list` with one `phenix/language-link`, repeated per language. Button and link: `show` (`name`, `code`, `none`), `flag`, Button styling |
| Google map | `phenix/map` holding a `phenix/map-view` (`address`, `zoom`, `mapType: "satellite"`, `ratio`) and optional `phenix/map-location` blocks (`address`, Group styling, any blocks) that move the map when clicked. Rows and columns can sit between |

## 8. Mistakes to avoid

These came up while building and checking this skill. `check.mjs` catches the first five.

1. **Writing the HTML by hand, or copying it from an old page.** Old pages were saved by older renderers (they have classes such as `dimensions-75` that today's renderer no longer writes). Copy the block comment's attributes, then serialize.
2. **Classes that don't exist.** `mx-auto` is not Phenix; centring a block is `mgx-auto`. `bgs-cover` doesn't exist; an image background already covers. `className` and attribute values are written as they are, so a typo is silent. Values are whole class names: `weight-bold`, `display-h3`, not `bold` or `h3`.
3. **Unknown sub-keys.** `"style": {"pdy": 20}` writes a class named `20`. Use `pdt` and `pdb`. Spacing keys sit directly in `style` (`"style": {"pdt": 50, "mb": 30}`), not in a nested object.
4. **Attributes the block doesn't have.** `flexbox` on a Breadcrumb is saved and ignored.
5. **`far` icons that the free font lacks** (`far fa-phone`, `far fa-bars`, `far fa-arrow-right`): they show an empty box.
6. **A Media Element ratio inside a flex row** is measured against the row, so a small "1x1" avatar becomes a tall oval. For a small round image use an Icon Element with `type: "custom"`, `style.icon` set to the image URL, and `style.dimensions`.
7. **Fighting `alignfull`.** Don't add CSS or scripts that remove it or widen blocks; see "Full width in a theme" above.
8. **Replacing Phenix parts.** Menus, popups, sliders, accordions and animations run on the Phenix script. Don't switch them to core blocks, another library or the Interactivity API.
9. **Hard-coded colours, left/right classes and px values** where a token, a start/end class or the spacing scale exists.
10. **A Posts Query without a Card.** Since 2.0 the query renders its inner blocks: Row > Card > (Column > …). A query with no inner blocks falls back to the old PHP render.
11. **Gaps on a Group.** `flexbox.gpx` / `gpy` on a Group leave its buttons touching: those classes space Row columns only. Put `me` / `mb` margins on the children.

## 9. Building a whole site with the Phenix abilities

On a site with Phenix Blocks 1.9.0 or later and WordPress 6.9 or later, the plugin registers abilities in the `pds-blocks/` namespace. The MCP Adapter plugin lists them as MCP tools, and WP-CLI runs them with `wp_get_ability('pds-blocks/…')->execute([...])` after `wp_set_current_user()`. A site is finished when a visitor sees only the business: its pages, its menu, its logo, its home page at the site address. Work in this order:

1. **Read the site.** `get-site` gives the title, the front page, the permalinks, the menu locations and the Navigation blocks in the theme's header and footer (with the menu each one shows). `list-templates` gives the theme's templates and what each one prints: a page whose template has `prints_title: true` already shows the page title and breadcrumb, so don't start that page with a title section. `get-design-tokens`, `list-patterns` and `list-data` give the rest.
2. **Plan** the pages and the sections of each (see section 10) before writing anything.
3. **Images.** `upload-media` adds images from a public URL or from base64 data (an image you made, such as a logo); use the returned `url` in Media Element and background attributes, and the `id` for the logo and featured images. Pattern placeholder illustrations are for the editor, not for a finished site.
4. **Pages.** Take each pattern's markup (`list-patterns` with a name), replace the texts, icons and image URLs, and save with `create-content` (`check-markup` runs first; nothing is saved with errors). Change only text between tags and the matching attribute values, the same string in both places. Publish with `status: "publish"`.
5. **Data.** Post types, taxonomies and field groups with the `create-*` abilities, then entries with `create-content` and their `fields`.
6. **Finish the site.** `update-site-settings`: the home page as `front_page`, `permalinks: "post-name"`, the title, tagline and logo. `set-menu` with the pages, at the location the header's Navigation block shows (its `menu_id`). Then the theme's parts: read the header and footer with `list-templates` (`name`), replace the demo logo, links, buttons and text with the business's own, and save with `update-template`.
7. **Fix, don't duplicate.** `list-content` finds a page and its markup; `update-content` changes it in place; `trash-content` removes what isn't needed.
8. **Check** every page in the editor (no invalid blocks) and on the front end at phone and desktop widths, scrolling before a full-page screenshot. Compare the screenshots with section 10.

## 10. Design judgement

Valid markup is not a good page. These rules come from reviewing agent-built sites:

- **One main action.** Decide what a visitor should do (book, call, buy, ask for a quote). The hero's first button, every call to action and the header button lead to it.
- **Section order on a home page:** hero, then why choose us (benefits), the offer (services or products), proof (numbers, testimonials), then a call to action. Five to seven sections. Inner pages are shorter, two to four sections, and start under the theme's page title.
- **Use a section once.** Don't repeat the same numbers or the same cards on two pages; each page says something the others don't. The call to action band is the only section that repeats.
- **Alternate surfaces.** Neighbouring sections need different backgrounds (white, an off-white tint, then a colour band) so they read as separate. Never put two colour bands next to each other.
- **Match icons to their words.** After changing texts, read each card's icon with its title: a child-friendly card gets a child icon, not a tooth. Keep one icon style (all `fas`) in a section.
- **Even cards.** Cards in a row get texts of similar length (a title of two to four words, one or two sentences) so their heights match.
- **Counters count whole numbers.** A `px-counter` Text animates the digits, keeping a suffix (`3000+`, `97%`, `24h`). Decimals, slashes and spaces break it (`4.9/5` shows wrong).
- **Real content only.** No placeholder images, sample links ("Download", "Starter Theme"), lorem text or another language's demo text left in the header, footer or pages. Contact details are the business's own.
- **Headlines short.** Up to eight words for a heading, one or two sentences under it. Buttons say the action ("Book a visit"), not "Learn more" everywhere.
- **Contrast.** White text on colour bands and dark images; grey text only on white or light surfaces.
