---
title: "Popup Modals"
verified: 2026-12-02
source: https://phenix-projects.test/blog/design-docs/popup-modals/
source_modified: 2025-01-10
---

# Popup Modals

`.popup()` turns a `.px-modal` element into a modal window that opens from a button, a link, the page URL, on page load or when a section scrolls into view. The Popup block outputs this markup.

```html live height=380
<button class="btn primary" data-modal="newsletter">Subscribe</button>

<div class="px-modal hidden align-center" id="newsletter">
    <div class="modal-content bg-white radius-sm w-max-480 col-11">
        <h4 class="fs-15 pdx-20 pdy-10 mb-0 divider-b">Newsletter</h4>
        <div class="pd-20">One letter a month, and nothing else.</div>
        <div class="pdx-20 pdy-10 divider-t flexbox align-end-x">
            <button class="modal-close btn light tiny">Close</button>
        </div>
    </div>
</div>
```

```js
Phenix('.px-modal').popup();
```

In WordPress the plugin already runs `Phenix('.px-modal').popup()` on every page.

## How it works

- The modal **must have an `id`**; without one it is skipped.
- It becomes a full-screen fixed layer (`position-fx`, `h-100vh`, `flexbox`, `z-index-modal`, scrolls on overflow). Since it is a flex box, the alignment classes (`align-center`, `align-center-y` …) place the `.modal-content`.
- Start it with `.hidden`. Opening fades it in, adds `active` and `has-shown`, and adds `overflow-hidden` to `<body>` so the page doesn't scroll behind it. Opening a modal closes any other open one.
- A backdrop button (75% black, full screen) is added behind the content: a click on it closes the modal.
- Any element with `.modal-close` inside the modal closes it.
- <kbd>Escape</kbd> closes the open modal when it has a close control (the backdrop button or a `.modal-close`). Closing moves the focus back to the element that opened it.
- Place modals near the end of `<body>`: a modal inside another fixed or transformed element may not cover the screen.

## Opening

| How | Markup |
|---|---|
| Button | any element with `data-modal="{id}"` |
| Link | `<a href="#{id}">` (not with `target="_blank"`) |
| Page URL | `data-hash="1"`: opens when the page loads with `#{id}` in the URL |
| Page load | `data-onload="1"` |
| Scrolling | `data-showon="{selector}"`: opens the first time an element matching the selector comes into view; it does not open again on that page |

`data-timeout="{ms}"` delays the opening for the URL and page load options.

```html
<div class="px-modal hidden align-center" id="offer" data-onload="1" data-timeout="3000">…</div>
<div class="px-modal hidden align-center" id="survey" data-showon="#pricing">…</div>
```

## Lightbox

The lightbox shows a full-size image, video or embed from a thumbnail, or a group of them in a slider. In WordPress the lightbox modal (`#px-lightbox`) is already printed in the footer; elsewhere, add a `.px-modal` with `id="px-lightbox"`, `data-type="lightbox"` and an empty `.modal-content`.

```html live height=380
<!-- Single image: the link's href is the full-size URL -->
<a class="px-lightbox" href="https://design.phenixthemes.com/phenix/img/patterns/hero.svg"><img src="https://design.phenixthemes.com/phenix/img/patterns/hero.svg" alt="A page" width="160"></a>

<!-- Group: shown in a slider, starting with the clicked one -->
<img class="px-lightbox" src="https://design.phenixthemes.com/phenix/img/patterns/blog-1.svg" data-src="https://design.phenixthemes.com/phenix/img/patterns/blog-1.svg" data-group="gallery" alt="First" width="120">
<img class="px-lightbox" src="https://design.phenixthemes.com/phenix/img/patterns/blog-2.svg" data-src="https://design.phenixthemes.com/phenix/img/patterns/blog-2.svg" data-group="gallery" alt="Second" width="120">
```

A video file or a YouTube or Vimeo link opens the same way:

```html
<a class="px-lightbox" href="clip.mp4" data-media="video">Watch</a>
<a class="px-lightbox" href="https://www.youtube.com/watch?v=VIDEO_ID" data-media="embed">Watch on YouTube</a>
```

- Any element with `.px-lightbox` is a trigger. The media URL is its `href`, else `data-src`, else `src`.
- `data-media`: `image` (default), `video` (autoplays with controls) or `embed` (YouTube and Vimeo links are turned into embed URLs).
- The media is removed when the lightbox closes.

## Events

`modal-showed` and `modal-hidden` fire on the modal.

```js
Phenix('#newsletter').on('modal-showed', event => {
    document.querySelector('#newsletter input')?.focus();
});
```

## Options

Each option can be set in the `popup()` call or as an attribute on the modal. Here the call wins over the attribute.

| Option | Attribute | Default | Description |
|---|---|---|---|
| `type` | `data-type` | `modal` | `modal` or `lightbox` |
| `hash_url` | `data-hash` (the Popup block writes `data-hash_url`) | off | open when the URL hash is the modal's id |
| `onload` | `data-onload` | off | open when the page has loaded |
| `showon` | `data-showon` | | selector; open when it comes into view |
| `timeout` | `data-timeout` | `0` | delay in ms for `hash_url` and `onload` |
| `backdrop` | `data-backdrop` | on | `data-backdrop="false"` or `"0"`, or `backdrop: false`, removes the backdrop button |

