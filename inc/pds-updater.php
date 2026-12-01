<?php
/**
 * Plugin updates from GitHub Releases (EngCode/phenix-blocks)
 *
 * The plugin header has "Update URI: https://github.com/EngCode/phenix-blocks", so WordPress never matches
 * it against wordpress.org and asks the update_plugins_github.com filter instead. The latest release is read
 * from the public GitHub API without a token and cached for 12 hours. The package is the ZIP the release
 * workflow attaches (pds-blocks-<version>.zip), not GitHub's source zipball.
 *
 * Channels: stable releases only, or also pre-releases (alpha, beta, rc) when "Include pre-releases" is on.
 * Only releases of the installed major version are offered (2.x stays on 2.x).
 *
 * @since Phenix Blocks 2.0.0
 */

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

if (!class_exists('PDS_Updater')) :
    class PDS_Updater {
        const REPO = 'EngCode/phenix-blocks';
        const CACHE = 'pds_updater_release';
        const CACHE_TIME = 12 * HOUR_IN_SECONDS;
        const RETRY_TIME = HOUR_IN_SECONDS;

        /**
         * Plugin basename (folder/pds-blocks.php) and slug (folder name)
         * @return string
         */
        public static function basename() { return plugin_basename(PDS_BLOCKS_PATH . 'pds-blocks.php'); }
        /**
         * The installed plugin folder name
         * @since Phenix Blocks 1.0
         * @return string
        */
        public static function slug() { return dirname(self::basename()); }

        /**
         * Pre-releases are on when the option says so; before it is saved, on for installs of a pre-release version
         * @return bool
         */
        public static function includePrereleases() {
            $option = get_option('pds_update_prerelease', null);
            if ($option === null || $option === false) return str_contains(PDS_BLOCKS_VERSION, '-');
            return $option === 'on';
        }

        /**
         * Newest matching release: array(version, package, url, notes, published) or null
         * @return array|null
         */
        public static function latestRelease() {
            $cache_key = self::CACHE . (self::includePrereleases() ? '_pre' : '');
            $cached = get_site_transient($cache_key);
            if (is_array($cached)) return $cached['release'];

            $response = wp_remote_get('https://api.github.com/repos/' . self::REPO . '/releases?per_page=30', array(
                'timeout' => 10,
                'headers' => array('Accept' => 'application/vnd.github+json', 'User-Agent' => 'pds-blocks-updater'),
            ));

            //===> Errors and rate limits: no update, try again in an hour <===//
            if (is_wp_error($response) || wp_remote_retrieve_response_code($response) !== 200) {
                set_site_transient($cache_key, array('release' => null), self::RETRY_TIME);
                return null;
            }

            $release = self::pickRelease(json_decode(wp_remote_retrieve_body($response), true));
            set_site_transient($cache_key, array('release' => $release), self::CACHE_TIME);
            return $release;
        }

        /**
         * Highest version among published releases of the installed major version that carry the plugin ZIP
         * @return array|null
         */
        public static function pickRelease($releases) {
            if (!is_array($releases)) return null;
            $major = (int) PDS_BLOCKS_VERSION;
            $best = null;

            foreach ($releases as $release) {
                if (!is_array($release) || !empty($release['draft'])) continue;
                if (!empty($release['prerelease']) && !self::includePrereleases()) continue;

                $version = ltrim((string) ($release['tag_name'] ?? ''), 'vV');
                if ($version === '' || (int) $version !== $major) continue;

                $package = '';
                foreach ((array) ($release['assets'] ?? array()) as $asset) {
                    if (preg_match('/^pds-blocks-[^\/]+\.zip$/', (string) ($asset['name'] ?? ''))) { $package = (string) $asset['browser_download_url']; break; }
                }
                if ($package === '') continue;

                if ($best === null || version_compare($version, $best['version'], '>')) {
                    $best = array(
                        'version'   => $version,
                        'package'   => esc_url_raw($package),
                        'url'       => esc_url_raw((string) ($release['html_url'] ?? 'https://github.com/' . self::REPO . '/releases')),
                        'notes'     => (string) ($release['body'] ?? ''),
                        'published' => (string) ($release['published_at'] ?? ''),
                    );
                }
            }

            return $best;
        }

        /**
         * update_plugins_github.com: offer the release when it is newer than the installed version
         * @return array|false
         */
        public static function checkUpdate($update, $plugin_data, $plugin_file) {
            if ($plugin_file !== self::basename()) return $update;
            $release = self::latestRelease();
            if (!$release || !version_compare($release['version'], PDS_BLOCKS_VERSION, '>')) return $update;

            return array(
                'id'           => 'github.com/' . self::REPO,
                'slug'         => self::slug(),
                'version'      => $release['version'],
                'url'          => $release['url'],
                'package'      => $release['package'],
                'requires'     => $plugin_data['RequiresWP'] ?? '7.0',
                'requires_php' => $plugin_data['RequiresPHP'] ?? '8.0',
            );
        }

        /**
         * plugins_api: the "View version x details" popup, with the release notes as the changelog
         * @return object|false|WP_Error
         */
        public static function details($result, $action, $args) {
            if ($action !== 'plugin_information' || ($args->slug ?? '') !== self::slug()) return $result;
            $release = self::latestRelease();
            $data = get_plugin_data(PDS_BLOCKS_PATH . 'pds-blocks.php', false, false);

            return (object) array(
                'name'          => $data['Name'],
                'slug'          => self::slug(),
                'version'       => $release['version'] ?? PDS_BLOCKS_VERSION,
                'author'        => $data['Author'],
                'homepage'      => $data['PluginURI'],
                'requires'      => $data['RequiresWP'],
                'requires_php'  => $data['RequiresPHP'],
                'last_updated'  => $release['published'] ?? '',
                'download_link' => $release['package'] ?? '',
                'sections'      => array(
                    'description' => wp_kses_post(wpautop($data['Description'])),
                    'changelog'   => $release ? self::notesToHtml($release['notes'], $release['url']) : esc_html__('No release information is available right now.', 'pds-blocks'),
                ),
            );
        }

        /**
         * Release notes (Markdown from changelog.md) to simple, escaped HTML
         * @return string
         */
        public static function notesToHtml($markdown, $url) {
            $html = ''; $in_list = false;
            foreach (preg_split('/\r?\n/', trim($markdown)) as $line) {
                $text = esc_html(trim($line));
                $text = preg_replace('/`([^`]+)`/', '<code>$1</code>', $text);
                $text = preg_replace('/\*\*([^*]+)\*\*/', '<strong>$1</strong>', $text);
                if (preg_match('/^[-*] (.*)$/', $text, $m)) { if (!$in_list) { $html .= '<ul>'; $in_list = true; } $html .= '<li>' . $m[1] . '</li>'; continue; }
                if ($in_list) { $html .= '</ul>'; $in_list = false; }
                if (preg_match('/^#{1,6} (.*)$/', $text, $m)) $html .= '<h4>' . $m[1] . '</h4>';
                elseif ($text !== '') $html .= '<p>' . $text . '</p>';
            }
            if ($in_list) $html .= '</ul>';
            return $html . '<p><a href="' . esc_url($url) . '" target="_blank" rel="noopener">' . esc_html__('Release on GitHub', 'pds-blocks') . '</a></p>';
        }

        /**
         * upgrader_source_selection: the unzipped folder keeps the installed folder name (pds-blocks)
         * @return string|WP_Error
         */
        public static function keepFolderName($source, $remote_source, $upgrader, $hook_extra = array()) {
            if (($hook_extra['plugin'] ?? '') !== self::basename()) return $source;
            global $wp_filesystem;

            $wanted = trailingslashit($remote_source) . self::slug() . '/';
            if (trailingslashit($source) === $wanted) return $source;
            if (!$wp_filesystem || !$wp_filesystem->move($source, $wanted, true)) {
                return new WP_Error('pds_updater_folder', __('Phenix Blocks: could not rename the update folder.', 'pds-blocks'));
            }
            return $wanted;
        }

        /**
         * Plugins screen: "Check for updates" link under the plugin description
         * @return array
         */
        public static function rowLinks($links, $file) {
            if ($file !== self::basename() || !current_user_can('update_plugins')) return $links;
            $url = wp_nonce_url(admin_url('admin-post.php?action=pds_check_updates'), 'pds_check_updates');
            $links[] = '<a href="' . esc_url($url) . '">' . esc_html__('Check for updates', 'pds-blocks') . '</a>';
            return $links;
        }

        /**
         * admin-post.php?action=pds_check_updates: clear the cache, ask WordPress to check again, back to Plugins
         * @return void
         */
        public static function checkNow() {
            if (!current_user_can('update_plugins')) wp_die(esc_html__('Sorry, you are not allowed to update plugins.', 'pds-blocks'), 403);
            check_admin_referer('pds_check_updates');
            self::clearCache();
            delete_site_transient('update_plugins');
            wp_update_plugins();
            wp_safe_redirect(admin_url('plugins.php?plugin_status=upgrade'));
            exit;
        }

        /**
         * Drop the cached release (also when the pre-release choice changes)
         * @return void
         */
        public static function clearCache() {
            delete_site_transient(self::CACHE);
            delete_site_transient(self::CACHE . '_pre');
        }

        /**
         * Hooks
         * @return void
         */
        public static function init() {
            add_filter('update_plugins_github.com', array(__CLASS__, 'checkUpdate'), 10, 3);
            add_filter('plugins_api', array(__CLASS__, 'details'), 20, 3);
            add_filter('upgrader_source_selection', array(__CLASS__, 'keepFolderName'), 10, 4);
            add_filter('plugin_row_meta', array(__CLASS__, 'rowLinks'), 10, 2);
            add_action('admin_post_pds_check_updates', array(__CLASS__, 'checkNow'));
            add_action('update_option_pds_update_prerelease', function () { PDS_Updater::clearCache(); delete_site_transient('update_plugins'); });
            add_action('add_option_pds_update_prerelease', function () { PDS_Updater::clearCache(); delete_site_transient('update_plugins'); });
        }
    }

    PDS_Updater::init();
endif;
