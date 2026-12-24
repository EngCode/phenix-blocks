---
title: "Notifications"
verified: 2026-12-02
source: https://phenix-projects.test/blog/design-docs/notifications/
source_modified: 2025-01-10
---

# Notifications

`Phenix(document).notifications()` shows a short message (a "toast") that disappears after a few seconds or when clicked.

```html live title="Press Save" height=200
<button type="button" class="btn primary save-button">Save</button>
```

```js live
Phenix('.save-button').on('click', () => {
    Phenix(document).notifications({
        type: 'success',
        message: 'Your changes were saved.',
    });
});
```

## How it works

- The first call adds a `<div class="px-notifications">` at the end of `<body>`; every message is added to it as a `.px-item` (at most 320px wide, 14px text, small radius).
- A message fades in, fades out after `duration` ms, and is removed. A click on it closes it at once.
- The area doesn't block clicks on the page; the messages themselves can be clicked.
- Style them by targeting `.px-notifications .px-item`.

## Types

| `type` | Look |
|---|---|
| `normal` (default) | `bg-primary color-white` |
| `success` | `bg-success color-white` |
| `error` | `bg-danger color-white` |
| `warning` | `bg-warning color-dark` |
| `custom` | `message` is inserted as HTML, with no wrapper or style: write your own markup |

## Position

Without `position`, messages stack at the bottom start of the screen.

`position` is `"Y, X"` (a string or an array): Y is `top`, `center` or `bottom`, X is `start`, `center` or `end` (`start` is the right side in RTL). A missing or unknown part falls back to `bottom` / `start`.

```js
Phenix(document).notifications({message: 'Saved', position: 'center, end'});
```

Each position gets its own `.px-notifications` area (with `data-position="Y-X"`), created by the first message shown there; messages in the same position stack in the order they were shown.

## Options

| Option | Default | Description |
|---|---|---|
| `type` | `normal` | see Types |
| `message` | `No Message Defined.` | the text; it is inserted as HTML, so escape anything that comes from users |
| `duration` | `3000` | ms before the message fades out |
| `position` | bottom start | `"Y, X"`, see Position |
