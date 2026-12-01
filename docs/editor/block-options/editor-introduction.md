---
title: "Editor Introduction"
verified: 2026-12-01
source: https://phenix-projects.test/blog/blocks-docs/editor-introduction/
source_modified: 2025-01-10
---

# Editor Introduction

Phenix Blocks works in the WordPress block editor (posts, pages and every content type) and in the Site Editor (templates and template parts). Its blocks are in the **Phenix Blocks** category of the block inserter.

![Block editor](/images/2025/01/06-block-editing-png.avif)

## The block editor

- **Canvas:** the content itself. Since v2 the canvas is an iframe that loads the Phenix CSS, so blocks look as they do on the site.
- **Block toolbar:** above the selected block. Phenix blocks put their main options here: the type or tag, then drop-downs for Style, Typography, Animation, Spacing and Position.
- **Sidebar:** the post's settings, or the selected block's settings (HTML ID, extra options) in the Block tab.
- **Breadcrumb:** at the bottom; it shows where the selected block sits and selects its parents.

![Toolbar options](/images/2025/01/05-toolbar-options-highlight.avif)

## Responsive options

Most options can be set per screen size: the screen tabs (mobile, tablet, desktop …) inside a drop-down choose the breakpoint a value applies from (see [Responsive](/design-system/getting-started/responsive)).

![Responsive options](/images/2025/01/responsive-highlight.avif)

## The Site Editor

Appearance → Editor edits the theme's templates (archive, single, page …) and template parts (header, footer). Phenix dynamic blocks such as [Query](/blocks/query), [Navigation](/blocks/navigation), [Page Head](/blocks/page-head) and [Theme Part](/blocks/theme-part) are made for templates.

![Site Editor](/images/2025/01/site-editor-png.avif)

![Blocks list](/images/2025/01/blocks-list-editor-png.avif)

## Hiding blocks

Every Phenix block is always available. To hide some from the inserter, use the editor's **Preferences → Blocks**.

The classic editor appears only for content types set to it (a [post type](/editor/data-manager/custom-post-types) with **Classic Editor?** on, or plugins such as WooCommerce products).

The options of each block are described on its page under [Blocks](/blocks/), and the shared option sets in [Blocks → Common options](/blocks/#common-options).
