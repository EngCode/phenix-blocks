# Block attributes

How each attribute is saved and what it writes. The renderer's rules are in `src/blocks/options-map.json` (the first matching rule wins); each block's attributes and defaults are in `src/blocks/<folder>/block.json` and on the docs pages in `docs/blocks/`. When this file and the code disagree, the code is right.

Rule of thumb: an attribute value that is not a number, a URL or a known flag is written as a class name, as it is. So every value below that looks like a class must be one (`references/classes.md`).

## Top-level attributes

| Attribute | Blocks | Writes |
|---|---|---|
| `id` | most | the element `id` |
| `className` | all | the classes as they are |
| `tagName` | Container, Group, Column, Text | the element (`div`, `section`, `header`, `footer`, `main`, `aside`, `article`; Text: set by `type`) |
| `align` | Container, Row, Column, Group, Popup | `"full"` gives `alignfull` in the editor; removed on the front end |
| `isFlexbox` | Container, Group, Column, query blocks | `flexbox` (on the inner element of a Container section) |
| `size` | Container | the size class (`container-xl` …) on the inner element |
| `size` | Column | `col-N`; `"0"` is `col-auto`, `"13"` is `col` |
| `size` | Button | `tiny`, `small`, `normal`, `medium`, `large`, `xlarge` |
| `visibility` | Container, Group, Column | nothing in the HTML; `"users-only"` or `"visitors-only"` hides the block on the front end |
| `metadata` | all | nothing; `metadata.name` names the block in List View, `metadata.bindings` binds Dynamic Values |
| `htmlAttributes` | static blocks | a list of `{"name": "data-x", "value": "y"}`, printed as attributes (names are filtered) |

## Option sets

These objects are shared by most blocks. Screen variants add `-sm`, `-md`, `-lg` or `-xl` to the key.

### `style`

| Key | Value | Writes |
|---|---|---|
| `support` | list of `enable-padding`, `enable-margin`, `enable-radius`, `enable-border`, `enable-position`, `enable-animations`, `enable-display`, `enable-effects`, `enable-marquee` | opens the editor panels; `enable-border` also adds `border-reset` |
| `pdt`, `pdb`, `pds`, `pde` (+ screens) | number, 0–100 in steps of 5 | `pdt-20`; other numbers get CSS from the spacing collector |
| `mt`, `mb`, `ms`, `me` (+ screens) | number, may be negative | `mb-20`, `mt-md--50` |
| `background` | `{"type": "color", "value": "bg-white"}` | the class; a `var(…)` or hex value is written as `background-color` |
| | `{"type": "gradient", "rotate": "bg-grade-45", "value": "bg-grade-primary"}` | both classes |
| | `{"type": "image", "value": "<url>"}` or `"video"` | `px-media` and `data-src`: the image loads lazily and covers the element |
| `bg-size`, `bg-position`, `bg-repeat` | `bgw-100`, `bgh-75`, `bgs-auto`; `bgp-cc`, `bgp-bs` …; `bgr-n` | the class |
| `overly` | `overlay-dark`, `overlay-light`, `overlay-custom` | the class |
| `overly_bg`, `overly_opacity` | like `background`; 0–100 | `--overlay-bg`, `--opacity` |
| `radius`, `radius-direction` | `radius-sm` … `radius-xxl`, `radius-circle`; `radius-top`, `radius-top-start` … | the class |
| `border-top`, `border-bottom`, `border-start`, `border-end` | width in px | `--border-top` (rem) and `border-top-custom` |
| `border-style` | `border-solid`, `border-dashed` | the class |
| `border-color` | `{"type": "color", "value": "border-alpha-10"}` or `var(…)` | the class, or `border-color` |
| `box-shadow` | `bx-shadow-dp-1` … | the class |
| `width_size`, `max_size`, `min_size` (+ screens) | `w-100`, `w-fluid`, `w-max-640`, `w-md-auto` | the class |
| `height_size`, `min_height_size` | `h-100`, `h-100vh`, `h-min-75vh` | the class |
| `position` | `position-rv`, `position-ab`, `position-fx`, `position-st`, `sticky-absolute` | the class; `sticky-absolute` is `data-sticky` (header that sticks on scroll) |
| `pos-top`, `pos-bottom`, `pos-start`, `pos-end` (+ screens) | 0–50 | `pos-top-10` |
| `position-preset` | `pos-center-x`, `pos-center-y`, `pos-center` | the class |
| `z-index` | `z-index-1` … `z-index-10`, `z-index-header`, `z-index-modal` | the class |
| `display` | list: `hidden-md-down`, `hidden-lg-up`, `inline-block`, `display-lg-flex` … | the classes |
| `animation` | `{"name": "fadeInUp", "delay": "300", "duration": "700"}`; `{"group": true}` animates the children one after another | `data-animation`, `data-lazy-group` … |
| `hover-effect` | list: `pds-hvr-scale-05`, `pds-hvr-floating` … | the classes |
| `animated-effect`, `other-effects` | `pds-animate-ringing`; list such as `["flex-shrink-off"]` | the classes |
| `marquee`, `marquee-speed` | `px-marquee`, `px-marquee-reverse`; number | the class, `data-speed` |
| `hasIcon`, `icon`, `icon-large` | Text: `true`, `"fas fa-check"`, `"icon-lg"` | `tx-icon` and the icon classes |
| `isLink`, `url` | Group, Icon Element, Media Element | the element becomes `<a href>` |
| `icon`, `dimensions`, `freeWidth` | Icon Element (see below) | the icon, its size in px |

### `typography`

| Key | Value |
|---|---|
| `size` (+ screens) | `fs-10` … `fs-30`, `h1`–`h6`, `display-h1`–`display-h6`. Per screen the value carries the screen: `"size-md": "fs-md-18"`, `"size-lg": "display-lg-h4"`, `"size-md": "h1-md"` |
| `weight` | `weight-thin`, `weight-xlight`, `weight-light`, `weight-normal`, `weight-medium`, `weight-strong`, `weight-bold`, `weight-xbold`, `weight-black` |
| `color` | `color-primary`, `color-white`, `color-gray`, `color-dark` …, or `var(--wp--preset--color--x)` (inline `color`) |
| `align` (+ screens) | `tx-align-center`, `tx-align-start`, `tx-align-end`, `tx-align-justify`; `"align-md": "tx-align-md-start"` |
| `lineheight` | `lineheight-100`, `-120`, `-130`, `-150`, `-160`, `-170`, `-180` |
| `family` | `primary-font`, `secondary-font`, `style-font` |
| `tx-uppercase`, `tx-capitalize` | the same string: `"tx-uppercase": "tx-uppercase"` |
| `text-shadow` | `tx-shadow-dp-1` … |
| `tx-direction` | `ltr` or `rtl`: one block in the other direction |
| `animated-num` | `px-counter`: counts up to the number in the text |
| `bg-clip-text` | `bg-clip-text`: the background shows through the text |

### `flexbox`

| Key | Value |
|---|---|
| `align` (+ screens) | one string of classes: `"align-center-y align-between"`; per screen `"align-md": "align-md-start-x"` |
| `gpx`, `gpy` (+ screens) | 0–70: `gpx-20`, `gpy-30` (on the inner element). Rows and sliders only: they space the columns or slides, and do nothing on a Group |
| `gpy-fix` | `gpy-fix`: removes the bottom margin `gpy` leaves under the last row |
| `equals` + `cols`, `cols-sm`, `cols-md`, `cols-lg`, `cols-xl` | `"on"` + numbers: `row-cols-3` … (equal columns) |
| `slider` + `cols*` | `true` + slides per view: `px-slider`, `data-items`, `data-md` … |
| `nowrap`, `stacked`, `flow` | `flow-nowrap`, `flow-columns`, `flow-reverse` (+ screens: `flow-md-columns`) |

### `responsive`

Column: `size-sm`, `size-md`, `size-lg`, `size-xl` (same values as `size`). Button: `size-md` … with screen sizes (`medium-md`, `large-lg`).

### `slider` (Row with `flexbox.slider`)

`type` (`slide`, `loop`, `fade`), `speed` and `duration` (ms), `autoplay` (on unless `false`), `controls` (arrows), `pagination` (dots), `center`, `autoWidth`, and `arrow` (the arrow buttons' classes, such as `"btn primary small square radius-circle"`). Each is written as `data-*` in the saved HTML.

### `setting` (Media Element)

`type` (`image`, `video`, `embed`), `src` (URL), `size` (ratio: `1x1`, `4x3`, `16x9`, `21x9`, `9x16` …; `size-md` per screen; empty is no ratio), `embed` (`youtube`, `vimeo`, `video`), `controls`, `autoplay`, `muted`, `loop`, `lazyloading`.

## Blocks

| Block | Use it for | Key attributes |
|---|---|---|
| `phenix/container` | a page section | `size`, `isSection`, `align`, `tagName`, `isFlexbox`, `flexbox`, `style`, `typography` |
| `phenix/row` | grid or slider | `flexbox`, `slider`, `style` |
| `phenix/column` | grid cell or slide | `size`, `responsive`, `isFlexbox`, `flexbox` |
| `phenix/group` | wrapper, card, flex row | `tagName`, `isFlexbox`, `flexbox`, `style` (`isLink`, `url`) |
| `phenix/text` | heading, paragraph, list | `type` (`paragraph`, `headline` with `tagName` `h1`–`h6`, `list`, `list-numbers`, `list-custom`, `span`), `content` (HTML: links and `<strong>` are fine; a list's content is `<li>` items) |
| `phenix/text-list-item` | an item of a `list-custom` Text | `content`, `style.hasIcon`, `style.icon` |
| `phenix/button` | buttons and links | `label`, `type` (`btn`, `btn btn-icon`, `btn square`; add `tooltip-bottom` for a tooltip from the label), `icon`, `iconEnd`, `size`, `outline: "outline"`, `isLink`, `url`, `inNewTab`, `data_modal`, `data_id`, `isLightBox`, `lightbox_type`. The colour is `style.background`: `bg-primary` writes `btn primary` |
| `phenix/icon-element` | an icon or a small image | `type: "font"` with `style.icon: "fas fa-star"`, or `type: "custom"` with `style.icon: "<image url>"`; `style.dimensions` (px, width and height), `style.freeWidth` (keep the image's width) |
| `phenix/media-element` | image, video, embed | `setting`, `style` (`radius`, `isLink` + `url`), `isLightBox`; `style["inner-blocks"]: true` lets it hold blocks (text on an image) |
| `phenix/logo` | site logo | `logo`, `logo_id`, `size` (height in px), `site_title`, `site_link`, `responsive` + `fevicon` (a small logo on mobile) |
| `phenix/navigation` | menus (dynamic) | `menu_type` (`classic`, `taxonomies`, `posts`, `custom`), `menu_id` (menu location, or taxonomy or post type), `direction` (`vertical`, `flexbox`), `responsive`, `mobile_mode`, `effect`, `hover`, `typography`, `style.padding` (item padding) |
| `phenix/menu-item` | an item of a Custom Items menu | `label`, `url`, `icon`, `inNewTab`, `submenu` |
| `phenix/popup` | modal | `id`, `setting` (`hash_url`: open from `#id` in the URL; `onload`; `showon`: open when the element with that ID scrolls into view; `timeout`: delay in ms), `flexbox` |
| `phenix/accordion` > `phenix/accordion-item` | questions and answers, one item open at a time | Accordion: `setting` (`design`: `boxed`, `lined`, `plain`; `icon`: `fas fa-plus`, `fas fa-chevron-down` … or `""`; `size`: `fs-16`; `weight`: `weight-medium`; `tagName`: `h3`; `hover`; `grid`: true for a row of item columns; `item`, `item-md` …: column sizes as in Tabs, default 12; `gap`), `style`. Item: `title` (HTML), `open`; its content is its inner blocks. Copy the Accordion's design keys into each item's `design` (the editor does this; `save()` reads `design`) |
| `phenix/tabs` > `phenix/tab-panel` | panels behind a row of buttons | Tabs: `setting` (`active`: index shown first; `hash`; `grid`: true for a row with the buttons and panels as columns; `stacked`: buttons in a column (with `grid`, vertical tabs); `nav`, `nav-md` … and `panels`, `panels-md` …: column sizes `"12"`, `"3"`, `"auto"`, `"fill"` (defaults 12, then 3 and 9 from `md`); `gap`: `gpx-20`; `color`: `primary` …; `shape`: `radius-md`, `radius-height`, `radius-none`; `size`: `small` …; `align`: `""`, `align-center-x`, `align-end-x`), `tabs`: `[{"id": "tab-design", "title": "Design"}]`, one per panel in order. Panel: `title`, `panelId` (the same id), `isActive` (true on the panel shown first only); content in inner blocks |
| `phenix/progress` | progress bar, circle or radial meter | `setting` (`type`: `bar`, `circle`, `radial`; `value`: 0–100; `color`: `primary`, `secondary`, `success`, `danger`, `warning`, `info`, `dark`, `gray`; `label`: `value`, `text` or `none`; `text`; `size`: px) |
| `phenix/timer` | countdown or stopwatch | `setting` (`type`: `countdown` or `stopwatch`; `date`: `YYYY-MM-DD`; `time`: `hh:mm` (countdown) or `hh:mm:ss` / `mm:ss` / `ss` (stopwatch); `message`; `labels`; `boxed`; `size`: `fs-30`; `weight`; `align`: `align-center-x` …) |
| `phenix/custom-code` | HTML, CSS, JS or a shortcode (dynamic) | `type` (`html`, `css`, `javascript`, `shortcode`), `code`, `print_in` |
| `phenix/page-head`, `phenix/breadcrumb` | page title and breadcrumb (dynamic) | `mode`; the Breadcrumb's own options are in `setting` |
| query blocks, Card, Theme Part | dynamic data | see `dynamic.md` |

`phenix/logical-block` (Logic Content) and `phenix/user-template` are kept for old content: use the `visibility` attribute and the Card block instead.
