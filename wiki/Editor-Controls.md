# Editor Controls

The blocks' editor UI is built from the React controls in `src/blocks/px-controls/`. Each block's `edit.js` imports them directly: the folder has no `index.js`, and webpack doesn't build it as a block. The props of every control, and the blocks that use it, are listed on the generated docs page **Developer → Editor controls**.

## Shared editor globals

Two scripts load before every block's editor script (see [Blocks](Blocks)):

| Script | Global | What it holds |
|---|---|---|
| `src/blocks/pds-helpers.js` (`pds-blocks-logic`) | `window.PhenixBlocks` | `OptionsRenderer` (see [Renderer](Renderer)), the setters `setObject`, `set_value`, `set_flexbox` and `valueHandler`, `componentsBuilder` / `viewScript` (run Phenix components inside the canvas), `blockAccessibility`, `checkPalette` |
| `src/blocks/pds-data-list.js` (`pds-blocks-data`) | `window.PhenixBlocks.dataLists` | The option lists: button and lightbox types, tags, container sizes, media options, query options, the colour palette, animations, effects, component sizes, size ranges, styles (z-index, positions, radius, display, support options, backgrounds, borders) and typography |

The option sets read their lists from `PhenixBlocks.dataLists`. To add a choice to a select (a new radius size, say), add it to the list there, and check that the class exists in the CSS.

## How a value reaches an attribute

Controls hand a DOM element or a plain value to a setter. The setter writes it into the right attribute group:

```js
//===> In edit.js <===//
const set_style = (target, screen) => PhenixBlocks.setObject(target, screen, 'style', false, attributes, setAttributes);
const set_value = target => PhenixBlocks.set_value(target, attributes, setAttributes);

<PaddingSet attributes={attributes} attrSetter={setAttributes} screen="-md" mainSetter={target => set_style(target, "")} />
```

- **`valueHandler(target)`** reads a control's value:
  - a checkbox or radio gives its value, or `true` when the value is `"boolean"`;
  - a multiple select gives an array, read from its wrapper's `data-value`;
  - anything else gives `.value`.
- **`setObject(target, screen, attr, name, …)`** writes `attributes[attr][name + (screen ? '-' + screen : '')]`. Names that start with `animation-` go into `attributes[attr].animation`.
- **`set_flexbox`** does the same for `attributes.flexbox`, and maps `align-*` names to `align-<screen>`.
- The responsive sets build the breakpoint into the name themselves (`pdt-md`, `gpx-lg`), so the key ends in the breakpoint. The [Renderer](Renderer) then writes it as a class (`pdt-md-20`).

## Basic controls

| Control | File | Notes |
|---|---|---|
| `PhenixInput`, `PhenixNumber`, `PhenixTextarea` | `input.js`, `number.js`, `textarea.js` | Phenix form controls. The input saves on blur |
| `PhenixSelect` | `select.js` | Uses the advanced select from `phenix.js` (search, multiple values) |
| `SelectFromData` | `select-data.js` | Loads its options from the REST API or the plugin's `/options` endpoint: post types, taxonomies, terms, menus, users, theme parts |
| `OptionControl` | `switch.js` | Switch, checkbox, radio and button-checkbox |
| `PxDropDown` | `dropdown.js` | The toolbar drop-downs |
| `ScreensTabs` | `tabs.js` | Tabs that render one panel per breakpoint (`sm`, `md`, `lg`, `xl`) |
| `PhenixIcons` | `icons.js` | The icon picker. It loads the per-weight list from `assets/json/` for the site's icon font (`icons-files.js` maps fonts to files) |
| `PhenixColors`, `PhenixBackground` | `colors/text.js`, `colors/background.js` | Palette, theme colours, gradients, images and videos. `colors/panel.js` holds the open state. With `isSmall` (half-width fields) the panel floats under the row, as wide as the row, and closes on a click outside or Escape; without it the panel opens in place |
| `FlexAlignment` | `alignment.js` | The flexbox alignment: two WordPress `ToggleGroupControl` icon groups (horizontal and vertical, as in the core Row block); start and end icons follow RTL. Saves the same `align[-md]-*` classes as before; "align-reset" clears |
| `SuggestionsUrl` | `dynamic-url.js` | Link suggestions |
| `TemplateMeta` | `sets/template-meta.js` | Options a theme template part declares (see [Admin and Data](Admin-and-Data)) |
| `SectionBar` | `section-bar.js` | The grey heading row between sidebar parts |
| `ScreensBar`, `screenTitle()` | `screens-bar.js` | Controlled screen tabs for the whole sidebar, and a panel title with the current screen's badge |
| `MorePanels` | `more-panels.js` | The "Optional panels" header with a **Panels** button that toggles the `style.support` `enable-*` flags; `StylingPanels` puts it after Colors & Background, above the optional panels |
| `StylingToolbar` | `sets/styling-toolbar.js` | Toolbar shortcuts to Sizes, Typography and Colors & Background with the same sets as `StylingPanels`; `panels`, `hasStyle`, `stylesOptions`, `bgOnly`, `typographyExclude` as there |
| `StylingPanels` | `sets/styling-panels.js` | The shared panels under the screens bar (Sizes, Typography, Colors & Background, Padding, Margin, Position, Border, Effects, Animations) and `MorePanels`; `panels` picks which, `hasStyle` gates Typography and Colors, `sizesExtra` puts the block's own per-screen size control (Media ratio, Button size) first in Sizes and opens it |
| `OptionChips` | `option-chips.js` | A block's on/off options as small check chips, two per row; `items` is a list of `{name, label, checked, onChange, value}` (falsy items are skipped). Each chip is a plain `<label class="pds-chip-control">` with a checkbox (no Phenix `.option-control` classes, whose rules moved the box and text off centre); `onChange` gets the input, as from `OptionControl`, so the setters and saved values are the same as the old switches |
| `AdvancedModal` | `advanced-modal.js` | A button and modal for rarely used text fields; edits a draft and sends only the changed values to `onApply` |

## Sidebar layout (PB-378)

The redesigned sidebars (Grid Row first) use one order on every block. The design is the Figma file "Phase 4 – Editor UI".

1. The block card (WordPress).
2. A `SectionBar` and the block's own options that are not responsive styling: `OptionChips` for the on/off options, short fields two per row (`.pds-field-pair`), the HTML ID as the last field of the block's own panel (or paired with another field), the slider. No panel holds a single field. Rare text and class fields go in an `AdvancedModal`, never a screen option.
3. A `SectionBar` and a `ScreensBar`. The block keeps the screen in `useState("")` (`""` is the base, then `md`, `lg`, `xl`) and passes it to every per-screen set (`screen`, or `-${screen}` for the spacing sets). Give each per-screen set a `key` with the screen: the Phenix controls are uncontrolled (`defaultValue`, `defaultChecked`), so they only show the new screen's values after a remount.
4. The block's own per-screen panel (Layout), titled with `screenTitle(title, screen)`, then `StylingPanels` for the shared ones.
5. `MorePanels`, as the header of the optional panels (after Colors & Background). An optional panel shows when its flag is in `style.support`. The flags are the same ones the "Style Properties" select writes, so turning a panel on changes no saved markup, except `enable-border`, which adds `border-reset` as it always did.

Sets take `exclude` for single options a block shows elsewhere: `FlexboxSet exclude="equals, gpy-fix"`, `StylesSet exclude="support-select"`, `TypographySet exclude="align"`. `SliderSet options="basic"` leaves out "Sync with" and the class fields.

The block toolbar keeps the link control (Convert to Link, or URL Options when the block is a link) on Group, Text, Media Element, Icon Element and Button, and `StylingToolbar` (Sizes, Typography, Colors & Background) on every redesigned block. Every other option is in the sidebar (PB-386, PB-404, PB-500).

## Option sets (`sets/`)

Grouped panels built from the basic controls: `padding`, `margin`, `position`, `border`, `styles`, `typography`, `sizes`, `flexbox`, `responsive`, `animations`, `effects`, `slider`, `template-meta`.

- They take `attributes`, a setter (`mainSetter`), an optional `screen` and an `options` string that picks which parts to show (`options="size, align"`).
- What each set does for users is on the docs site under **Editor → Block options**.

## Styling the controls

Inspector panels and the plugin's toolbar groups carry the `.pds-ui` class. Phenix component styles reach the editor shell only through `pds-phenix-ui.css`, which is scoped to `.pds-ui`; `phenix.css` is not loaded there. A control rendered outside a `.pds-ui` wrapper is unstyled. Wrap new panels:

```jsx
<PanelBody className="pds-ui" title={__("General Options", "pds-blocks")}>…</PanelBody>
<ToolbarGroup className="pds-ui">…</ToolbarGroup>
```

The controls stay Phenix-based on purpose. The editor shell gets the Phenix components it needs from the scoped `pds-phenix-ui.css`, so the controls don't need rebuilding on `@wordpress/components`. That plan (PB-105 to PB-107) was dropped in December 2026.

## Writing a control

1. Put it in `src/blocks/px-controls/` as a function component with a default export.
2. Call `onChange` with the DOM element (so `valueHandler` can read the name and value) or with a plain value, and let the block's setter write the attribute.
3. Use Phenix classes for the look, and render it inside a `.pds-ui` panel.
4. Run `npm run docs:ref`. The **Editor controls** page lists the new control, and `docs:check` fails until it is there.
