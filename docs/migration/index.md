---
title: Migration from v1 to v2
---

# Migration from v1 to v2

The full list of changes is in the [changelog](/changelog). The points that matter when moving a site from 1.5.x to 2.x:

- **Requirements:** WordPress 7.0+ and PHP 8.0+ (1.5.x: WordPress 6.0+, PHP 7.4+).
- **Blocks are always registered.** The per-block on/off options are gone; hide blocks in the editor under Preferences → Blocks.
- **Removed:** the Documentation admin page, the CDN option, the login restyle, the post duplicator, the bundled three.js (the 3D viewer needs an add-on), the core-blocks remover and the "Admin UI Style" option. Stored option values stay in the database unused.
- **Admin and editor styles:** Phenix CSS loads only on the front end and in the editor canvas. The plugin's own admin UI uses its own scoped stylesheets.
- **Updates:** 2.x updates itself from GitHub releases; 1.x sites are only offered 1.x releases and never jump to 2.x.
- **Data Manager > Remove All Posts** is for administrators only and moves the posts to the trash; "Delete permanently" skips the trash. Before 2.0.0-alpha.2 and 1.5.10, any user who could delete posts (authors too) could permanently delete every post of a type.
- **Custom Code block:** users without `unfiltered_html` can no longer save new JavaScript in it.

## Removed in v2

Design-system features the original docs described that are not in the v2 code. Their original posts are kept on the old docs site; they get no page here.

| Feature | Original post | Status in v2 |
|---|---|---|
| Data Tables | [data-tables](https://phenix-projects.test/blog/design-docs/data-tables/) | The `datatable()` module was an unfinished stub and was removed (commit `a835c9a2`). Table styles remain: [Tables](/design-system/content/tables). |
| Video Player | [video-player](https://phenix-projects.test/blog/design-docs/video-player/) | No custom player. Videos use the browser's player through [Multimedia](/design-system/components/multimedia) (`data-type="embed"`); the `player` option is ignored. |
| Audio Player | [audio-player](https://phenix-projects.test/blog/design-docs/audio-player/) | No custom player. Only play/pause buttons remain: a `button[data-audio="file.mp3"]` plays the file in one shared `<audio>` element and swaps `fa-play` / `fa-pause`. |
| Data Generator | [data-generator](https://phenix-projects.test/blog/design-docs/data-generator/) | Not in the code. |
| Swiper Slider | [swiper-slider](https://phenix-projects.test/blog/blocks-docs/swiper-slider/) | Sliders use Splide: [Carousel Slider](/design-system/js-components/carousel-slider). A `sets/slider-swiper.js` editor control is still in the source but no block uses it. |
| Popovers | [tooltip-popovers](https://phenix-projects.test/blog/design-docs/tooltip-popovers/) | The post had no content and there is no popover code; CSS [tooltips](/design-system/components/tooltip-popovers) remain. |
| `phenix-ui` / `phenix-js` / `phenix-ts` packages | [installation](https://phenix-projects.test/blog/design-docs/installation/) | Phenix ships inside this plugin; the npm packages and CDN links are an older release. |

Design-system features that still exist but were documented elsewhere in v1 (Element Remover, Form Repeater, Range Slider, Rating Controller, Offcanvas menu) are now covered on the pages listed in [Pages to write](/todo).

The rest of this page is expanded in task PB-132.
