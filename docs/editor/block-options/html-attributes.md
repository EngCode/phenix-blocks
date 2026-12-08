---
title: "HTML Attributes"
verified: 2026-12-08
---

# HTML Attributes

Button, Container, Grid Row, Grid Column, Group, Icon Element, Media Element, Popup, Text and Text List Item have an **HTML attributes** list in the block sidebar, under **Advanced** (PB-196). Each row is a name and a value, and **Add attribute** adds a row.

The attributes are written on the block's element when the post is saved, for example:

| Name | Value | Saved markup |
|---|---|---|
| `data-track` | `hero` | `<div class="…" data-track="hero">` |
| `aria-describedby` | `intro` | `aria-describedby="intro"` |
| `itemprop` | `name` | `itemprop="name"` |

Rules:

- Names are lowercased. A name must start with a letter, `_` or `:`, and use only letters, digits, `-`, `_`, `.` and `:`.
- Not allowed: event handlers (any name that starts with `on`), `class`, `style` and `id` (the block's own options write those), `contenteditable`, `srcdoc`, and a `javascript:`, `vbscript:` or `data:` value in an attribute that takes a URL (`href`, `src`, `action` …). A row that breaks a rule shows a warning and is not saved.
- The editor canvas does not get the attributes, only the saved page.
- Values are escaped when saved.
- WordPress filters the HTML of users without the `unfiltered_html` capability (by default, everyone but administrators and editors on single sites). For them it keeps only the attributes it allows, such as `data-*`, `aria-*`, `role` and `title`, and a block with another attribute is shown as invalid the next time the post is opened.

The other blocks (Query, Navigation, Page Head, Taxonomies, Users Query, Theme Part, Logo, Logical Block, Custom Code) don't have the list: they are rendered in PHP or save no Phenix options, and the PHP renderer takes no new options until those blocks move to the JavaScript renderer (PB-111, PB-210).
