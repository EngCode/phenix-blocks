<?php
/**
 * Old names for sites and themes made for Phenix Blocks 1.9.0 and older: options, functions, the cart action and the
 * icon font handle keep working under the names they had before they got the pds_ prefix.
 * GitHub package only: npm run dist:wporg leaves this file out.
 *
 * @package WordPress
 * @subpackage pds-blocks
 * @since Phenix Blocks 2.0.0-alpha.2
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//====> Old Option Names: read and write the pds_ option <====//
foreach (pds_option_renames() as $pds_old_option => $pds_new_option) {
    add_filter("pre_option_{$pds_old_option}", function ($pre) use ($pds_new_option) {
        $value = get_option($pds_new_option, null);
        return $value === null ? $pre : $value;
    });
    //===> A theme that saves the old name saves the pds_ option <===//
    add_filter("pre_update_option_{$pds_old_option}", function ($value, $old_value) use ($pds_new_option) {
        update_option($pds_new_option, $value);
        return $old_value;
    }, 10, 2);
    add_action("add_option_{$pds_old_option}", function ($option, $value) use ($pds_new_option) { update_option($pds_new_option, $value); }, 10, 2);
}
unset($pds_old_option, $pds_new_option);

//====> Old Function Names <====//
if (!function_exists('pagination')) :
    /** @deprecated 2.0.0-alpha.2 Use pds_pagination() */
    function pagination($query, $options = array()) { return pds_pagination($query, $options); }
endif;

if (!function_exists('get_post_views')) :
    /** @deprecated 2.0.0-alpha.2 Use pds_get_post_views() */
    function get_post_views($post_id) {
        //===> As before: a post without the counter gets 0, so themes can order posts by it <===//
        if (get_post_meta($post_id, 'post_views_count', true) == '') update_post_meta($post_id, 'post_views_count', '0');
        return pds_get_post_views($post_id);
    }
endif;

if (!function_exists('get_pds_options_list')) :
    /** @deprecated 2.0.0-alpha.2 Use pds_get_options_list() */
    function get_pds_options_list() { return pds_get_options_list(); }
endif;

if (!function_exists('create_pds_options')) :
    /** @deprecated 1.9.1 Use pds_create_options() */
    function create_pds_options() { pds_create_options(); }
endif;

//====> Old Renderer Helpers <====//
if (!function_exists('PxToREM')) :
    /** @deprecated 1.9.1 Use pds_px_to_rem() */
    function PxToREM($size, $base = 16) { return pds_px_to_rem($size, $base); }
endif;

if (!function_exists('isObjectVal')) :
    /** @deprecated 1.9.1 Use pds_is_object_val() */
    function isObjectVal($option_value) { return pds_is_object_val($option_value); }
endif;

if (!function_exists('isBooleanVal')) :
    /** @deprecated 1.9.1 Use pds_is_boolean_val() */
    function isBooleanVal($option_value) { return pds_is_boolean_val($option_value); }
endif;

if (!function_exists('isNormalValue')) :
    /** @deprecated 1.9.1 Use pds_is_normal_value() */
    function isNormalValue($option_value) { return pds_is_normal_value($option_value); }
endif;

if (!function_exists('colsRender')) :
    /** @deprecated 1.9.1 Use pds_cols_render() */
    function colsRender($size) { return pds_cols_render($size); }
endif;

//====> Old Block Render Functions <====//
if (!function_exists('px_query_render')) :
    /** @deprecated 1.9.1 Use pds_query_render() */
    function px_query_render($block_attributes, $content = '', $block = null) { return pds_query_render($block_attributes, $content, $block); }

    /** @deprecated 1.9.1 Use pds_query_render_legacy() */
    function px_query_render_legacy($block_attributes) { return pds_query_render_legacy($block_attributes); }

    /** @deprecated 1.9.1 Use pds_navigation_render() */
    function px_navigation_render($block_attributes, $content = '') { return pds_navigation_render($block_attributes, $content); }

    /** @deprecated 1.9.1 Use pds_page_head_render() */
    function px_head_render($block_attributes, $content = '') { return pds_page_head_render($block_attributes, $content); }

    /** @deprecated 1.9.1 Use pds_theme_part_render() */
    function px_theme_part_render($block_attributes, $content = '') { return pds_theme_part_render($block_attributes, $content); }

    /** @deprecated 1.9.1 Use pds_logical_block_render() */
    function px_logical_block_render($block_attributes, $content = '') { return pds_logical_block_render($block_attributes, $content); }

    /** @deprecated 1.9.1 Use pds_users_query_render() */
    function px_users_query_render($block_attributes, $content = '') { return pds_users_query_render($block_attributes, $content); }

    /** @deprecated 1.9.1 Use pds_custom_code_render() */
    function px_custom_code_render($block_attributes, $content = '') { return pds_custom_code_render($block_attributes, $content); }
endif;

//====> Import: site admins may import posts of a type that is not registered yet, as before <====//
add_filter('pds_import_unregistered_types', '__return_true');

//====> WooCommerce: the old product data function and cart action <====//
add_action('plugins_loaded', function () {
    if (!function_exists('pds_woo_enabled') || !pds_woo_enabled()) return;

    if (!function_exists('get_product_price_data')) :
        /** @deprecated 2.0.0-alpha.2 Use pds_get_product_price_data() */
        function get_product_price_data($product) { return pds_get_product_price_data($product); }
    endif;

    if (!function_exists('woo_scripts_optimize')) :
        /** @deprecated 1.9.1 Use pds_woo_scripts_optimize() */
        function woo_scripts_optimize() { pds_woo_scripts_optimize(); }
    endif;

    add_action('wp_ajax_update_cart', 'pds_woocommerce_update_cart');
    add_action('wp_ajax_nopriv_update_cart', 'pds_woocommerce_update_cart');
}, 21);

//====> Old Icon Font Handle: loads pds-icon-font <====//
if (!function_exists('pds_legacy_style_handles')) :
    /**
     * Keep the "fontawesome" style handle for themes whose styles depend on it
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return void
    */
    function pds_legacy_style_handles() {
        if (wp_style_is('pds-icon-font', 'registered') && !wp_style_is('fontawesome', 'registered')) wp_register_style('fontawesome', false, array('pds-icon-font'), PDS_BLOCKS_VERSION);
    }

    add_action('wp_enqueue_scripts', 'pds_legacy_style_handles', 11);
endif;

//====> Core Image Sizes <====//
if (!function_exists('pds_restore_image_sizes')) :
    /**
     * Phenix Blocks 1.x (before 1.7.0) set the four core image sizes to 0. A site that still has all four at 0 gets the
     * WordPress sizes back. Checked on every init (four autoloaded reads), so a site that ran 1.x again is repaired too.
     * @since Phenix Blocks 2.0.0 (was PDS_Optimizer::migrate_image_sizes())
     * @return void
    */
    function pds_restore_image_sizes() {
        $core_sizes = array('thumbnail' => array(150, 150), 'medium' => array(300, 300), 'medium_large' => array(768, 0), 'large' => array(1024, 1024));

        //===> v1 zeroes all four together; anything else is the site's own choice <===//
        foreach ($core_sizes as $size => $dimensions) {
            if ((int) get_option("{$size}_size_w") > 0 || (int) get_option("{$size}_size_h") > 0) return;
        }

        foreach ($core_sizes as $size => $dimensions) {
            update_option("{$size}_size_w", $dimensions[0]);
            update_option("{$size}_size_h", $dimensions[1]);
        }

        //===> v1 always kept originals; keep that unless the site says otherwise <===//
        add_option('pds_keep_original_images', 'on');
        update_option('pds_image_sizes_migrated', '1');
    }

    add_action('init', 'pds_restore_image_sizes');
endif;
