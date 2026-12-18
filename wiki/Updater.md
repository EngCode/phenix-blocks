# Updater

`inc/pds-updater.php` (`PDS_Updater`) lets WordPress update the plugin from this repository's GitHub releases.

## How WordPress finds it

- `pds-blocks.php` loads `inc/pds-updater.php` only when the file exists. The WordPress.org package (`npm run dist:wporg`) leaves the file and the `Update URI` header out, so wordpress.org updates those sites; the Optimization page shows the Updates section only when `PDS_Updater` is loaded.

- The plugin header has `Update URI: https://github.com/EngCode/phenix-blocks`. WordPress then never compares the plugin with wordpress.org; it calls the `update_plugins_github.com` filter instead. `checkUpdate()` answers that filter.
- **`latestRelease()`** reads `https://api.github.com/repos/EngCode/phenix-blocks/releases?per_page=30` without a token:
  - The result is cached for 12 hours in the site transient `pds_updater_release`, or `pds_updater_release_pre` when pre-releases are on.
  - An error or a rate limit caches "no release" for 1 hour.
- **`pickRelease()`** takes the highest version that:
  - is published (not a draft);
  - is a full release, unless pre-releases are on;
  - has the same major version as the installed plugin (`(int) PDS_BLOCKS_VERSION`), so 1.x never jumps to 2.x;
  - has a `pds-blocks-<version>.zip` asset. That is the ZIP the release workflow builds, not GitHub's source zipball.
- **`checkUpdate()`** offers that release when its version is higher than `PDS_BLOCKS_VERSION`.

## Channels

`includePrereleases()` returns `true` when `pds_update_prerelease === 'on'`. While the option has never been saved, it returns `true` if the installed version is a pre-release (it contains a `-`). Changing the option clears both caches and `update_plugins`.

## The rest of the class

| Method | Hook | Does |
|---|---|---|
| `details()` | `plugins_api` | The **View details** popup: version, dates, requirements and the release notes, converted from Markdown by `notesToHtml()` |
| `keepFolderName()` | `upgrader_source_selection` | Renames the unzipped folder to the installed folder name, so the plugin stays active |
| `rowLinks()` | `plugin_row_meta` | A **Check for updates** link on the Plugins screen (for users who can `update_plugins`) |
| `checkNow()` | `admin_post_pds_check_updates` | Clears the caches and `update_plugins` (nonce `pds_check_updates`), then redirects back |
| `clearCache()` | — | Deletes both release transients |

## v1.x

`v1.x` has the same class from 1.5.9 on. Sites on 1.3–1.5.8 have no updater: they need one manual ZIP install of a current 1.5.x, and after that updates show in wp-admin.

## Releasing

See [Build and Release](Build-and-Release#releases). The tag must match the plugin header, and the release must carry the ZIP, or the updater won't offer it.
