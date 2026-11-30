<?php
    /**
     * Main Admin Page for Phenix Blocks
     * @since Phenix WP 1.0
     * @return void
    */
    if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

    //====> Default Options Data <====//
    if (!function_exists('pds_get_default_options')) :
        /**
         * Register Default Options for Phenix Blocks
         * @since Phenix Blocks 1.0
         * @return void
        */
        
        function pds_get_default_options($json_url = NULL) {
            //====> Read Once per Request <====//
            static $bundled = null;

            //====> A custom remote JSON can still be passed (old behaviour, cached for a day) <====//
            if ($json_url && preg_match('#^https?://#', $json_url)) {
                $cached = get_transient('pds_default_options_remote');
                if (false !== $cached) return $cached;
                $remote = (array) json_decode(wp_remote_retrieve_body(wp_remote_get($json_url)));
                set_transient('pds_default_options_remote', $remote, DAY_IN_SECONDS);
                return $remote;
            }

            //====> Bundled defaults shipped with this version of the plugin <====//
            if (null === $bundled) {
                $json_file = PDS_BLOCKS_PATH . 'assets/json/default-options.json';
                $bundled = is_readable($json_file) ? (array) json_decode((string) file_get_contents($json_file)) : array();
            }

            return $bundled;
        }
    endif;

    //====> Remove the old remote defaults cache (fetched from jsDelivr @latest before 1.5.8) <====//
    if (!function_exists('pds_remove_remote_defaults_cache')) :
        function pds_remove_remote_defaults_cache() {
            if (get_transient('pds_default_options') !== false) delete_transient('pds_default_options');
        }

        add_action('admin_init', 'pds_remove_remote_defaults_cache');
    endif;

    //====> Set Default Options <====//
    if (!function_exists('pds_blocks_default_values') && function_exists('pds_get_default_options')) :
        /**
         * Adds the bundled default options once per plugin version (activation, install or update).
         * add_option() never overwrites a stored value. Other requests only read pds_defaults_version (autoloaded).
         * @since Phenix Blocks 1.0 (version check since 1.5.9)
         * @return void
        */
        function pds_blocks_default_values($force = false) {
            if (!$force && get_option('pds_defaults_version') === PDS_BLOCKS_VERSION) return;

            //===> Add Options if not Exist (the read fallback is off meanwhile, so add_option sees what is really stored) <===//
            $GLOBALS["pds_defaults_writing"] = true;
            foreach (pds_get_default_options() as $key => $value) { add_option($key, $value); }
            $GLOBALS["pds_defaults_writing"] = false;

            //====> Default (Loading Screen) <====//
            if (!is_array(get_option("pds_loading"))) {
                add_option("pds_loading", array(
                    "code" => "",
                    "type" => "image",
                    "showText" => "on",
                    "background" => "var(--body-bg)",
                    "text" => __('Loading', "pds-blocks"),
                    "image" => plugin_dir_url(__DIR__)."assets/img/loading.svg",
                ));
            }

            update_option('pds_defaults_version', PDS_BLOCKS_VERSION, true);
            pds_update_theme_parts(true);
        }

        add_action('init', 'pds_blocks_default_values');
        add_action('pds_blocks_active', function () { pds_blocks_default_values(true); });
    endif;

    //====> Missing Option = Bundled Default <====//
    if (!function_exists('pds_default_option_fallback')) :
        /**
         * get_option() of a plugin option that isn't stored returns its bundled default (the JSON is read only then).
         * @since Phenix Blocks 1.5.9
         * @return mixed
        */
        function pds_default_option_fallback($default, $option, $passed_default) {
            if ($passed_default || !empty($GLOBALS["pds_defaults_writing"])) return $default;
            $defaults = pds_get_default_options();
            return array_key_exists($option, $defaults) ? $defaults[$option] : $default;
        }

        add_action('plugins_loaded', function () {
            if (!function_exists('get_pds_options_list')) return;
            foreach (get_pds_options_list() as $option) { add_filter("default_option_{$option[0]}", 'pds_default_option_fallback', 10, 3); }
        });
    endif;

    //====> Theme Template Parts List <====//
    if (!function_exists('pds_update_theme_parts')) :
        /**
         * Rescans the theme's template-parts folder into the theme_parts option: admin screens at most every
         * 5 minutes, on theme switch and on a plugin version change (was: every request).
         * @since Phenix Blocks 1.5.9
         * @return void
        */
        function pds_update_theme_parts($force = false) {
            if (!function_exists('phenix_support') || !function_exists('pds_get_theme_parts')) return;
            if (!$force && get_transient('pds_theme_parts_scanned')) return;

            $current_theme_parts = pds_get_theme_parts(get_template_directory()."/template-parts", 'php');
            if (get_option('theme_parts') !== $current_theme_parts) update_option('theme_parts', $current_theme_parts);
            set_transient('pds_theme_parts_scanned', 1, 5 * MINUTE_IN_SECONDS);
        }

        add_action('admin_init', 'pds_update_theme_parts');
        add_action('after_switch_theme', function () { pds_update_theme_parts(true); });
    endif;

    //====> Reset an Option to its Bundled Default <====//
    if (!function_exists('pds_apply_reset')) :
        /**
         * pds_reset holds the name of an option to reset (set through the options REST endpoint, which checks
         * manage_options and the REST nonce). The option goes back to its bundled default, then pds_reset is "off".
         * Names without a bundled default are ignored.
         * @since Phenix Blocks 1.5.9
         * @return void
        */
        function pds_apply_reset($old_value, $value = null) {
            $target = is_string($value) ? $value : (is_string($old_value) && $value === null ? $old_value : '');
            if ($target === '' || $target === 'off' || !current_user_can('manage_options')) return;

            $defaults = pds_get_default_options();
            if ($target !== 'pds_reset' && array_key_exists($target, $defaults)) update_option($target, $defaults[$target]);

            remove_action('update_option_pds_reset', 'pds_apply_reset', 10);
            update_option('pds_reset', 'off');
            add_action('update_option_pds_reset', 'pds_apply_reset', 10, 2);
        }

        add_action('update_option_pds_reset', 'pds_apply_reset', 10, 2);
        add_action('add_option_pds_reset', function ($option, $value) { pds_apply_reset(null, $value); }, 10, 2);
    endif;
