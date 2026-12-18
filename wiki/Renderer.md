# Renderer

Block options are saved as attributes, and the renderer turns them into Phenix classes, `data-*` attributes and a few inline styles. There are two implementations of the same idea:

| Where | Function | File |
|---|---|---|
| Static blocks (editor preview and `save()`) | `window.PhenixBlocks.OptionsRenderer({ attributes, blockProps, isSave, hasColors, isColumn, isGrid })` | `src/blocks/pds-helpers.js` |
| Deprecated `save()` of static blocks (older markup, PB-269) | `OptionsRenderer({ …, legacy: '1.3.0' })`, handed to `PhenixBlocks.LegacyRenderers['1.3.0']` (one entry per released renderer from 1.0.0) | `src/blocks/pds-legacy-renderers.js` (built by `scripts/legacy/build-legacy-saves.mjs`) |
| Dynamic blocks (PHP render callbacks) | `pds_blocks_options_render($block_attributes, $slider_attrs, $grid_classes)` | `src/blocks/blocks.php` |

The JavaScript renderer reads its rules from **`src/blocks/options-map.json`** (PB-266). The PHP renderer is frozen: bug fixes only, no new options, until the dynamic blocks move to native blocks (PB-111, PB-210). A new option is added to the map, and only reaches dynamic blocks if it is also added to the PHP code. Changing the matching rules is an architectural decision: ask the maintainer first.

Navigation and Page Head have their own loops in their `index.php` instead of the PHP renderer.

## JavaScript: `OptionsRenderer`

```js
const renderProps = PhenixBlocks.OptionsRenderer({
    attributes,                          // the block's attributes
    blockProps: useBlockProps.save(),    // or useBlockProps() in edit
    isSave: true,                        // save() output (slider attributes, links)
    hasColors: true,                     // buttons: bg-primary → "primary"
    isColumn: false, isGrid: false,      // column sizes / grid wrapper
});
// renderProps.blockProps: className, id, data-*, style for the element
// renderProps.container.className: the layout classes for the inner wrapper
```

### The options map

`src/blocks/options-map.json` is printed into the editor as `window.pdsOptionsMap`, before `pds-helpers.js` (`pds_blocks_register_editor_helpers()` in `src/blocks/blocks.php`). `OptionsRenderer` loops over the attributes and, for each one, uses the first rule that matches:

| Section | Applies to | Example rule |
|---|---|---|
| `skip` | attribute names and values that never render | `tagName`, `name-*`, the values `null`, `on`, `undefined` |
| `values` | top-level strings and numbers | `{ "name": "data_modal", "to": "attr", "attr": "data-modal" }` |
| `booleans` | top-level `true` values | `{ "name": "iconEnd", "to": "class", "class": "btn-icon-end" }` |
| `objects` | each sub-key of `style`, `typography`, `responsive`, `flexbox`, `slider`, `setting` … | `{ "subPrefix": ["mt", "mb", "ms", "me"], "to": "prefixed-class", "scale": "spacing", "collector": true }` |
| `after` | rules that run after the `objects` match unless it stopped | the media `setting` rule (it runs twice today: a known issue) |

- **Matching:** `name` and `option` (the attribute), `sub` (one key or a list), `subPrefix`, `subIncludes`, `subExcludes`, `subPartOf`, `valueKind: "structured"` (objects, arrays and booleans), `isArray`, `hasValue` (`value.value` is set), `valueEquals`, `valueIncludes`, `typeEquals` (the block's `type` attribute) and `flag` (`isColumn`, `isGrid`, `isSave`, `hasColors`).
- **Output (`to`):** `attr` (with `value` or the option's value, and `addClass`), `class`, `classes` (the value as class names), `container-class`, `container-classes`, `prefixed-class` (`<sub-key>-<value>`, with `skipBelow`), `prefixed-container-class`, `column-size`, `css` (with `suffix`), `color` (a class, or the CSS property for `var(…)` values), `skip` (stop, and skip the `after` rules), `none`, and `handler`.
- **Handlers** are the cases a rule can't describe, written in `OptionsRenderer`: `htmlAttribute` (the custom HTML attributes list, PB-196: `save()` only, each name checked by `PhenixBlocks.htmlAttributeAllowed()`), `buttonIcon`, `buttonType`, `lightbox`, `flexboxColumns`, `slider`, `background`, `overlayBackground`, `animation`, `support`, `mediaSetting`, `borderWidth`, `fallback` (the value as classes, on the container for grid layouts).
- `scale` and `collector` mark the rules whose values off the scale get CSS from the spacing collector; the schema (PB-267) reads them too.

The rules keep today's output exactly, known issues included: `npm run test:renderer` checks 672 cases (save and editor), so a change to the map that changes any class fails until `tests/renderer/cases.json` is updated on purpose.

### The attribute schema

`assets/json/block-schemas.json` is a JSON Schema (draft-07) for the 90 object attributes that `block.json` only types as `object` (PB-267). `npm run docs:ref` builds it from the map (`scripts/docs/block-schemas.mjs`), and `npm run docs:check` fails when it is out of date or rejects an attribute of the saved-block fixtures.

- `definitions` has one entry per option set the renderer reads (`schema.optionSets` in the map: `style`, `typography`, `responsive`, `flexbox`, `slider`, `setting`). A rule's `schema` types its `sub`-key, or every sub-key matching its `pattern`; `"number"` means a number or a numeric string (an empty string is allowed). Rules with a `flag` are left out, because they only apply to one kind of block.
- Any other sub-key of an option set may be a string, number, boolean or list (the class names the fallback rule prints), so values sites already have are not rejected.
- `blocks` lists each Phenix block's object attributes: a `$ref` to a definition, or `{ "type": "object" }` for the rest (`query`, `part_options`, `metadata` …).
- It is kept outside `block.json` (decision D5): WordPress checks `block.json` schemas when it renders dynamic blocks, and a mistake there would drop saved values.

On 2 December 2026 the schema accepted all 52,244 Phenix blocks saved on the local network. A new rule in the map with a `schema` should be checked the same way before release.

What the rules do today:

**Scalars (string or number)**
- `id` becomes the element `id`.
- `size` on a column becomes `col-N`, or `col-auto` for 0.
- `data_modal` becomes `data-modal`.
- `data_id` adds `menu-toggle` and becomes `data-id`.
- `icon` and `type` are button helpers.
- Any other value is added as classes on the container.
- `tagName`, `className`, `align`, `metadata`, `content`, `lightbox_type`, `url`, `label` and `name-*` are skipped.

**Booleans**
- `isFlexbox` adds `flexbox`.
- `inNewTab` adds `target="_blank"`; `isLink` adds `rel="noopener"`.
- `iconEnd` adds `btn-icon-end`; `iconLabel` adds `labeled`.
- `isLightBox` adds `px-lightbox` and `data-media`.

**Objects** (`style`, `typography`, `responsive`, `flexbox`, `slider`, `setting`): each sub-key is handled on its own.

| Sub-key | Output |
|---|---|
| `pdt`, `pds`, `pde`, `pdb`, `mt`, `ms`, `me`, `mb` (+ `-md` …) | `pdt-20`, `mt-md--15` … (values off the scale get CSS from the spacing collector) |
| `pos-top` … | `pos-top-20` … |
| `gpx`, `gpy` (+ breakpoint) | on the container: `gpx-20` |
| `border-top` … widths | the `--border-top` variable (in rem) plus `border-top-custom`, and `border-solid` if no style is set |
| `background` | a class (`bg-primary`), a custom `background-color` / `background-image`, or `px-media` + `data-src` for images and videos |
| `overly_bg`, `overly_opacity` | `--overlay-bg`, `--opacity` |
| `border-color`, `icon-color` | a class, or `borderColor` / `--icon-color` for custom colours |
| `animation` | `data-animation`, `data-lazy-group`, `data-flow` and `data-<key>` |
| `support` | `enable-*` values only switch editor panels; `enable-border` also adds `border-reset`; other values are added as classes |
| `position: sticky-absolute` | `data-sticky="sticky-absolute"` |
| `marquee-speed` | `data-speed` |
| `setting.*size*` | `ratio-*` class; other `setting` keys become `data-*` |
| `flexbox.cols*` | slider: `data-items`, `data-md` …; equal columns: `row-cols-N` |
| `slider.*` | `data-*` on the container, in `save()` only |
| anything else | the value is added as classes (`true`, `false`, `on`, `null`, `undefined` and URLs are ignored) |

## PHP: `pds_blocks_options_render()` (deprecated)

Deprecated in 2.0.0-alpha.2 and removed in 2.0.0 (PB-111). No current block uses it: blocks save their classes with `OptionsRenderer`. It runs only as the fallback for Posts Query and Taxonomies saved before PB-504/PB-505 and Breadcrumbs saved without their wrapper, which call it with `$internal = true` (no notice). Any other call raises `_deprecated_function()`. **Design System → Block Migration** (`admin/modules/block-migration.php`, `admin/block-migration.js`) converts those blocks with their own deprecations and saves them through the REST API; see the migration guide in `docs/migration/`.

```php
$rendered = pds_blocks_options_render($block_attributes, '', '');
echo '<div class="' . $rendered['grid_classes'] . '" ' . $rendered['slider_attrs'] . '>';
```

- `grid_classes` is every class, whitespace-normalised and passed through `esc_attr()`, ready to put inside `class="…"`.
- `slider_attrs` is ` id="…"` plus the slider `data-*` attributes. Each name is filtered to letters, numbers, `-` and `_`, and each value is escaped.

The rules are a smaller copy of the JavaScript ones: scalars become classes, `isFlexbox` adds `row`, the `flexbox`/`style`/`typography` sub-keys follow the table above (spacing, positions, gaps, `animate-elements`, other values as classes), `slider` sub-keys become `data-*`, and `flexbox.cols*` becomes `row-cols-N` or the slider breakpoints.

## Golden tests

`npm run test:renderer` checks the JavaScript renderer against stored output, and lists its known bugs from `tests/renderer/known-issues.json`. See [Testing](Testing).

## Known differences (PB-111)

- **Layout class.** `isFlexbox` adds `flexbox` in JavaScript and `row` in PHP.
- **Background, borders, colours, animations, links and the lightbox** are handled in JavaScript only. Dynamic blocks don't get them.
- **Gap test.** The JavaScript check `sub_option.includes('gpx') || sub_option.includes('gpy') && !sub_option.includes('fix')` binds as `gpx || (gpy && !fix)`. PHP has the corrected form.
- **Commas.** JavaScript replaces only the first comma in multi-value options (`.replace(',', ' ')`), so a third value is joined to the second (`a b,c`). PHP replaces every comma.
- **Margin test.** PHP's spacing tests use `strpos()` anywhere in the key (`'ms'` matches inside other words). JavaScript tests the start of the key.
- **Escaping.** The PHP output is escaped. The JavaScript output goes through React, which escapes attribute values itself.

Keep this list current when you fix one of them.

## Where custom values get their CSS

Phenix has classes for the spacing scale only: 0–100 in steps of 5 for padding and margin, and 0–50 for positions. The renderer writes the class for any value, such as `pdt-17`. `PDS_Spacing_Collector` (see [Optimizer and Spacing](Optimizer-and-Spacing)) collects the padding, margin and position values off the scale while blocks render, and prints their CSS on the front end. In the editor, `OptionsRenderer` passes the classes to `PhenixBlocks.customSpacing()`, which writes the same CSS into the canvas.
