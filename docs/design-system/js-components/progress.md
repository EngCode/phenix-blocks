---
title: "Progress"
verified: 2026-12-02
source: https://phenix-projects.test/blog/design-docs/progress/
source_modified: 2025-01-10
---

# Progress

`.progress()` draws a progress indicator in a `.px-progress` element: a bar, a circle or a radial meter (an open arc).

```html live
<div class="px-progress fs-12 radius-sm" data-value="50" data-label="value"></div>
```

```js
Phenix('.px-progress').progress();
```

In WordPress the plugin already runs `Phenix('.px-progress').progress({lazyloading: true})` on every page, so progress elements animate when they scroll into view.

## Bar

The default type. The element gets a 10% black background and a `.px-progress-bar` inside it, `data-value`% wide, in the progress colour. `data-size` is the height in px (default 16).

```html live
<div class="px-progress fs-12 mb-30" data-value="20"></div>
<div class="px-progress fs-12 radius-sm mb-30" data-value="50" data-label="value"></div>
<div class="px-progress fs-12 radius-rounded mb-30" data-value="75" data-size="25" data-label="Loading"></div>
```

- `data-label="value"` writes the value (`50%`) in the middle of the bar; any other text is written as it is. The part of the label over the filled bar is white.
- The radius classes round the bar's corners (the element hides its overflow).

## Circle

```html live
<div class="px-progress w-125 fs-14 weight-bold" data-type="circle" data-value="70" data-size="15" data-color="var(--success-color)"></div>
```

An SVG ring fills to the value while the percentage in the middle counts up. `data-size` is the ring's stroke width (default 15); the size of the circle comes from the element's width. `data-label` is not used.

## Radial

```html live
<div class="px-progress w-125 fs-14 weight-bold" data-type="radial" data-value="60" data-size="13" data-label="Complete"></div>
```

An open arc (a gauge) fills to the value. `data-size` is the stroke width (default 10). The label is written under the arc.

## Colour

`data-color` (or the `color` option) takes any CSS colour or variable. The default is `var(--primary-color)`. `data-track` (or `track`) colours the empty part: the bar background, the circle's base ring or the arc behind the radial meter.

```html live
<div class="px-progress mb-30" data-value="40" data-color="var(--danger-color)"></div>
```

## Updating the value

Change `data-value` and call `progress()` again on the element: the bar, the radial meter and the circle move to the new value (the circle counts up or down from the number it shows).

```js
const bar = document.querySelector('#upload-progress');
bar.setAttribute('data-value', 80);
Phenix(bar).progress();
```


## Lazy loading

With `data-lazy` (or the `lazyloading` option) the progress starts only when the element is within 100px of the viewport. `data-lazy="false"` or `"0"` turns it off for one element (in WordPress the plugin turns it on for all of them).

## Options

Each option can be set in the `progress()` call or as an attribute; the attribute wins.

| Option | Attribute | Default | Description |
|---|---|---|---|
| `type` | `data-type` | `bar` | `bar`, `circle` or `radial` |
| `value` | `data-value` | `0` | 0–100 |
| `color` | `data-color` | `var(--primary-color)` | CSS colour |
| `track` | `data-track` | 10% black / `var(--gray-light)` / 5% black | colour of the empty part (bar, circle, radial) |
| `label` | `data-label` | | text, or `value` for the percentage (bar and radial) |
| `size` | `data-size` | 16 / 15 / 10 | bar height, or stroke width for circle / radial, in px |
| `lazyloading` | `data-lazy` | off | start when the element comes into view |
