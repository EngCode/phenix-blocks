# Testing

There is no automated editor test suite yet (PB-113). A change is done when the checks below pass for the parts it touches.

## Every change

| Check | Command |
|---|---|
| PHP syntax (CI runs PHP 8.0, 8.3 and 8.4) | `php -l <file>` for each changed PHP file |
| No PHP 8.1+ syntax | read the diff: no enums, `readonly`, first-class callables, `never` or new-in-initializers |
| TypeScript | `npx tsc --noEmit -p src/scripts/tsconfig.json` |
| Build | `npm run build`, or the part you changed (`build:ts`, `build:sass`, `blocks:build`) |
| Admin CSS scope | runs inside `build:sass` (`check:admin-css`) |
| Icon lists | `npm run icons -- --check` |
| Docs | `npm run docs:check`; after changing a block, option, hook or control, run `npm run docs:ref` first |
| No generated file edited by hand | `git diff -- assets` only shows rebuilt files |

## By area

- **A block or a control.**
  - Test in the block editor: the canvas is an iframe, so `document` inside a block is the iframe's.
  - Add the block, change each option you touched, save, reload, and check that the block is still valid.
  - Check the front end too, and the Site Editor for blocks used in templates.
- **Static block markup.** Run the validation check below on real content before and after the change.
- **Dynamic blocks.**
  - Render real content before and after the change, and compare. A script that renders every `phenix/*` block of the local network with `render_block()` and diffs the output catches regressions quickly.
  - Also render a block with hostile attributes (`x" onmouseover="…`, a `<script>` tag name, `../` in template names) and check that the output is escaped. See [Security](Security).
- **Layout, spacing or icons.** Test RTL: set the site language to Arabic, or use an RTL site of the network.
- **WooCommerce files.** Test with WooCommerce active and **Enable WooCommerce** on. See [WooCommerce](WooCommerce).
- **Permissions.** Create temporary users (contributor, author, editor, subscriber), call the endpoint or screen as each one, then delete the users. On a multisite, use `wpmu_create_user()` and `add_user_to_blog()`.
- **Options.** Test both a fresh value and the bundled default (delete the option and reload).

## Block validation on real content

To find out how many saved blocks the editor will reject:

1. Collect every saved instance of the block from the database, across the network: the raw block comment and HTML for each one.
2. Open a page that loads the block editor scripts: an editor screen, or a temporary admin page that enqueues the block scripts.
3. Run `wp.blocks.parse()` on each saved block and count the blocks with `isValid === false`. Group them by the first difference between the saved and the expected HTML.
4. Make the change, rebuild, and run it again. The count must not go up. A deprecation should bring it down.

The Text block work (PB-204) used this check on 15,003 saved blocks: 767 were invalid before and 127 after. The 127 come from older renderer output.

## PHP checks against WordPress

Run small scripts against the local site with the PHP CLI:

```php
<?php
$_SERVER['HTTP_HOST'] = 'phenix-projects.test'; $_SERVER['REQUEST_URI'] = '/';
require 'C:/laragon/www/phenix-projects/wp-load.php';
echo render_block(array('blockName' => 'phenix/taxonomies', 'attrs' => array(/* … */), 'innerBlocks' => array(), 'innerHTML' => '', 'innerContent' => array()));
```

Keep these scripts outside the repository, and clean up any users or posts they create.

## Before a release

1. Run CI on the branch, and run `npm run build` with the result committed.
2. Install the release ZIP on a test site.
3. Check the update notice ([Updater](Updater)), activate the plugin, open the editor and look at the front end.
4. For a v1.x release, test on PHP 8 / WordPress 6.8, and install it over 1.3–1.5.x.
