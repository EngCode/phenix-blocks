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
        
        function pds_get_default_options($json_file = NULL) {
            //====> Read Once per Request <====//
            static $default_options = null;
            if (null !== $default_options && !$json_file) return $default_options;

            //====> Bundled Json File (a custom local path can be passed) <====//
            if (!$json_file) { $json_file = PDS_BLOCKS_PATH.'assets/json/default-options.json'; }
            if (!is_readable($json_file)) return array();

            //====> Define Options Data <====//
            $default_options = (array) json_decode((string) file_get_contents($json_file));

            //====> Add WooCommerce Option <====//
            if (isset($default_options["pds_core"]) && is_object($default_options["pds_core"])) {
                $default_options["pds_core"]->pds_core_woo = class_exists("woocommerce") ? "" : "on";
            }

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
         * Set Default Options for Phenix Blocks
         * @since Phenix Blocks 1.0
         * @return void
        */

        //===> Set default values here <===//
        function pds_blocks_default_values() {
            //===> Get Default Options <===//
            $default_options = pds_get_default_options();
            $is_reset_mode = get_option('pds_reset');

            //===> Check for the Options <===//
            if (!isset($default_options)) return;

            //===> Add Options if not Exist <===//
            foreach ($default_options as $key => $value) { add_option($key, $value); }

            //===> Reset Options <===//
            if (isset($is_reset_mode) && $is_reset_mode === "on" && isset($default_options[$is_reset_mode])) {
                //===> Reset Data <===//
                update_option($is_reset_mode, $default_options[$is_reset_mode]);
                //===> Turn Off Reset <===//
                update_option("pds_reset", "off");
            }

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

            //===> Update Theme Template Parts <===//
            if (function_exists('phenix_support')) {
                //===> Set Templates Parts <===//
                $template_parts_dir = get_template_directory()."/template-parts";
                $current_theme_parts = pds_get_theme_parts($template_parts_dir, 'php');
                update_option('theme_parts', $current_theme_parts);
            }
        }

        add_action('init', 'pds_blocks_default_values');
    endif;