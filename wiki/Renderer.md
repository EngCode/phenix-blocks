# Renderer

Block options are saved as attributes, and the renderer turns them into Phenix classes, `data-*` attributes and a few inline styles. There are two implementations of the same idea:

| Where | Function | File |
|---|---|---|
| Static blocks (editor preview and `save()`) | `window.PhenixBlocks.OptionsRenderer({ attributes, blockProps, isSave, hasColors, isColumn, isGrid })` | `src/blocks/pds-helpers.js` |
| Dynamic blocks (PHP render callbacks) | `pds_blocks_options_render($block_attributes, $slider_attrs, $grid_classes)` | `src/blocks/blocks.php` |

They are separate code. **A change to how an attribute is rendered must be made in both**, or the editor and the front end disagree. Parity is tracked in PB-111. Changing the matching rules is an architectural decision: ask the maintainer first.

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

It walks the attributes:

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

## PHP: `pds_blocks_options_render()`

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
