---
title: "Carousel Slider"
verified: 2026-12-02
source: https://phenix-projects.test/blog/design-docs/carousel-slider/
source_modified: 2025-01-10
---

# Carousel Slider

`.slider()` turns a `.px-slider` element into a carousel built on [Splide](https://splidejs.com/). Splide (`assets/lib/splide.min.js`) is loaded the first time `slider()` runs on a page; pages without a slider don't load it. Most options are set with `data-*` attributes on the wrapper.

```html live
<div class="px-slider" data-items="1" data-md="2" data-lg="3" data-controls="1" data-pagination="1">
    <div class="px-item"><div class="pd-30 radius-md bg-offwhite-primary tx-align-center">Slide 1</div></div>
    <div class="px-item"><div class="pd-30 radius-md bg-offwhite-primary tx-align-center">Slide 2</div></div>
    <div class="px-item"><div class="pd-30 radius-md bg-offwhite-primary tx-align-center">Slide 3</div></div>
    <div class="px-item"><div class="pd-30 radius-md bg-offwhite-primary tx-align-center">Slide 4</div></div>
    <div class="px-item"><div class="pd-30 radius-md bg-offwhite-primary tx-align-center">Slide 5</div></div>
</div>
```

```js
Phenix('.px-slider').slider();
```

In WordPress the plugin already runs `Phenix('.px-slider:not([data-is-navigation])').slider()` on every page (the Row, Query, Taxonomies and Users Query blocks can output sliders).

## How it works

- Every child of the wrapper becomes a slide (`splide__slide`); Phenix builds the Splide track and list around them.
- Classes on the wrapper that contain `row` or `gp` (grid gaps such as `gpx-20`) are moved to the slide list, so a `row` with column classes on the slides keeps its gutters.
- Media inside the slider (`[data-src]`, see [Multimedia](/design-system/components/multimedia)) is set up when the slider mounts, and lazy-loaded media in slides is loaded at once. Lightbox and modal triggers in slides work too.
- When a slide becomes inactive, a playing video is paused and an iframe is reloaded (which stops embedded players).
- Each Splide instance is added to `window.sliders`, for the Splide API (`go()`, `on()` …). `slider()` itself returns the Phenix elements.

## Slides per view

| Attribute | Applies from |
|---|---|
| `data-items` | 0 (default 1) |
| `data-sm` | 570px |
| `data-md` | 768px |
| `data-lg` | 1170px |
| `data-xl` | 1400px |

These widths are the slider's own; they differ from the CSS breakpoints (500, 768, 1200, 1400). `data-steps` sets how many slides move at once (default 1).

## Types and motion

- `data-type`: `loop` (default, infinite), `slide` (stops at the ends, then rewinds) or `fade` (one slide, cross-fade).
- `data-speed`: the transition in ms (default 700). `data-duration`: the autoplay interval in ms (default 6000).
- `data-direction`: `ltr`, `rtl` (default: the page direction) or `ttb` for a vertical slider. A vertical slider's height is the first slide's height × the slides per view.
- `data-center="1"` keeps the active slide in the centre (`0` or `false` doesn't); `data-focus` sets Splide's `focus` yourself.
- `data-start`: the index of the first slide shown.
- `data-padding`: space on the sides that shows part of the next slides (a Splide `padding` value).

### Autoplay

Autoplay is **on** by default. `data-autoplay="false"`, `"0"` or an empty value turns it off, and `data-autoplay="true"` or `"1"` keeps it on. The `data-autoplay-off` class also turns it off. In the `slider()` call, `autoplay: false` turns it off; the attribute wins over the option. The blocks write `data-autoplay="false"` (Row) or an empty value (Query, Taxonomies, Users Query) when autoplay is unticked. In the editor preview, sliders never autoplay.

`data-pause-hover="1"` pauses autoplay while the mouse is over the slider.

## Arrows and pagination

```html live
<div class="px-slider" data-items="1" data-controls="1" data-pagination="1">
    <div class="px-item"><div class="pd-30 radius-md bg-offwhite-primary tx-align-center">Slide 1</div></div>
    <div class="px-item"><div class="pd-30 radius-md bg-offwhite-primary tx-align-center">Slide 2</div></div>
    <div class="px-item"><div class="pd-30 radius-md bg-offwhite-primary tx-align-center">Slide 3</div></div>
</div>
```

- `data-controls="1"` adds previous/next arrows: a `.px-slider-controls` row across the middle of the slider with two `.px-slider-button` buttons (`.px-prev`, `.px-next`).
- `data-pagination="1"` adds dots: `.px-slider-pagination` centred at the bottom, with `.px-slider-page` buttons.
- Instead of `1`, give a class list to replace the default classes of the arrows row or the dots row: `data-controls="flexbox align-end-x position-ab pos-bottom-0 pos-end-0"`.
- `data-arrow` replaces the arrow buttons' classes (default `btn primary small square`); `data-page` replaces the dots' classes.

## Synced sliders (thumbnails)

`data-sync` names another element that becomes a second slider synced with the first: moving one moves the other, and a click on a thumbnail shows its slide. Don't run `slider()` on the thumbnails: give them `data-is-navigation="1"`, which the WordPress init skips.

```html live view=phone
<div class="px-slider" data-sync="#gallery-thumbs" data-type="fade" data-controls="1">
    <img src="https://design.phenixthemes.com/phenix/img/patterns/service-design.svg" alt="Design">
    <img src="https://design.phenixthemes.com/phenix/img/patterns/service-seo.svg" alt="Search">
    <img src="https://design.phenixthemes.com/phenix/img/patterns/service-strategy.svg" alt="Strategy">
</div>

<div id="gallery-thumbs" class="row gpx-10" data-type="slide" data-items="3" data-is-navigation="1" data-center="1">
    <img src="https://design.phenixthemes.com/phenix/img/patterns/service-design.svg" alt="Design">
    <img src="https://design.phenixthemes.com/phenix/img/patterns/service-seo.svg" alt="Search">
    <img src="https://design.phenixthemes.com/phenix/img/patterns/service-strategy.svg" alt="Strategy">
</div>
```

## Mount when visible

`data-intersection="1"` mounts the slider only when it scrolls into view.

## Options

Each option can be set in the `slider()` call or as an attribute; the attribute wins. The JS names that differ are shown in brackets.

| Attribute | Default | Description |
|---|---|---|
| `data-type` | `loop` | `loop`, `slide`, `fade` |
| `data-items` (`items`) | `1` | slides per view; `data-sm/md/lg/xl` per screen width |
| `data-steps` (`steps`) | `1` | slides moved at once |
| `data-speed` | `700` | transition in ms |
| `data-duration` | `6000` | autoplay interval in ms |
| `data-autoplay` | on | `false`, `0` or empty turns autoplay off |
| `data-pause-hover` (`pauseOnHover`) | off | pause autoplay on hover |
| `data-direction` | page direction | `ltr`, `rtl`, `ttb` |
| `data-center` / `data-focus` | `0` | active slide position |
| `data-start` | `0` | first slide |
| `data-rewind` | on for `slide` and `fade` | go back to the start at the end; `false` or `0` turns it off |
| `data-padding` | | side padding (Splide) |
| `data-controls` | off | `1` or classes for the arrows row |
| `data-arrow` | `btn primary small square` | classes of the arrow buttons |
| `data-pagination` | off | `1` or classes for the dots row |
| `data-page` | | classes of the dots |
| `data-sync` | | selector of the synced (thumbnails) slider |
| `data-is-navigation` (`isNavigation`) | off | mark a slider as the thumbnails of a synced one |
| `data-intersection` | off | mount when visible |
| `data-drag` (`drag`) | on | `false` or `0` turns dragging off (links and buttons inside slides never start a drag) |
| `data-wheel`, `data-wheelSleep`, `data-releaseWheel` | off | slide with the mouse wheel (Splide) |
| `data-width`, `data-height`, `data-autoWidth`, `data-autoHeight`, `data-fixedWidth`, `data-fixedHeight`, `data-heightRatio` | | size options passed to Splide |
| `data-update-after`, `data-waitForTransition` | on | `false` or `0` turns these Splide options off |

The `breakpoints` option (JS only) takes Splide breakpoints, keyed by min-width.
