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
         * The bundled default options (assets/json/default-options.json), read once per request
         * @since Phenix Blocks 1.0
         * @return void
        */
        
        function pds_get_default_options($json_file = NULL) {
            //====> Read Once per Request <====//
            static $default_options = null;
            if (null !== $default_options && !$json_file) return $default_options;

            //====> Bundled Json File (a custom local path can be passed) <====//
            if (!$json_file) { $json_file = PDS_BLOCKS_PATH.'assets/json/default-options.json'; }
            if (!is_readable($json_file)) return array();

            //====> Define Options Data <====//
            $default_options = (array) json_decode((string) file_get_contents($json_file));

            return $default_options;
        }
    endif;

    //====> Remove the Cached Remote Defaults (v1.x) <====//
    if (!function_exists('pds_remove_remote_defaults_cache')) :
        function pds_remove_remote_defaults_cache() {
            if (get_option('pds_cdn') === false && get_transient('pds_default_options') === false) return;
            delete_transient('pds_default_options');
            delete_option('pds_cdn');
        }

        add_action('admin_init', 'pds_remove_remote_defaults_cache');
    endif;

    //====> Set Default Options <====//
    if (!function_exists('pds_blocks_default_values') && function_exists('pds_get_default_options')) :
        /**
         * Adds the bundled default options once per plugin version (activation, install or update).
         * add_option() never overwrites a stored value. Other requests only read pds_defaults_version (autoloaded).
         * @since Phenix Blocks 1.0 (version check since 2.0.0)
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

            //===> Patterns Hold Full Markup: Not Autoloaded, Read Only Where Patterns Are Used (PB-199) <===//
            if (function_exists('wp_set_option_autoload')) wp_set_option_autoload('block_patterns', false);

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
         * @since Phenix Blocks 2.0.0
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
         * @since Phenix Blocks 2.0.0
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
         * @since Phenix Blocks 2.0.0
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
