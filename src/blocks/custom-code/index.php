<?php
/**
 * Phenix Blocks
 * @since Phenix WP 1.0
 * @return void
*/
if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== Block Render ====//
function px_custom_code_render($block_attributes, $content) {
    //===> Start Collecting Data <===//
    $markup = '';ob_start();

    //===> Render [HTML] Code <===//
    if ($block_attributes['type'] === "html") {
        $markup .= $block_attributes['code'];
    }
    //===> Render [CSS] Code <===//
    elseif ($block_attributes['type'] === "css") {
        $markup .= '<style>'.wp_strip_all_tags($block_attributes['code']).'</style>';
    }
    //===> Render [Javascript] Code <===//
    elseif ($block_attributes['type'] === "javascript") {
        $markup .= '<script defer>document.addEventListener("DOMContentLoaded", () => {'.wp_strip_all_tags($block_attributes['code']).'});</script>';
    }
    //===> Render [Shortcode] Code <===//
    elseif ($block_attributes['type'] === "shortcode") {
        $markup .= do_shortcode($block_attributes['code']);
    }

    //===> Stop Collecting Data <===//
    $blockOutput = ob_get_clean();
    $markup  .= $blockOutput;
    return "{$markup}";
}

//===> Register Phenix Block <===//
function px_custom_code_block () {
    //===> Define [JSON] Assets  <===//
    $assets_path = plugin_dir_path(__DIR__).'custom-code/';
    $assets_uri  = plugin_dir_url(__DIR__).'custom-code/';

    //===> Fix File Paths <===//
    $assets_path = str_replace('src', 'assets/js', $assets_path);
    $assets_uri  = str_replace('src', 'assets/js', $assets_uri);
    $px_assets   = include($assets_path.'index.asset.php');

    //===> Add the Block JS <===//
    wp_register_script('custom-code',
        $assets_uri.'index.js',
        $px_assets['dependencies'],
        $px_assets['version'],true
    );

    //==== Register Block ====//
    register_block_type($assets_path.'block.json', array(
        'api_version'     => 2,
        'editor_script'   => 'custom-code',
        'render_callback' => 'px_custom_code_render'
    ));
}

add_action( 'init', 'px_custom_code_block' );

//==== Save Guard: only users with unfiltered_html can add or change JavaScript ====//
if (!function_exists('pds_custom_code_js_list')) :
    /**
     * Collect the code of every Custom Code block of the JavaScript type in parsed blocks.
     * @since Phenix Blocks 1.5.10
     * @return array
    */
    function pds_custom_code_js_list($blocks, $list = array()) {
        foreach ($blocks as $block) {
            if ($block['blockName'] === 'phenix/custom-code' && ($block['attrs']['type'] ?? '') === 'javascript') $list[] = (string) ($block['attrs']['code'] ?? '');
            if (!empty($block['innerBlocks'])) $list = pds_custom_code_js_list($block['innerBlocks'], $list);
        }
        return $list;
    }

    /**
     * Empty the JavaScript of Custom Code blocks that are new or changed, keeping code that was already saved.
     * @since Phenix Blocks 1.5.10
     * @return array [blocks, changed]
    */
    function pds_custom_code_strip_js($blocks, $allowed) {
        $changed = false;
        foreach ($blocks as $i => $block) {
            if ($block['blockName'] === 'phenix/custom-code' && ($block['attrs']['type'] ?? '') === 'javascript') {
                $code = (string) ($block['attrs']['code'] ?? '');
                if ($code !== '' && !in_array($code, $allowed, true)) { $blocks[$i]['attrs']['code'] = ''; $changed = true; }
            }
            if (!empty($block['innerBlocks'])) {
                list($blocks[$i]['innerBlocks'], $inner_changed) = pds_custom_code_strip_js($block['innerBlocks'], $allowed);
                $changed = $changed || $inner_changed;
            }
        }
        return array($blocks, $changed);
    }

    /**
     * Users without unfiltered_html can't save new JavaScript in Custom Code blocks. WordPress already filters
     * the HTML type with kses for them; plain script text is not markup, so it has to be checked here.
     * Code an administrator saved before stays when such a user edits the post.
     * @since Phenix Blocks 1.5.10
     * @return array
    */
    function pds_custom_code_save_guard($data, $postarr) {
        if (current_user_can('unfiltered_html') || empty($data['post_content']) || strpos($data['post_content'], 'wp:phenix/custom-code') === false) return $data;

        $content = wp_unslash($data['post_content']);
        $old = !empty($postarr['ID']) ? get_post_field('post_content', (int) $postarr['ID'], 'raw') : '';
        $allowed = $old ? pds_custom_code_js_list(parse_blocks($old)) : array();

        list($blocks, $changed) = pds_custom_code_strip_js(parse_blocks($content), $allowed);
        if ($changed) $data['post_content'] = wp_slash(serialize_blocks($blocks));
        return $data;
    }

    add_filter('wp_insert_post_data', 'pds_custom_code_save_guard', 20, 2);
endif;
