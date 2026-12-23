<?php
/**
 * Phenix Blocks
 * @since Phenix WP 1.0
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== Block Render ====//
/**
 * Logic Content block: the inner blocks for everyone, logged-in users only or visitors only
 * @since Phenix Blocks 1.0
 * @return string
*/
function pds_logical_block_render($block_attributes, $content) {
    return pds_blocks_visibility_allows($block_attributes['logic']['visibility'] ?? '') ? $content : '';
}

//==== Visibility Rule ====//
if (!function_exists('pds_blocks_visibility_allows')) :
    /**
     * Whether the current visitor may see content with this visibility: empty (everyone), "users-only" (logged-in users)
     * or "visitors-only" (logged-out visitors). Unknown values hide, so content meant to be restricted is never shown by mistake.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return bool
    */
    function pds_blocks_visibility_allows($visibility) {
        if ($visibility === '' || $visibility === null) return true;
        if ($visibility === 'users-only') return is_user_logged_in();
        if ($visibility === 'visitors-only') return !is_user_logged_in();
        return false;
    }
endif;

//==== Visibility Option on Layout Blocks (PB-523) ====//
if (!function_exists('pds_blocks_visibility_render')) :
    /**
     * The Visibility option of Group, Container and Grid Column (the visibility attribute, saved in the block comment only):
     * the block and its inner blocks print nothing when the visitor may not see them. Replaces the Logic Content block.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_blocks_visibility_render($block_content, $block) {
        if (!in_array($block['blockName'] ?? '', array('phenix/group', 'phenix/container', 'phenix/column'), true)) return $block_content;
        $visibility = $block['attrs']['visibility'] ?? '';
        return pds_blocks_visibility_allows(is_string($visibility) ? $visibility : 'invalid') ? $block_content : '';
    }

    add_filter('render_block', 'pds_blocks_visibility_render', 10, 2);
endif;
