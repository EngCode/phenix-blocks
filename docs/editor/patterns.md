---
title: "Patterns"
verified: 2026-12-18
---

# Patterns

Phenix Blocks adds ready-made sections and pages built from Phenix blocks. They work with any theme, and their colours come from the theme's palette (`primary`, `primary-dark`, `secondary` and the rest; see [Theme customizing](/getting-started/theme-customizing)).

## Where to find them

- **Pages:** when you add a new page, the **Choose a pattern** window lists Home Page, About Page, Services Page and Contact Page. They are also in the inserter under **Patterns → General Pages**.
- **Sections:** in the inserter under **Patterns → Sections** and **Patterns → Phenix**.

| Section | What it has |
|---|---|
| Hero: Text and Image | heading, text, two buttons and an image |
| Features: Six Cards | section head and six icon cards |
| About: Image and Checklist | image, heading, text, a checklist and a button |
| Stats: Four Numbers | four counters that count up when they scroll into view |
| Services: Three Cards | three service cards with an icon and a button |
| Process: Four Steps | four numbered steps |
| Pricing: Three Plans | three plans, the middle one highlighted |
| Testimonials: Three Quotes | three quotes with names and avatars |
| Team: Four Members | four people with a photo, name and role |
| FAQ: Accordion | questions that open on click |
| Call to Action: Band | a gradient band with a heading, text and a button |
| Posts: Latest Three | the three latest posts (a Posts Query with a Card) |
| Contact: Three Cards | email, phone and address |
| Page Head: Title and Breadcrumb | the title of the page being viewed and a breadcrumb |

The page patterns are lists of these sections, so each section of a page can be moved, changed or removed on its own.

**Demo content:** Data Manager → Import/Export → **Install Demo Content** builds a demo site from these pages, with a Services post type and sample posts; see [Data Manager](./data-manager/#import-export).

## Notes

- **Text** is translated with the plugin: on a site in another language, the patterns are inserted in that language when a translation exists.
- **Links** in the buttons point to `/about/`, `/services/` and `/contact/` on your site. Change them after you insert the pattern.
- **Images** (the hero, about and avatar pictures) are illustrations shipped with the plugin in `assets/img/patterns/`. Replace them with your own pictures from the block's Source setting.
- **Full width:** each section is a Phenix Container that sets its own width. In Phenix themes, and in block themes that declare `pds-core-layout` (Phenix Starter), the sections are full width in any page template. In other block themes, use a template whose post content has the **default** layout.

## For developers

The patterns are registered in `inc/pds-patterns.php` with the slugs `pds-blocks/<name>`. Their markup is generated from block trees in `scripts/patterns/` by `npm run patterns`; see the [Blocks](https://github.com/EngCode/phenix-blocks/wiki/Blocks#patterns) wiki page.
