<?php
    /**
     * Main Admin Page for Phenix Blocks
     * @since Phenix WP 1.0
     * @return void
    */

    if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;
    
    //=====> Phenix Blocks Admin <=====//
    if (!function_exists('pds_admin_menu')) :
        /**
         * Add the Design System, Data Manager and Optimization admin pages, and move Comments and Core Updates in the admin menu
         * @since Phenix Blocks 1.0
         * @return void
        */

        function pds_admin_menu() {
            
            //===> General Settings <===//
            add_menu_page(
                __('Phenix Settings', "pds-blocks"),
                __('Design System', "pds-blocks"),
                'manage_options',
                'pds-admin',
                'pds_admin_page',
                plugin_dir_url(__DIR__).'assets/img/px-logo/px-dashicon.svg', 60
            );
            
            //===> Data Collection <===//
            add_submenu_page('pds-admin',
                __('Phenix Data Manager', "pds-blocks"),
                __('Data Manager', "pds-blocks"),
                'manage_options',
                'pds-data-collection',
                'pds_data_collection'
            );

            //===> Optimization <===//
            add_submenu_page('pds-admin',
                __('Phenix Optimization', "pds-blocks"),
                __('Optimization', "pds-blocks"),
                'manage_options',
                'pds-optimization',
                'pds_optimization_page'
            );

            
            //===> Remove Menu Items <===//
            // $removable = ['edit-comments.php'];
            // foreach ($removable as $item) { remove_menu_page($item); }

            //===> Remove Sub Menu Items <===//
            $removable_sub = [
                ['blocks-product-editor-for-woocommerce', 'wp-support-forum']
            ];

            foreach ($removable_sub as $item) { remove_submenu_page(...$item); }

            //===> Organize Menu Items <===//
            $movable = [
                ['users.php', null, __('Comments', "pds-blocks"), 'manage_options', 'edit-comments.php'],
                ['options-general.php', null, __('Core Updates', "pds-blocks"), 'manage_options', 'update-core.php'],
            ];

            foreach ($movable as $item) { add_submenu_page(...$item); }
        }

        add_action('admin_menu', 'pds_admin_menu', 99);
    endif;

    //====> Include Admin Components <====//
    include(dirname(__FILE__) . '/modules/toggle-controls.php');
    //====> Include Tools Modules <====//
    include(dirname(__FILE__) . '/modules/api-creator.php');
    include(dirname(__FILE__) . '/modules/cpt-creator.php');
    include(dirname(__FILE__) . '/modules/tax-creator.php');
    include(dirname(__FILE__) . '/modules/page-creator.php');
    include(dirname(__FILE__) . '/modules/metabox-creator.php');
    include(dirname(__FILE__) . '/modules/pattern-creator.php');
    include(dirname(__FILE__) . '/modules/patterns-migration.php');
    include(dirname(__FILE__) . '/modules/block-migration.php');

    /**===> Options List { properties by order }
     *** option_name,
     *** option_page,
     *** show_in_rest
    <===*/
    /**
     * The plugin options: array(name, settings group, readable/writable through the /options endpoint)
     * @since Phenix Blocks 1.0
     * @return array
    */
    function pds_get_options_list() {
        //===> .... <===//
        $pds_options = array(
            //===> Data Collection <===//
            array('pds_types', 'pds-data-collection', true),
            array('pds_metabox', 'pds-data-collection', true),
            array('pds_taxonomies', 'pds-data-collection', true),
            array('pds_menu_locations', 'pds-data-collection', true),
            //===> Old Data Manager patterns: no screen since PB-315; kept so imports of older data are copied to editor patterns <===//
            array('pds_block_patterns', 'pds-data-collection', true),
            array('pds_users_roles', 'pds-data-collection', true),
            array('pds_theme_parts', 'pds-data-collection', true),
            array('pds_countries_list', 'pds-data-collection', true),
            array('pds_theme_templates', 'pds-data-collection', true),
            array('pds_templates_meta', 'pds-data-collection', true),
            array('pds_parts_meta', 'pds-data-collection', true),
            array('pds_custom_pallete', 'pds-data-collection', true),
    
            //===> General Settings <===//
            array('pds_gfonts', 'pds-admin', true),
            array('pds_template_parts', 'pds-general', true),
            array('pds_fonts', 'pds-admin', true),
            array('pds_custom_fonts', 'pds-admin', true, array('type' => 'array', 'default' => array())),
            array('pds_icon_font', 'pds-admin', true),
            array('pds_icon_font_key', 'pds-admin', true),
            array('pds_gfonts_api_key', 'pds-admin', true),
            array('pds_reset', 'pds-data-collection', true),

            //===> Loading Screen (Design System page) <===//
            array('pds_loading', 'pds-admin', true),
            array('pds_loading_enable', 'pds-admin', true),
    
            //===> Optimization (Optimization page, its own form: a save on one page leaves the other page's options alone) <===//
            array('pds_head_cleaner', 'pds-optimization', true),
            array('pds_wpc7_cleaner', 'pds-optimization', true),
            array('pds_newsletter_css', 'pds-optimization', true),
            array('pds_jquery_remove', 'pds-optimization', true),
            array('pds_blocks_optimizer', 'pds-optimization', true),
            array('pds_remove_layout_support', 'pds-optimization', true),
            array('pds_excerpt_length', 'pds-optimization', true),
            array('pds_woo_css', 'pds-optimization', true),
            array('pds_woo_js', 'pds-optimization', true),
            array('pds_woo_status', 'pds-optimization', true),
            array('pds_enable_thumbnails_sizes', 'pds-optimization', true),
            array('pds_image_sizes', 'pds-optimization', true),
            array('pds_keep_original_images', 'pds-optimization', true),
            array('pds_remove_adminbar_spacing', 'pds-optimization', true),
            array('pds_image_metadata', 'pds-optimization', true),
            array('pds_remove_menu_ids', 'pds-optimization', true),
            array('pds_missing_image_alt', 'pds-optimization', true),
            array('pds_update_prerelease', 'pds-optimization', true),
        );

        //===> Return Options <===//
        return $pds_options;
    }

    //====> Create Options <====//
    /**
     * Register every plugin option with register_setting(), only on options.php (where the plugin's settings forms are saved)
     * @since Phenix Blocks 1.0
     * @return void
    */
    function pds_create_options() {
        //===> The settings are only needed to save the forms; the /options endpoint and get_option() don't use them <===//
        global $pagenow;
        if ($pagenow !== 'options.php') return;

        //===> Grape Options List <===//
        $pds_options_list = pds_get_options_list();

        //===> Register Options <===//
        foreach ($pds_options_list as $option) {
            //===> Register the Option: every value is cleaned before it is saved (inc/pds-options.php) <===//
            $option_name = $option[0];
            register_setting($option[1], $option_name, array_merge($option[3] ?? array(), array(
                'sanitize_callback' => function ($value) use ($option_name) { return pds_sanitize_option_value($option_name, $value); },
            )));
        }
    }

    add_action('admin_init', 'pds_create_options');

    //====> Phenix Admin [General Settings] <====//
    if (!function_exists('pds_admin_page')) :
        /**
         * Design System screen (admin/main.php)
         * @since Phenix Blocks 1.0
         * @return void
        */

        function pds_admin_page () {
            include(dirname(__FILE__) . '/main.php');
        };
    endif;

    //====> Phenix Admin [Optimization] <====//
    if (!function_exists('pds_optimization_page')) :
        /**
         * Optimization screen (admin/optimization.php)
         * @since Phenix Blocks 1.8.1
         * @return void
        */
        function pds_optimization_page () {
            include(dirname(__FILE__) . '/optimization.php');
        };
    endif;

    //====> Phenix Admin [Data Collection] <====//
    if (!function_exists('pds_data_collection')) :
        /**
         * Create Admin Pages for Phenix Blocks
         * @since Phenix Blocks 1.0
         * @return void
        */

        //===> Data Collection <===//
        /**
         * Data Manager screen (admin/data-collection.php)
         * @since Phenix Blocks 1.0
         * @return void
        */
        function pds_data_collection () {
            include(dirname(__FILE__) . '/data-collection.php');
        };
    endif;

    //====> API Endpoint for [All Options] <====//
    add_action('rest_api_init', function() {
        //====> Create PDS Endpoint ====//
        pds_add_api(array(
            "api_slug"   => '/options',
            //===> Data Parameters <===//
            "api_props"  => array('options' => [
				'validate_callback' => function( $param, $request, $key ) {
					return is_array($param);
				},
			]),
            //===> Reading Permission (the block editor reads it) <===//
            "read_prem"  => function () {
                return current_user_can('edit_posts');
            },
            //===> Editing Permission <===//
            "write_prem" => function () {
                $nonce = isset($_SERVER['HTTP_X_WP_NONCE']) ? sanitize_text_field(wp_unslash($_SERVER['HTTP_X_WP_NONCE'])) : '';
                if (!wp_verify_nonce($nonce, 'wp_rest')) return false;
                return current_user_can('manage_options');
            },
            //===> Get Option Method <===//
            "get_method" => function($request) {
                $pds_options_list = pds_get_options_list();
                //===> Define Options List <===//
                $current_options = array();

                //===> Get Option Value <===//
                foreach ($pds_options_list as $option) {
                    //===> Define Data <===//
                    $option_name = $option[0];
                    $option_api  = false;
                    if (isset($option[2])) { $option_api = $option[2]; }

                    //===> The Google Fonts key is for admins only <===//
                    if ($option_name === 'pds_gfonts_api_key' && !current_user_can('manage_options')) { continue; }

                    //===> Options with API Enabled <===// 
                    if ($option_api) {
                        $current_options[$option_name] = get_option($option_name);
                    }
                }

                //===> Return Options <===//
                return $current_options;
            },
            //===> Set Option Method <===//
            "set_method" => function($request) {
                //===> Get Request Data <===//
                $params = $request->get_params();

                //===> Set Response Data <===//
                $response = array();
                $response['response'] = 'Success Data has been Set.';

                //===> Only the Plugin's Own Options (with API enabled) can be Saved <===//
                $allowed = array();
                foreach (pds_get_options_list() as $option) {
                    if (!empty($option[2])) { $allowed[] = $option[0]; }
                }

                //===> Update Options <===//
                $response['data'] = array();
                $response['skipped'] = array();
                $renamed = pds_option_renames();
                foreach ($params as $option => $value) {
                    //===> Exports made before 1.9.1 use the old names <===//
                    $option = $renamed[$option] ?? $option;
                    if (in_array($option, $allowed, true)) {
                        $value = pds_sanitize_option_value($option, $value);
                        //===> Patterns Hold Full Markup: Never Autoloaded (PB-199) <===//
                        update_option($option, $value, $option === 'pds_block_patterns' ? false : null);
                        $response['data'][$option] = $value;
                    } else {
                        $response['skipped'][] = $option;
                    }
                }

                //===> Return Success <===//
                return $response;
            },
        ));
    });

    //====> Set Menu Locations <====//
    if (get_option("pds_menu_locations")) {
        //===> Get Current Locations
        $current_locations = get_option("pds_menu_locations");

        //===> Menu Locations Fallback <===//
        if (!$current_locations[0]) {
            //===> Create new Menu Format <====//
            $menu_locations = array();
            //===> Add the Previous Menu Data <===//
            foreach ($current_locations as $key => $value) {
                array_push($menu_locations, array('title' => $value, 'name'  => $key));
            }
            //===> Update the Menu Locations <===//
            update_option("pds_menu_locations", $menu_locations);
        } else {
            //====> Set Menu Locations <====//
            foreach ($current_locations as $location) {
                $location = (array) $location;
                register_nav_menu($location['name'], $location['title']);
            }
        }
    }

    //===> Set Post-Types <===//
    if (get_option('pds_types')) :
        //===> Define GB Types <===//
        $pds_gb_cpt = array();
        global $pds_gb_cpt;

        //===> Get Post-Types <===//
        foreach(get_option('pds_types') as $post_type) {
            $post_type = (array) $post_type;
            //===> if is Posts Disable Core <===//
            if ($post_type["name"] == "post") {
                add_action('admin_menu', function() {
                    remove_menu_page('edit.php'); 
                });
            }

            //===> if the Post-Type is Enabled <===//
            if(isset($post_type['enable']) && $post_type['enable'] == true) {
                pds_cpt_create($post_type);
            }

            //===> Disable Gutenberg for the Post-Type <===//
            if (isset($post_type['disable-editor']) && $post_type['disable-editor'] === true) {
                $pds_gb_cpt[$post_type["name"]] = $post_type['disable-editor'];
            }

            //===> Register Strings for Translation <===//
            if (function_exists('pll_register_string')) {
                pll_register_string("pds-blocks", $post_type["label"]);
                if (pds_data_label_singular($post_type)) pll_register_string("pds-blocks", pds_data_label_singular($post_type));

                if (isset($post_type["rewrite"])) {
                    pll_register_string("pds-blocks", $post_type["rewrite"]);
                }
            }
        }

        //====> Disable Editor for Specific Types <====//
        add_filter('use_block_editor_for_post_type', function ($status, $type) use ($pds_gb_cpt) {
            //===> if the Post-Type has Editor Disabled <===//
            if (isset($pds_gb_cpt[$type]) && $pds_gb_cpt[$type] === true) return false;
            //===> Else Return the Status <===//
            return $status;
        }, 10, 2);
    endif;

    //===> Set Taxonomies <===//
    if (get_option('pds_taxonomies')) :
        foreach(get_option('pds_taxonomies') as $taxonomy) {
            $taxonomy = (array) $taxonomy;
            //===> if the Taxonomy is Enabled <===//
            if(isset($taxonomy['enable']) && $taxonomy['enable'] == true) { pds_tax_create($taxonomy); }
            //===> Register String for Translation <===//
            if (function_exists('pll_register_string')) {
                pll_register_string("pds-blocks", $taxonomy["label"]);
                if (pds_data_label_singular($taxonomy)) pll_register_string("pds-blocks", pds_data_label_singular($taxonomy));
            }
        }
    endif;

    //===> Rewrite Rules (PB-543): a change to the post types or taxonomies flushes them once, on the next request, after the new registrations <===//
    if (!function_exists('pds_data_rewrite_flag')) :
        /**
         * Mark the rewrite rules for a flush when a Data Manager post type or taxonomy list changes
         * @since Phenix Blocks 2.0.0-alpha.2
         * @return void
        */
        function pds_data_rewrite_flag() { update_option('pds_flush_rewrite', 1, false); }

        /**
         * Flush the rewrite rules once after a Data Manager change (slugs, archives and feeds apply without visiting Permalinks)
         * @since Phenix Blocks 2.0.0-alpha.2
         * @return void
        */
        function pds_data_rewrite_flush() {
            if (!get_option('pds_flush_rewrite')) return;
            delete_option('pds_flush_rewrite');
            flush_rewrite_rules(false);
        }

        foreach (array('pds_types', 'pds_taxonomies') as $pds_data_option) {
            add_action("add_option_{$pds_data_option}", 'pds_data_rewrite_flag');
            add_action("update_option_{$pds_data_option}", 'pds_data_rewrite_flag');
        }
        add_action('init', 'pds_data_rewrite_flush', 99);
    endif;

    //===> Patterns (PB-199, PB-315): registered by admin/modules/patterns-migration.php <===//

    //====> Setup Users Roles <====//
    if (!function_exists('pds_users_roles_register')) :
        /**
         * Copy the site roles into the pds_users_roles option (WordPress writes it only when they changed)
         * @since Phenix Blocks 1.0
         * @return void
        */
        function pds_users_roles_register() {
            //===> Get Current Roles <===//
            global $wp_roles;
            $users_roles = $wp_roles->roles;

            //===> Set Rules <===//
            update_option("pds_users_roles", $users_roles);
        };

        add_action('init', 'pds_users_roles_register');
    endif;

    //====> Setup Countries <====//
    if (!function_exists('pds_countries_register')) :
        /**
         * Build the pds_countries_list option from the bundled countries JSON files (with the default options, when it is empty)
         * @since Phenix Blocks 1.0
         * @return void
        */
        function pds_countries_register() {
            //===> Bundled JSON + Flags Location <===//
            $json_path = PDS_BLOCKS_PATH.'assets/json/';
            //===> Flag images are not bundled; the GitHub package points to the pdb-assets repo (PDS_BLOCKS_FLAGS_URL), the WordPress.org package has no flags <===//
            $flags_url = defined('PDS_BLOCKS_FLAGS_URL') ? (string) PDS_BLOCKS_FLAGS_URL : '';

            if (!get_option("pds_countries_list") && !get_transient('pds_countries_fetching')) {
                //====> Set Transient to Prevent Concurrent Requests <====//
                set_transient('pds_countries_fetching', true, 30);
                //====> Read the Bundled Countries JSON <====//
                $phones_json = json_decode((string) file_get_contents($json_path.'countries-phones.json'));
                $countries_json = json_decode((string) file_get_contents($json_path.'countries.json'));

                //====> Continue only when both files decoded <====//
                if (is_array($countries_json) && is_array($phones_json)) {

                    //====> Create new List <====//
                    $countries = array();
        
                    //====> Loop through the JSON Object <====//
                    foreach ($countries_json as $country) {
                        //===> Get Phone Number <===//
                        $country_phone = "";
                        foreach ($phones_json as $phone) {
                            if (strtolower($country->code) == strtolower($phone->code)) { $country_phone = $phone->dial_code; }
                        }
        
                        //===> add the Country to the List <===//
                        $countries[strtolower($country->code)] = array(
                            "iso" => $country->iso,
                            "name" => $country->name,
                            "code" => $country->code,
                            "dial_code" => $country_phone,
                            "capital" => isset($country->capital) ? $country->capital : $country->name,
                            "flag" => $flags_url !== '' ? $flags_url."/img/countries/".$country->flag_4x3 : '',
                            "flag_1x1" => $flags_url !== '' ? $flags_url."/img/countries/".$country->flag_1x1 : '',
                        );
                    }
        
                    //===> Set Countries <===//
                    update_option("pds_countries_list", $countries);
                    //===> Clear Fetching Lock <===//
                    delete_transient('pds_countries_fetching');
                } else {
                    //===> Clear Fetching Lock on Error <===//
                    delete_transient('pds_countries_fetching');
                }
            }
        }
    endif;

    //====> Set Custom Metaboxes <====//
    $metaboxes = get_option('pds_metabox');
    if ($metaboxes && is_array($metaboxes) && count($metaboxes) > 0): 
        pds_metabox_create($metaboxes); 
    endif;
?>