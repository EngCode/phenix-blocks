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
         * The bundled default options (assets/json/pds-defaults.json), read from the plugin folder once per request
         * @since Phenix Blocks 1.0
         * @return void
        */
        
        function pds_get_default_options($json_file = NULL) {
            //====> Read Once per Request <====//
            static $default_options = null;
            if (null !== $default_options && !$json_file) return $default_options;

            //====> Bundled Json File (a custom local path can be passed) <====//
            if (!$json_file) { $json_file = PDS_BLOCKS_PATH.'assets/json/pds-defaults.json'; }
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

            //===> add_option() overwrites an option this request remembers as missing: look in the database again <===//
            wp_cache_delete('notoptions', 'options');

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
            if (function_exists('wp_set_option_autoload')) wp_set_option_autoload('pds_block_patterns', false);

            //===> Countries, from the bundled countries files <===//
            if (function_exists('pds_countries_register')) pds_countries_register();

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
            if (!function_exists('pds_get_options_list')) return;
            foreach (pds_get_options_list() as $option) { add_filter("default_option_{$option[0]}", 'pds_default_option_fallback', 10, 3); }
        });
    endif;

    //====> Theme Part and Card Options (PB-545): the theme's template-parts/**/*.json, completed by the Data Manager <====//
    if (!function_exists('pds_templates_meta_files')) :
        /**
         * The options the theme's template-parts JSON files declare (name, options, features); a child theme's file with the same name wins
         * @since Phenix Blocks 2.0.0-alpha.2
         * @return array name => array(features, options)
        */
        function pds_templates_meta_files() {
            $templates_meta = array();
            $folders = array_unique(array(get_template_directory().'/template-parts', get_stylesheet_directory().'/template-parts'));

            foreach ($folders as $folder) {
                if (!is_dir($folder)) continue;
                $files = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($folder, FilesystemIterator::SKIP_DOTS));
                foreach ($files as $file) {
                    if (strtolower($file->getExtension()) !== 'json' || $file->getSize() > 512 * KB_IN_BYTES) continue;
                    $json = json_decode((string) file_get_contents($file->getPathname()), true);
                    if (!is_array($json) || empty($json['name']) || !is_string($json['name'])) continue;
                    //===> Same shape as the themes' reader: the Theme Part block compares it as is <===//
                    $templates_meta[$json['name']] = array(
                        "features" => isset($json['features']) ? $json['features'] : null,
                        "options"  => isset($json['options']) ? $json['options'] : null,
                    );
                }
            }
            return $templates_meta;
        }
    endif;

    //===> Site Options of a Part (pds_parts_meta, from the Data Manager): cleaned, only the keys the theme does not declare <===//
    if (!function_exists('pds_parts_meta_clean')) :
        /**
         * Clean the Data Manager options of one part: key => array(type, value, label, choices)
         * @since Phenix Blocks 2.0.0-alpha.2
         * @return array
        */
        function pds_parts_meta_clean($options) {
            $clean = array();
            foreach ((array) $options as $key => $option) {
                $key    = preg_replace('/[^a-z0-9_-]/', '', strtolower((string) $key));
                $option = (array) $option;
                if ($key === '') continue;
                $type   = in_array($option['type'] ?? 'text', array('text', 'number', 'select', 'switch'), true) ? $option['type'] : 'text';
                $item   = array('type' => $type, 'value' => $type === 'switch' ? !empty($option['value']) : sanitize_text_field((string) ($option['value'] ?? '')));
                if (!empty($option['label'])) $item['label'] = sanitize_text_field((string) $option['label']);
                if ($type === 'select') {
                    $item['choices'] = array();
                    foreach ((array) ($option['choices'] ?? array()) as $choice) {
                        $choice = (array) $choice;
                        if (!isset($choice['value']) || $choice['value'] === '') continue;
                        $item['choices'][] = array('value' => sanitize_text_field((string) $choice['value']), 'label' => sanitize_text_field((string) ($choice['label'] ?? $choice['value'])));
                    }
                }
                $clean[$key] = $item;
            }
            return $clean;
        }
    endif;

    if (!function_exists('pds_templates_meta_register')) :
        /**
         * Build the pds_templates_meta option (the options of Theme Part and Card blocks): the theme's JSON files first,
         * then the options added in Data Manager → Theme Parts (pds_parts_meta), which complete them and never replace a theme key.
         * Themes had their own copy of this function behind function_exists(); the plugin's loads first, so theirs is skipped.
         * Runs with the theme parts scan, when the Data Manager opens and when pds_parts_meta is saved.
         * @since Phenix Blocks 2.0.0-alpha.2
         * @return array the templates meta
        */
        function pds_templates_meta_register() {
            $templates_meta = pds_templates_meta_files();

            //===> Data Manager Options: added after the theme's, for parts with or without a JSON file <===//
            foreach ((array) get_option('pds_parts_meta', array()) as $name => $part) {
                $part    = (array) $part;
                $options = pds_parts_meta_clean($part['options'] ?? array());
                if (!$options || !is_string($name) || $name === '') continue;
                if (!isset($templates_meta[$name])) $templates_meta[$name] = array("features" => null, "options" => array());
                $current = is_array($templates_meta[$name]["options"]) ? $templates_meta[$name]["options"] : array();
                $templates_meta[$name]["options"] = $current + $options;
            }

            ksort($templates_meta);
            if (get_option('pds_templates_meta') !== $templates_meta) update_option('pds_templates_meta', $templates_meta);
            return $templates_meta;
        }

        add_action('add_option_pds_parts_meta', 'pds_templates_meta_register');
        add_action('update_option_pds_parts_meta', 'pds_templates_meta_register');
        add_action('deleted_option', function ($option) { if ($option === 'pds_parts_meta') pds_templates_meta_register(); });
    endif;

    //===> The themes' copy also defined this one; the theme parts scan below replaces it <===//
    if (!function_exists('pds_templates_parts_register')) :
        /**
         * Rescan the theme's template-parts folder now (kept for themes that call it)
         * @since Phenix Blocks 2.0.0-alpha.2
         * @return void
        */
        function pds_templates_parts_register() { if (function_exists('pds_update_theme_parts')) pds_update_theme_parts(true); }
    endif;

    //====> Theme Template Parts List <====//
    if (!function_exists('pds_update_theme_parts')) :
        /**
         * Rescans the theme's template-parts folder into the pds_theme_parts option: admin screens at most every
         * 5 minutes, on theme switch and on a plugin version change (was: every request).
         * @since Phenix Blocks 2.0.0
         * @return void
        */
        function pds_update_theme_parts($force = false) {
            if (!function_exists('phenix_support') || !function_exists('pds_get_theme_parts')) return;
            if (!$force && get_transient('pds_theme_parts_scanned')) return;

            $current_theme_parts = pds_get_theme_parts(get_template_directory()."/template-parts", 'php');
            if (get_option('pds_theme_parts') !== $current_theme_parts) update_option('pds_theme_parts', $current_theme_parts);
            pds_templates_meta_register();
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
