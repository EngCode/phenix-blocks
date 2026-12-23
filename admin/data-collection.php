<?php
    if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;
    //====> Shared Options <====//
    $assets_url = plugin_dir_url(__FILE__);
    $icons_url = str_replace('admin/', 'assets/img/blocks/core/', $assets_url);

    //===> Data Panel Head (PB-542): title, description, search, import, export and Add New <===//
    if (!function_exists('pds_data_panel_head')) :
        /**
         * The head of a Data Manager list: its title and the toolbar the lists share
         * @since Phenix Blocks 2.0.0-alpha.2
         * @return void
        */
        function pds_data_panel_head($type, $title, $description, $add_label) { ?>
            <div class="pds-dm-head">
                <!-- Title -->
                <div class="pds-dm-head-text">
                    <h3 class="fs-16 mb-5 weight-medium"><?php echo esc_html($title); ?></h3>
                    <p class="fs-13 mb-0 color-gray"><?php echo esc_html($description); ?></p>
                </div>
                <!-- Toolbar -->
                <div class="pds-dm-toolbar">
                    <input type="search" class="pds-dm-search form-control small radius-sm fs-13" data-target="<?php echo esc_attr($type); ?>" placeholder="<?php echo esc_attr__('Search', 'pds-blocks'); ?>" aria-label="<?php /* translators: %s: data type name, such as Post Types */ echo esc_attr(sprintf(__('Search %s', 'pds-blocks'), $title)); ?>" />
                    <label class="pds-data-importer-wrapper btn small light radius-sm tx-icon pxi-upload">
                        <?php echo esc_html__('Import', 'pds-blocks'); ?>
                        <input type="file" accept=".json,application/json" class="hidden pds-data-importer" data-target="<?php echo esc_attr($type); ?>" />
                    </label>
                    <button type="button" class="pds-data-exporter btn small light radius-sm tx-icon pxi-backup" data-target="<?php echo esc_attr($type); ?>"><?php echo esc_html__('Export', 'pds-blocks'); ?></button>
                    <button type="button" class="pds-dm-add btn small primary radius-sm tx-icon pxi-plus" data-modal="<?php echo esc_attr($type); ?>_form"><?php echo esc_html($add_label); ?></button>
                </div>
            </div>
        <?php }
    endif;

    //===> Data List (PB-542): rows from data-collection.js, an empty state and the pages <===//
    if (!function_exists('pds_data_panel_list')) :
        /**
         * A Data Manager list: rows filled by data-collection.js, with an empty state and pagination
         * @since Phenix Blocks 2.0.0-alpha.2
         * @return void
        */
        function pds_data_panel_list($type, $empty_text) { ?>
            <ul class="reset-list pds-dm-list <?php echo esc_attr($type); ?>_list" data-type="<?php echo esc_attr($type); ?>"></ul>
            <p class="pds-dm-empty" hidden><?php echo esc_html($empty_text); ?></p>
            <div class="pds-dm-pages data-pagination hidden">
                <button type="button" data-page="previous" class="btn small light radius-sm prev-btn"><?php echo esc_html__('Previous', 'pds-blocks'); ?></button>
                <span class="pagination-info fs-13 weight-medium">1/1</span>
                <button type="button" data-page="next" class="btn small light radius-sm next-btn"><?php echo esc_html__('Next', 'pds-blocks'); ?></button>
            </div>
        <?php }
    endif;

    //===> Dashicons List (PB-543): the menu icon picker's icons, read from WordPress's own dashicons.css <===//
    if (!function_exists('pds_dashicons_list')) :
        /**
         * The Dashicons names (without "dashicons-"), cached until WordPress updates
         * @since Phenix Blocks 2.0.0-alpha.2
         * @return array
        */
        function pds_dashicons_list() {
            //===> Cached for This WordPress Version <===//
            $cache_key = 'pds_dashicons_' . md5(get_bloginfo('version'));
            $icons     = get_transient($cache_key);
            if (is_array($icons)) return $icons;

            //===> Read the Icon Names <===//
            $icons = array();
            $file  = ABSPATH . WPINC . '/css/dashicons.css';
            if (is_readable($file) && preg_match_all('/\.dashicons-([a-z0-9-]+)::?before\s*\{/', (string) file_get_contents($file), $matches)) {
                $icons = array_values(array_diff(array_unique($matches[1]), array('before')));
            }

            set_transient($cache_key, $icons, MONTH_IN_SECONDS);
            return $icons;
        }
    endif;

    //===> Types Panel <===//
    if (!function_exists('pds_types_panel')) {
        function pds_types_panel() {
            //===> Start Data <===//
            $template_markup = '';
            ob_start();
            //===> Get Panel Template <===//
            include(dirname(__FILE__) . '/panels/post-types.php');
            //===> Stop Data <===//
            $template_output = ob_get_clean();
            $template_markup .= $template_output;
            return "{$template_markup}";
        }
    }

    //===> Taxonomies Panel <===//
    if (!function_exists('pds_taxonomies_panel')) {
        function pds_taxonomies_panel() {
            //===> Start Data <===//
            $template_markup = '';
            ob_start();
            //===> Get Panel Template <===//
            include(dirname(__FILE__) . '/panels/taxonomies.php');
            //===> Stop Data <===//
            $template_output = ob_get_clean();
            $template_markup .= $template_output;
            return "{$template_markup}";
        }
    }

    //===> Locations Panel <===//
    if (!function_exists('pds_menus_locations_panel')) {
        function pds_menus_locations_panel() {
            //===> Start Data <===//
            $template_markup = '';
            ob_start();
            //===> Get Panel Template <===//
            include(dirname(__FILE__) . '/panels/locations.php');
            //===> Stop Data <===//
            $template_output = ob_get_clean();
            $template_markup .= $template_output;
            return "{$template_markup}";
        }
    }

    //===> Metaboxes Panel <===//
    if (!function_exists('pds_metabox_panel')) {
        function pds_metabox_panel() {
            //===> Start Data <===//
            $template_markup = '';
            ob_start();
            //===> Get Panel Template <===//
            include(dirname(__FILE__) . '/panels/metabox.php');
            //===> Stop Data <===//
            $template_output = ob_get_clean();
            $template_markup .= $template_output;
            return "{$template_markup}";
        }
    }

    //===> Theme Part Options Panel (PB-545): read-only, from the theme's template-parts JSON files <===//
    if (!function_exists('pds_theme_parts_panel')) {
        function pds_theme_parts_panel() {
            ob_start();
            include(dirname(__FILE__) . '/panels/theme-parts.php');
            return ob_get_clean();
        }
    }

    //===> Import / Export Panel <===//
    if (!function_exists('pds_import_export_panel')) {
        function pds_import_export_panel() {
            //===> Start Data <===//
            $template_markup = '';
            ob_start();
            //===> Get Panel Template <===//
            include(dirname(__FILE__) . '/panels/import-export.php');
            //===> Stop Data <===//
            $template_output = ob_get_clean();
            $template_markup .= $template_output;
            return "{$template_markup}";
        }
    }

    //====> Create Page <====//
    if (function_exists('pds_add_admin_page')) :
        //===> Fresh Theme Parts and Their Options When the Page Opens <===//
        if (function_exists('pds_update_theme_parts')) pds_update_theme_parts(true);

        //===> Create New Page <===//
        // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- pds_add_admin_page() returns the admin page markup, escaped where it prints values
        echo pds_add_admin_page(
            //==> Page Title <==//
            __('Data Manager', 'pds-blocks'),
            //==> Page Description <==//
            __('Post types, taxonomies, custom fields and menu locations registered by Phenix Blocks.', 'pds-blocks'),
            //==> Options Form Slug <==//
            'pds-data-collection',
            //==> Tabs List: the data first, then menu locations and the site-wide import and export (PB-542) <==//
            array(
                array("title" => __('Post Types', 'pds-blocks'),     "slug" => "pds-types",         "icon" => "pxi-box",    "content" => 'pds_types_panel'),
                array("title" => __('Taxonomies', 'pds-blocks'),     "slug" => "pds-taxonomy",      "icon" => "pxi-stack",  "content" => 'pds_taxonomies_panel'),
                array("title" => __('Custom Fields', 'pds-blocks'),  "slug" => "pds-metabox",       "icon" => "pxi-pencil", "content" => 'pds_metabox_panel'),
                array("title" => __('Theme Parts', 'pds-blocks'),    "slug" => "pds-theme-parts",   "icon" => "pxi-box",    "content" => 'pds_theme_parts_panel'),
                array("title" => __('Menu Locations', 'pds-blocks'), "slug" => "pds-locations",     "icon" => "pxi-list",   "content" => 'pds_menus_locations_panel'),
                array("title" => __('Import/Export', 'pds-blocks'),  "slug" => "pds-import-export", "icon" => "pxi-backup", "content" => 'pds_import_export_panel'),
            ),
            //==> Hide Submit Button <==//
            false
        );

        //===> Icons for the Menu Icon Picker (data-collection.js) <===//
        wp_print_inline_script_tag((string) wp_json_encode(pds_dashicons_list(), JSON_HEX_TAG | JSON_HEX_AMP), array('type' => 'application/json', 'id' => 'pds-dashicons'));
    endif;
?>
