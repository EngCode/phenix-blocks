---
title: "Form Controls"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/form-controls/
source_modified: 2025-01-10
---

# Form Controls

Add `.form-control` to an `input`, `select` or `textarea` to give it the Phenix look: full width, 42px high, 1px light border, and the component background and text colours. Sizes, status colours and icons are added with classes; the look comes from CSS variables.

```html live
<div class="row gpx-15">
    <div class="col-12 col-md-6 mb-15"><input type="text" placeholder="Text" class="form-control"></div>
    <div class="col-12 col-md-6 mb-15">
        <select class="form-control"><option value="">Choose…</option></select>
    </div>
    <div class="col-12 mb-15"><textarea class="form-control" placeholder="Message"></textarea></div>
</div>
```

- A control is 100% wide unless it has a `col-*` class or `.inline`.
- `select.form-control` gets a small arrow at the end; `.arrow-gray` and `.arrow-white` change its colour.
- A `textarea` is at least twice the control height and can be resized vertically.
- On focus, the outline is a dashed line in the primary colour.
- Date and time inputs are aligned like text inputs.

## Sizes

| Class | Height | Side padding | Text size |
|---|---|---|---|
| `.tiny` | 30px | 10px | 12px |
| `.small` | 36px | 12px | 13px |
| (none) or `.medium` | 42px | 15px | 14px |
| `.large` | 52px | 20px | 15px |
| `.xlarge` | 62px | 25px | 16px |

Each size has breakpoint versions with the breakpoint at the end: `.small-md`, `.large-lg`, `.xlarge-xl` (and `-sm`).

```html live
<input type="text" class="form-control small large-lg" placeholder="Small, large from 1200px">
```

## Status colours

`.success`, `.error` and `.warning` colour the text and the border; `.disable`, `.disabled` or the `disabled` attribute give the gray disabled look. Inside a `.was-validated` wrapper, controls are coloured by the browser's `:valid` / `:invalid` state.

```html live
<input type="email" class="form-control error" placeholder="Error">
<p class="fs-12 color-danger mt-5">Please enter a valid email.</p>
```

## Inline controls

`.inline` keeps the control's own width, so it can sit inside a line of text.

```html live
<p>Show <input type="number" class="form-control tiny inline w-80 mx-5" value="10"> items per page.</p>
```

## Controls with icons

Wrap the control in `.control-icon` with an icon class; the icon sits inside the control at the start, and the control gets the extra padding. `.icon-end` puts the icon at the end. The wrapper takes the same size and status classes as the control.

```html live
<div class="control-icon fas fa-user">
    <input type="text" class="form-control" placeholder="Name">
</div>

<div class="control-icon far fa-calendar icon-end success">
    <input type="date" class="form-control success">
</div>
```

It also works around an [advanced select](/design-system/forms/advanced-select).

## Option controls

`.option-control` is a `<label>` that styles a hidden checkbox or radio input. `data-type` picks the look:

| `data-type` | Look |
|---|---|
| `checkbox` | a square box with the icon of the `span` (for example `fas fa-check`) |
| `radio` | a round box with the icon of the `span` (for example `fas fa-circle`) |
| `switch` | an on/off switch drawn by `<span class="switch">` |
| `button` | a `.btn` inside the label that takes the active colour when checked |

The icon or switch is gray; when the input is checked it takes `--color-active` (the success colour by default).

```html live
<label class="option-control" data-type="checkbox">
    <input type="checkbox" name="terms">
    <span class="fas fa-check">I agree</span>
</label>

<label class="option-control" data-type="radio">
    <input type="radio" name="plan" value="basic">
    <span class="fas fa-circle">Basic</span>
</label>

<label class="option-control" data-type="switch">
    <input type="checkbox" name="news">
    <span class="switch"></span> Newsletter
</label>

<label class="option-control" data-type="button">
    <input type="checkbox" name="extra">
    <span class="btn outline small">Extra</span>
</label>
```

The checkbox box takes its corner radius from a `--radius` variable if one is set on the control or a parent.

## Form themes

Classes on a wrapper that change all the controls inside:

- `.gray-form`: light gray background and border.
- `.dark-form`: dark background and white text.
- `.form-borderless`: no border.

## Rating

`.px-rating` is a star rating built around a hidden input by `Phenix('.px-rating').rating()` (WordPress runs it on every page). It adds one icon per point (the input's `max`, default 5) using `data-icon` (default `fas fa-star`). Hovering highlights the stars up to the pointer; a click writes the number to the input and fires its `change` event. Inactive icons are gray and active ones take the warning colour.

```html live
<div class="px-rating" data-icon="fas fa-star">
    <input type="number" name="rating" max="5" value="0">
</div>
```

A starting `value` lights that many stars (`value="3"` lights three).

## CSS variables

```css
.form-control, .control-icon, .option-control {
    --padding: 0.9375rem;
    --height: 2.625rem;
    --text-size: 0.875rem;
    --color: var(--component-tx-lvl-1);
    --background: var(--component-bg-lvl-1);
    --box-shadow: unset;
    --border-size: 1px;
    --border-color: rgba(0,0,0,0.1);
}

.option-control {
    --color-active: var(--success-color);
}
```

## Form wrapper

When you can't add classes to each control (for example in forms printed by another plugin), put `.px-form` (or `.form-ui`) on a wrapper. `utilities()` (run on every page) adds `.form-control` to every `input`, `select` and `textarea` inside it, except submit, button, radio, checkbox and hidden inputs and controls that already have `.btn` or `.form-control`. `data-size` on the wrapper adds that size class to each of them.

```html live
<form class="px-form" data-size="small">
    <input type="text" name="name" placeholder="Name">
    <select name="topic">
        <option value="">Choose a topic</option>
        <option value="prices">Prices</option>
    </select>
    <button type="submit" class="btn primary small">Send</button>
</form>
```

Before 2.0.0-alpha.2 this did not work: an invalid selector stopped the script.
