---
title: "Advanced Select"
verified: 2026-12-02
source: https://phenix-projects.test/blog/design-docs/advanced-select/
source_modified: 2025-01-10
---

# Advanced Select

`.select()` replaces a native `<select>` with a styled dropdown that can search its options, show images or icons, and pick several values as tags. The original select stays in the form (hidden) and keeps the value, so forms submit as usual.

```html live height=260
<select name="country" class="form-control px-select" data-search="1" data-placeholder="Choose a country">
    <option value="">Choose a country</option>
    <option value="eg">Egypt</option>
    <option value="sa">Saudi Arabia</option>
</select>
```

```js
Phenix('.px-select').select();
```

In WordPress the plugin already runs `select()` on every `select.px-select` (an empty one gets a placeholder option first). The plugin's settings screens use it for long lists such as fonts.

## How it works

- A `div.px-select` is created before the select, with the select's classes, so `.form-control` and its size classes style it. The select is hidden inside it and marked `px-mounted`.
- The current value is shown in a `.px-select-toggle` button. A click opens the list (`.px-select-options`) below it, or above when there is no space below; a click outside closes it.
- Choosing an option sets the select's value, writes the value to the wrapper's `data-value` and fires `change`.
- `<optgroup>` labels become headings (`.px-select-group`); disabled options are shown struck through and can't be chosen.
- A select with no `<option>` is skipped.

## Search

`data-search="1"` (or `search: true`) adds a search field at the top of the list that filters the options by their text and value as you type. `data-search-placeholder` sets its placeholder (default `Search...`).

## Placeholder, images and icons

- `data-placeholder` is shown in the toggle when nothing is chosen.
- `data-image` on an `<option>` shows a small image before its text (for example a flag); `data-image` on the `<select>` shows one before the placeholder.
- Classes on an `<option>` are copied to its list item and to the toggle when it is chosen, so an icon class (`fas fa-star`) shows the icon. `data-holder-classes` on the select gives the placeholder its own classes.

```html live height=230
<select class="form-control px-select" data-placeholder="Language">
    <option value="en" data-image="https://design.phenixthemes.com/phenix/img/patterns/avatar-1.svg">English</option>
    <option value="ar" data-image="https://design.phenixthemes.com/phenix/img/patterns/avatar-2.svg">العربية</option>
</select>
```

## Multiple

With the `multiple` attribute (or `multiple: true`), chosen options are shown as tags inside the control, each with a remove button, and the toggle is replaced by a search field. `data-max` (or `max`) limits how many can be chosen. The wrapper's `data-value` holds the values separated by commas.

```html live height=280
<select class="form-control px-select" name="tags[]" multiple data-max="4" data-placeholder="Choose up to four">
    <option value="design">Design</option>
    <option value="code">Code</option>
    <option value="writing">Writing</option>
    <option value="photos">Photos</option>
</select>
```

## Events

The events fire on both the wrapper and the original select. `event.detail` holds `select` (the wrapper), `original`, `list`, `search` and `value`.

| Event | When |
|---|---|
| `change` | a value is chosen or a tag removed |
| `opened` | the list opens |
| `closed` | the list closes |
| `typing` | the search text changes (after the list is filtered) |
| `focus` | the control gets focus (not when focus moves inside it) |

```js
document.querySelector('select[name="country"]').addEventListener('change', event => {
    console.log(event.detail?.value ?? event.target.value);
});
```

## Updating the options

After adding or removing `<option>` elements with script, rebuild the control:

```js
Phenix('select[name="country"]').rebuildSelect();
```

Dispatching an `update` event on a mounted select rebuilds it as well.

## Options

Each option can be set in the `select()` call or as an attribute on the `<select>`; the attribute wins.

| Option | Attribute | Default | Description |
|---|---|---|---|
| `search` | `data-search` | off | add the search field |
| `searchPlaceholder` | `data-search-placeholder` | `Search...` | placeholder of the search field |
| `placeholder` | `data-placeholder` | | text shown when nothing is chosen |
| `multiple` | `multiple` | off | choose several values |
| `max` | `data-max` | | most values in multiple mode |

The old docs listed a `min` option; it does not exist.
