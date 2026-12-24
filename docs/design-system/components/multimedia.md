---
title: "Multimedia"
verified: 2026-12-02
source: https://phenix-projects.test/blog/design-docs/multimedia/
source_modified: 2025-01-10
---

# Multimedia

`.px-media` elements show an image, background, gradient, video, embed or iframe inside a box with a fixed aspect ratio. The media fills the box (`object-fit: cover` / `background-size: cover`), so it never stretches when the layout changes. The Media Element block outputs this markup.

```html live
<div class="px-media ratio-16x9" data-type="background" data-src="https://design.phenixthemes.com/phenix/img/patterns/hero.svg"></div>
```

```js
Phenix('.px-media').multimedia();
```

In WordPress the plugin already runs `Phenix('.px-media').multimedia({lazyloading: true})` on every page, so every `.px-media` element is set up and lazy-loaded without extra code.

## Aspect ratio

The height comes from `padding-bottom`, set through the `--ratio-size` variable, so it scales with the width.

- `.px-media.ratio` (no size) is 60% (about 16×10).
- Sizes: `ratio-1x1`, `ratio-4x3`, `ratio-3x4`, `ratio-16x9`, `ratio-9x16`, `ratio-16x10`, `ratio-10x16`, `ratio-16x11`, `ratio-11x16`, `ratio-16x14`, `ratio-14x16`, `ratio-21x9`, `ratio-9x21`, `ratio-21x8`, `ratio-3x1`, `ratio-1x3`.
- Breakpoint versions put the breakpoint after `ratio`: `ratio-md-1x1`, `ratio-lg-21x9`, `ratio-xl-16x9`.
- `ratio-none` turns the ratio off: the box takes the height of its content (an image shows at its natural height), or the height you give it with an `h-*` class.
- A `.px-media` without any ratio class has no height of its own.
- For any other ratio, set `--ratio-size` yourself: `style="--ratio-size: 75%"`.

The same `ratio-*` classes on an `<img>` set the CSS `aspect-ratio` instead (an `img.ratio` without a size is 4/3).

Keep in mind:

- Direct children that are not media (text, buttons) are not positioned for you. Place them with the [position utilities](/design-system/utilities/other-utilities) or the `.px-media-element` class, which centres an element in the box.
- Don't put the ratio on a grid column itself (columns have their own padding); put the `.px-media` inside the column.

### `data-size`

`data-size` sets the ratio from an attribute. On an element with no ratio class, `data-size="16x9"` adds the `ratio-16x9` class and `data-size="none"` adds `ratio-none`. A percentage such as `data-size="75%"` (or `75`) gives the element the `ratio` class, if it has no ratio class yet, and sets `--ratio-size: 75%`.

An element with neither `data-src` nor `data-gradient` shows the plugin's placeholder image (`assets/img/placeholder-16x9.svg`) as its background.

## Media types

`data-type` (or the `type` option) picks what is shown. The default is `background`.

| Type | What it does |
|---|---|
| `background` | Sets `data-src` as the CSS background image. |
| `image` | Adds an `<img class="px-media-img" loading="lazy">` with `data-src` and `data-alt` (the page title when empty). Better for SEO than a background. An `<img>` already inside is kept. |
| `gradient` | Sets a CSS gradient from `data-gradient`; one colour sets a solid background colour instead. |
| `mixed-bg` | The `data-src` image with the `data-gradient` gradient layered over it. `data-bg-order="reverse"` puts the image on top. |
| `iframe` | Adds an `<iframe>` of `data-src` (sandboxed: scripts and same origin allowed). |
| `embed` | A video file (`<video>`) or an embedded player for YouTube, Vimeo and other services, see below. |
| `3d-viewer` | A 3D model viewer. It needs a 3D add-on; without one the box stays empty. |

Any other value is treated as `background`.

```html live title="An image, a gradient, and both"
<div class="row gpy-20">
    <div class="col-6 col-md-3"><div class="px-media ratio-1x1" data-type="image" data-src="https://design.phenixthemes.com/phenix/img/patterns/service-seo.svg" data-alt="Search results"></div></div>
    <div class="col-6 col-md-4"><div class="px-media ratio-16x9" data-type="gradient" data-gradient="90deg, #0496ff, #0b1b3f" data-mode="linear"></div></div>
    <div class="col-12 col-md-5"><div class="px-media ratio-21x9" data-type="mixed-bg" data-src="https://design.phenixthemes.com/phenix/img/patterns/hero.svg"
         data-gradient="rgba(0,196,255,0.5), rgba(26,105,244,0.5)"></div></div>
</div>
```

### Gradients

- `data-gradient`: the gradient's arguments, as you would write them inside `linear-gradient(…)`: an optional angle, then the colours. Hex, `rgb()`/`rgba()` and `var()` colours work.
- `data-mode`: `linear` (default), `radial` or `conic`.
- `data-repeat`: any non-empty value makes it a `repeating-*-gradient`.

### Embeds

```html
<!-- Video file -->
<div class="px-media ratio-16x9" data-type="embed" data-embed="video" data-src="clip.mp4" data-controls="true" data-cover="poster.jpg"></div>

<!-- YouTube / Vimeo / other -->
<div class="px-media ratio-16x9" data-type="embed" data-embed="youtube" data-src="https://www.youtube.com/watch?v=VIDEO_ID"></div>
<div class="px-media ratio-16x9" data-type="embed" data-embed="vimeo" data-src="https://vimeo.com/VIDEO_ID"></div>
<div class="px-media ratio-16x9" data-type="embed" data-embed="other" data-src="https://player.example.com/embed/ID"></div>
```

- `data-embed`: `video` (default) adds a `<video class="px-video">`; any other value adds an `<iframe class="px-iframe">`. YouTube `watch?v=` and `youtu.be` links and `vimeo.com` links are rewritten to their embed URLs; other services need the embed URL itself.
- For `video`: `data-controls`, `data-loop`, `data-muted` (all off by default) and `data-cover` (the poster image).
- `data-autoplay`: `true` starts the video on load (add `data-muted="true"`, browsers block sound). When it is not set, the video plays while the mouse is over it and pauses when the mouse leaves.

## Lazy loading

With `data-lazyloading="true"` (or the `lazyloading` option) the media loads only when the element is within 100px of the viewport. While it waits the element has the `px-is-loading` class. In WordPress this is on for every `.px-media`; set `data-lazyloading="false"` to load an element at once.

## Options

Each option can be set in the `multimedia()` call or as the `data-*` attribute; the attribute wins.

| Option | Attribute | Default | Values |
|---|---|---|---|
| `type` | `data-type` | `background` | `background`, `image`, `gradient`, `mixed-bg`, `iframe`, `embed`, `3d-viewer` |
| `src` | `data-src` | | media URL |
| `size` | `data-size` | | a ratio such as `16x9`, `none`, or a percentage such as `75%` (see above) |
| `alt` | `data-alt` | page title | alternative text for `image` |
| `lazyloading` | `data-lazyloading` | `false` | `true`, `false` |
| `gradient.value` | `data-gradient` | | gradient arguments |
| `gradient.mode` | `data-mode` | `linear` | `linear`, `radial`, `conic` |
| `gradient.repeat` | `data-repeat` | off | any value turns it on |
| `embed` | `data-embed` | `video` | `video`, `youtube`, `vimeo`, `other` |
| `controls` | `data-controls` | `false` | `true`, `false` |
| `autoplay` | `data-autoplay` | play on hover | `true`, `false`, `hover` |
| `loop` | `data-loop` | `false` | `true`, `false` |
| `muted` | `data-muted` | `false` | `true`, `false` |
| `cover` | `data-cover` | | poster image for `video` |
