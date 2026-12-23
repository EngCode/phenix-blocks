---
title: "Compatibility"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/compatibility/
source_modified: 2025-01-06
---

# Compatibility

Phenix targets the current versions of the major browsers (Chrome, Edge, Firefox, Safari, and their mobile versions). The plugin itself needs WordPress 6.8+ and PHP 8.0+ (the 2.0.0 pre-releases need WordPress 7.0+).

## CSS

The CSS is compiled by Dart Sass without autoprefixer or a browser list, so it is written as is. It uses modern features, among them:

- `:has()` (dropdown and navigation rules),
- `@property` (animated gradient angles and colours),
- `text-wrap: pretty` on headings and paragraphs,
- `@view-transition` for page-to-page transitions,
- `interpolate-size: allow-keywords` (animating to `auto` sizes).

In browsers without one of these, that one effect is skipped (no transition, normal wrapping …); layout and the utilities still work.

## JavaScript

The runtime is written in TypeScript and compiled to ES2017 (`async`/`await`, arrow functions, classes) by webpack. It uses `IntersectionObserver` (lazy loading, animations, scroll spy), `requestAnimationFrame`, `queueMicrotask` and `history.pushState`. No polyfills are bundled; browsers released since 2020 support all of them.

The original post listed browser versions as images; those images are not part of these docs.
