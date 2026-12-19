---
title: "Abilities for AI agents"
verified: 2026-12-20
---

# Abilities for AI agents

Phenix Blocks registers 18 **abilities** with the WordPress Abilities API (WordPress 6.9 and later). An ability is a named action with an input schema and a permission check. AI agents and other clients can find and run them:

- through the REST API, at `/wp-json/wp-abilities/v1/abilities`;
- as MCP tools, when the [MCP Adapter](https://github.com/WordPress/mcp-adapter) plugin is active. Agents such as Claude Code, Cursor or Studio Code then work on the site through MCP.

All of them are in the category `phenix-blocks` and named `pds-blocks/…`. On WordPress 6.8 the API does not exist and the plugin registers nothing.

## The abilities

| Ability | What it does | Who can run it |
|---|---|---|
| `pds-blocks/list-blocks` | Lists the Phenix blocks with their attribute names. With `name` (`phenix/container`), returns that block's attributes, defaults and the Phenix attribute schema. | Users who can edit posts |
| `pds-blocks/list-patterns` | Lists the patterns built from Phenix blocks. With `name` (`pds-blocks/cta-band`), returns the pattern's markup. | Users who can edit posts |
| `pds-blocks/get-design-tokens` | Returns the colour presets, fonts and font sizes (theme.json and Global Styles), the Phenix breakpoints (`sm` 500, `md` 768, `lg` 1200, `xl` 1400), the spacing scale (0 to 100 in steps of 5), the icon font and the site direction. | Users who can edit posts |
| `pds-blocks/check-markup` | Checks block markup (`content`): every block comment closed in order, valid attribute JSON, registered block names and Phenix attributes against the attribute schema. Returns `valid`, `errors` and `warnings`. It changes nothing. | Users who can edit posts |
| `pds-blocks/list-data` | Lists the Data Manager post types, taxonomies and custom field groups. | Users who can edit posts |
| `pds-blocks/create-content` | Creates a page, post, custom post or pattern (`post_type: wp_block`) from `patterns` (pattern names, in order) and `content` (block markup after them). The markup is checked first; with an error nothing is saved. Saves a draft unless `status` is given. Also takes `excerpt`, `parent`, `template` (from `list-templates`), `featured_image` (an image id) and `fields` (custom field values by name). | The post type's create capability; its publish capability for `publish` and `private` |
| `pds-blocks/list-content` | Lists the posts of a post type (`post_type`, default `page`; `search`, `per_page`) that you can edit. With `id`, returns that post's markup, template and custom field values. | Users who can edit posts; one post needs edit rights on it |
| `pds-blocks/update-content` | Updates a post (`id`): `title`, `status`, `excerpt`, `parent`, `template`, `featured_image`, `fields`, and its content when `patterns` or `content` are given (they replace the whole content, after the markup check). Only the fields given change. | Edit rights on the post; the publish capability for `publish` and `private` |
| `pds-blocks/trash-content` | Moves a post (`id`) to the trash. It can be restored for 30 days; nothing is deleted for good. Over REST it runs with `DELETE`. | Delete rights on the post |
| `pds-blocks/get-site` | Returns the site title and tagline, the front page and posts page, the permalink structure, the logo, the theme, the menus and menu locations, and the Phenix Navigation blocks in the theme's template parts with the menu each one shows (`menu_id`). | Users who can edit posts |
| `pds-blocks/update-site-settings` | Sets `title`, `tagline`, `front_page` (a published page; 0 shows the latest posts), `posts_page`, `permalinks` (`post-name`, `plain`, `day-and-name`, `month-and-name`), `logo` and `site_icon` (image ids). Only the settings given change. | Administrators |
| `pds-blocks/set-menu` | Creates a menu (`name`) from `items` (each a `page_id` or a `url`, a `title`, and `parent` as the position of an earlier item), or replaces the items of the menu with that name, and assigns it to a `location`. A Phenix Navigation block shows the menu of its location, or the menu whose name or slug is its `menu_id`. | Users who can edit theme options |
| `pds-blocks/list-templates` | Lists the block theme's templates and template parts: the parts each one uses, whether it prints a page title (`prints_title`), and the templates a page can use. With `name` (and `type`: `part` or `template`), returns that template's markup. | Users who can edit theme options |
| `pds-blocks/update-template` | Saves the site's own copy of a template or part (`name`, `type`, `content`) after the markup check, as the Site Editor does. **Appearance → Editor** can reset it to the theme's file. | Users who can edit theme options |
| `pds-blocks/upload-media` | Adds an image to the media library from a public `url`, or from `data` (the image bytes in base64, up to the upload limit), with `title`, `alt` and an optional `post_id`. JPEG, PNG, GIF, WebP or AVIF, read from the file. Returns the `id` and `url`. A URL on a local or private address is refused. | Users who can upload files |
| `pds-blocks/create-post-type` | Adds a Data Manager post type: `name`, `label`, `label_singular`, `supports`, `taxonomies`, `menu_icon`, `public`, `has_archive`, `hierarchical`. | Administrators (`manage_options`) |
| `pds-blocks/create-taxonomy` | Adds a Data Manager taxonomy: `name`, `label`, `label_singular`, `post_types`, `public`, `hierarchical`. | Administrators |
| `pds-blocks/create-field-group` | Adds a Data Manager field group: `name`, `label`, `post_types`, `taxonomies`, `position`, and `fields` (each with `name`, `type`, `label`, and optional `placeholder`, `default`, `help`, `required`, `options`). | Administrators |

A name that is already in use (a post type, taxonomy or field group) is refused. New post types and taxonomies are registered on the next request, and everything the abilities add can be edited in **Phenix Blocks → Data Manager**.

## Building a whole site

An agent finishes a site in this order: read the site (`get-site`, `list-templates`, `get-design-tokens`, `list-patterns`), upload images, create the pages from patterns with the business's own text, add the Data Manager items and their entries, then set the home page and post-name permalinks (`update-site-settings`), build the main menu at the header's location (`set-menu`) and replace the demo content of the header and footer (`update-template`). The [phenix-blocks skill](https://github.com/EngCode/phenix-blocks/tree/main/skills/phenix-blocks) has this workflow and the design rules to check the result against (sections 9 and 10).

## What the markup check covers

`check-markup` and `create-content` check what the server can check. They do **not** run each static block's `save()`, so they cannot see HTML that differs from what the block would save (the editor's "This block contains unexpected or invalid content"). Two ways to get markup the editor accepts:

- **Start from patterns.** `create-content` with `patterns` builds the content from the registered pattern markup, which is valid. Read a pattern with `list-patterns` to change it.
- **Serialize with the block's own `save()`.** The [phenix-blocks agent skill](https://github.com/EngCode/phenix-blocks/tree/main/skills/phenix-blocks) does this with `scripts/check.mjs` on a local test site.

## Running an ability

Over REST, as a logged-in user (cookie and `X-WP-Nonce`) or with an application password. Read-only abilities run with `GET`, `trash-content` with `DELETE` (input in the query string), the others with `POST`:

```bash
curl -u admin:APPLICATION_PASSWORD \
  "https://example.com/wp-json/wp-abilities/v1/abilities/pds-blocks/list-blocks/run?input[name]=phenix/button"

curl -u admin:APPLICATION_PASSWORD -X POST -H "Content-Type: application/json" \
  -d '{"input":{"title":"Home","patterns":["pds-blocks/hero-split","pds-blocks/cta-band"]}}' \
  https://example.com/wp-json/wp-abilities/v1/abilities/pds-blocks/create-content/run
```

With the MCP Adapter, the default MCP server lists the abilities through its `discover-abilities` tool and runs them with `execute-ability`. The permission check runs again for every call.

## Turning them off for MCP and REST

The abilities are public (listed in REST and MCP) by default. To keep them for PHP code only:

```php
add_filter('pds_abilities_public', '__return_false');
```

The permission checks are the same either way: a user can only do through an ability what they could do in the admin.
