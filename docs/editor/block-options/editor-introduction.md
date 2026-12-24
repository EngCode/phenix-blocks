---
title: "Editor Introduction"
verified: 2026-12-24
source: https://phenix-projects.test/blog/blocks-docs/editor-introduction/
source_modified: 2025-01-10
---

# Editor Introduction

Phenix Blocks works in the WordPress block editor (posts, pages and every content type) and in the Site Editor (templates and template parts). Its blocks are in the **Phenix Blocks** category of the block inserter.

![A page in the block editor with a button selected](/images/editor/block-editor.webp)

## The block editor

- **Canvas:** the content itself. Since v2 the canvas is an iframe that loads the Phenix CSS, so blocks look as they do on the site.
- **Block toolbar:** above the selected block. Phenix blocks add small drop-downs here for the options used most, such as sizes, typography and colors.
- **Sidebar:** the page's settings, or the selected block's in the **Block** tab: the block's own options first, then **Styling · Per Screen** with its sizes, typography, colors and the rest.
- **Breadcrumb:** at the bottom; it shows where the selected block sits and selects its parents.

![The color drop-down open in the block toolbar](/images/editor/toolbar.webp)

## Responsive options

Most options can be set per screen size: the **Mobile**, **Tablet**, **Desktop** and **XL** tabs, in the sidebar and inside the drop-downs, choose the screen a value applies from (see [Responsive](/design-system/getting-started/responsive)).

![The Tablet tab chosen in the sidebar, with its typography options open](/images/editor/per-screen.webp)

## The Site Editor

Appearance → Editor edits the theme's templates (archive, single, page …) and template parts (header, footer). Phenix dynamic blocks such as [Query](/blocks/query), [Navigation](/blocks/navigation), [Page Head](/blocks/page-head) and [Theme Part](/blocks/theme-part) are made for templates.

![The Site Editor](/images/theme/site-editor.webp)

The **+** button at the top left lists every block; type `phenix` to see these ones:

![The Phenix blocks in the block inserter](/images/editor/blocks-list.webp)

## Hiding blocks

Every Phenix block is always available. To hide some from the inserter, use the editor's **Preferences → Blocks**.

The classic editor appears only for content types set to it (a [post type](/editor/data-manager/custom-post-types) with **Classic Editor?** on, or plugins such as WooCommerce products).

The options of each block are described on its page under [Blocks](/blocks/), and the shared option sets in [Blocks → Common options](/blocks/#common-options).
