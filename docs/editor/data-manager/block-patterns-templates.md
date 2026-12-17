---
title: "Block Patterns Templates"
verified: 2026-12-06
source: https://phenix-projects.test/blog/blocks-docs/block-patterns-templates/
source_modified: 2025-01-10
---

# Block Patterns

The Data Manager no longer has a Block Patterns screen (since 2.0.0). Make patterns in the editor instead: select blocks, open the block menu (⋮) and choose **Create pattern**, or open **Appearance → Editor → Patterns**. Turn **Synced** off for a pattern that gives a starting layout you edit freely.

## Patterns from older versions

The first time an administrator opens the dashboard after the update, each pattern saved on the old screen is copied into an editor pattern (not synced) with the same title, name and categories:

- Pages and templates that use the old pattern (`phenix/{name}`) show it as before. Edits to the editor pattern apply to them too.
- A post type that started with an old pattern now starts with its copy.
- The old saved data stays in the database, unchanged, until the copies are checked. An import of older Data Manager data that includes patterns is copied the same way.

## A post type's starting layout

In **Data Manager → Post Types**, **Pattern Template** lists every editor pattern and the patterns themes and plugins add. New posts of that type start with it. See [Custom Post Types](./custom-post-types).

For developers: themes can still register patterns in code with `pds_add_pattern()`.
