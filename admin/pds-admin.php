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
         * Add the Design System and Data Manager admin pages, and move Comments and Core Updates in the admin menu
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
    function get_pds_options_list() {
        //===> .... <===//
        $pds_options = array(
            //===> Data Collection <===//
            array('pds_types', 'pds-data-collection', true),
            array('pds_metabox', 'pds-data-collection', true),
            array('pds_taxonomies', 'pds-data-collection', true),
            array('menu_locations', 'pds-data-collection', true),
            array('block_patterns', 'pds-data-collection', true),
            array('users_roles', 'pds-data-collection', true),
            array('theme_parts', 'pds-data-collection', true),
            array('countries_list', 'pds-data-collection', true),
            array('theme_templates', 'pds-data-collection', true),
            array('templates_meta', 'pds-data-collection', true),
            array('pds_custom_pallete', 'pds-data-collection', true),
    
            //===> General Settings <===//
            array('pds_gfonts', 'pds-admin', true),
            array('pds_template_parts', 'pds-general', true),
            array('pds_fonts', 'pds-admin', true),
            array('pds_icon_font', 'pds-admin', true),
            array('pds_icon_font_key', 'pds-admin', true),
            array('pds_reset', 'pds-data-collection', true),
    
            //===> Optimization <===//
            array('head_cleaner', 'pds-admin', true),
            array('wpc7_cleaner', 'pds-admin', true),
            array('newsletter_css', 'pds-admin', true),
            array('jquery_remove', 'pds-admin', true),
            array('blocks_optimizer', 'pds-admin', true),
            array('pds_remove_layout_support', 'pds-admin', true),
            array('pds_loading', 'pds-admin', true),
            array('pds_loading_enable', 'pds-admin', true),
            array('excerpt_length', 'pds-admin', true),
            array('pds_woo_css', 'pds-admin', true),
            array('pds_woo_js', 'pds-admin', true),
            array('pds_woo_status', 'pds-admin', true),
            array('pds_gfonts_api_key', 'pds-admin', true),
            array('pds_enable_thumbnails_sizes', 'pds-admin', true),
            array('pds_image_sizes', 'pds-admin', true),
            array('pds_keep_original_images', 'pds-admin', true),
            array('pds_remove_adminbar_spacing', 'pds-admin', true),
            array('pds_image_metadata', 'pds-admin', true),
            array('pds_remove_menu_ids', 'pds-admin', true),
            array('pds_missing_image_alt', 'pds-admin', true),
            array('pds_update_prerelease', 'pds-admin', true),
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
    function create_pds_options() {
        //===> The settings are only needed to save the forms; the /options endpoint and get_option() don't use them <===//
        global $pagenow;
        if ($pagenow !== 'options.php') return;

        //===> Grape Options List <===//
        $pds_options_list = get_pds_options_list();

        //===> Register Options <===//
        foreach ($pds_options_list as $option) {
            //===> Register the Option <===//
            register_setting($option[1], $option[0]);
        }
    }

    add_action('admin_init', 'create_pds_options');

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
                return current_user_can('manage_options') && wp_verify_nonce($_SERVER['HTTP_X_WP_NONCE'] ?? '', 'wp_rest');
            },
            //===> Get Option Method <===//
            "get_method" => function($request) {
                $pds_options_list = get_pds_options_list();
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
                foreach (get_pds_options_list() as $option) {
                    if (!empty($option[2])) { $allowed[] = $option[0]; }
                }

                //===> Update Options <===//
                $response['data'] = array();
                $response['skipped'] = array();
                foreach ($params as $option => $value) {
                    if (in_array($option, $allowed, true)) {
                        //===> Patterns Hold Full Markup: Never Autoloaded (PB-199) <===//
                        update_option($option, $value, $option === 'block_patterns' ? false : null);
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
    if (get_option("menu_locations")) {
        //===> Get Current Locations
        $current_locations = get_option("menu_locations");

        //===> Menu Locations Fallback <===//
        if (!$current_locations[0]) {
            //===> Create new Menu Format <====//
            $menu_locations = array();
            //===> Add the Previous Menu Data <===//
            foreach ($current_locations as $key => $value) {
                array_push($menu_locations, array('title' => $value, 'name'  => $key));
            }
            //===> Update the Menu Locations <===//
            update_option("menu_locations", $menu_locations);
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

    //===> Set Patterns (PB-199): block_patterns holds every pattern's markup and is not autoloaded, so it is read only where
    // patterns are used: admin screens and the editor (init), REST requests (the editor and Site Editor load patterns there),
    // and on the front end only when a page renders a phenix/ pattern block <===//
    if (!function_exists('pds_register_patterns')) :
        /**
         * Register every Data Manager pattern (block_patterns) as phenix/{name}, once per request
         * @since Phenix Blocks 2.0.0
         * @return void
        */
        function pds_register_patterns() {
            static $done = false;
            if ($done || !class_exists('WP_Block_Patterns_Registry')) return;
            $done = true;
            $patterns = get_option('block_patterns');
            if (!is_array($patterns)) return;
            $registry = WP_Block_Patterns_Registry::get_instance();
            foreach ($patterns as $pattern) {
                $pattern = (array) $pattern;
                if (empty($pattern['name']) || $registry->is_registered('phenix/'.$pattern['name'])) continue;
                register_block_pattern('phenix/'.$pattern['name'], array(
                    'title'         => isset($pattern['title']) ? $pattern['title'] : $pattern['name'],
                    'categories'    => isset($pattern['category']) ? (array) $pattern['category'] : array('phenix'),
                    'content'       => isset($pattern['content']) ? $pattern['content'] : '',
                    'viewportWidth' => isset($pattern['width']) ? intval($pattern['width']) : 320,
                ));
            }
        }

        if (is_admin()) add_action('init', 'pds_register_patterns');
        add_action('rest_api_init', 'pds_register_patterns');

        //===> Front End: Register Only When a Pattern Block Asks for a phenix/ Pattern <===//
        add_filter('pre_render_block', function ($pre_render, $block) {
            if (isset($block['blockName'], $block['attrs']['slug']) && $block['blockName'] === 'core/pattern' && str_starts_with((string) $block['attrs']['slug'], 'phenix/')) {
                pds_register_patterns();
            }
            return $pre_render;
        }, 10, 2);
    endif;

    //====> Setup Users Roles <====//
    if (!function_exists('pds_users_roles_register')) :
        /**
         * Copy the site roles into the users_roles option (WordPress writes it only when they changed)
         * @since Phenix Blocks 1.0
         * @return void
        */
        function pds_users_roles_register() {
            //===> Get Current Roles <===//
            global $wp_roles;
            $users_roles = $wp_roles->roles;

            //===> Set Rules <===//
            update_option("users_roles", $users_roles);
        };

        add_action('init', 'pds_users_roles_register');
    endif;

    //====> Setup Countries <====//
    if (!function_exists('pds_countries_register')) :
        /**
         * Build the countries_list option from the bundled countries JSON files (on activation, when it is empty)
         * @since Phenix Blocks 1.0
         * @return void
        */
        function pds_countries_register() {
            //===> Bundled JSON + Flags Location <===//
            $json_path = PDS_BLOCKS_PATH.'assets/json/';
            //===> Flag images are not bundled with the plugin; they stay in the pdb-assets repo <===//
            $flags_url = "https://cdn.jsdelivr.net/gh/EngCode/pdb-assets";

            if (!get_option("countries_list") && !get_transient('pds_countries_fetching')) {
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
                            "flag" => $flags_url."/img/countries/".$country->flag_4x3,
                            "flag_1x1" => $flags_url."/img/countries/".$country->flag_1x1,
                        );
                    }
        
                    //===> Set Countries <===//
                    update_option("countries_list", $countries);
                    //===> Clear Fetching Lock <===//
                    delete_transient('pds_countries_fetching');
                } else {
                    //===> Clear Fetching Lock on Error <===//
                    delete_transient('pds_countries_fetching');
                }
            }
        }
        add_action('pds_blocks_active', 'pds_countries_register');
    endif;

    //====> Set Custom Metaboxes <====//
    $metaboxes = get_option('pds_metabox');
    if ($metaboxes && is_array($metaboxes) && count($metaboxes) > 0): 
        pds_metabox_create($metaboxes); 
    endif;
?>