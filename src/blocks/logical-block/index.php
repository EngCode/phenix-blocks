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
function px_logical_block_render($block_attributes, $content) {
    //===> No condition, or "All" (saved as an empty value): show to everyone <===//
    $visibility = $block_attributes['logic']['visibility'] ?? '';
    if ($visibility === '' || $visibility === null) return $content;

    //===> Users Only Logic <===//
    if ($visibility === 'users-only') return is_user_logged_in() ? $content : '';

    //===> Visitors Only Logic <===//
    if ($visibility === 'visitors-only') return !is_user_logged_in() ? $content : '';

    //===> Unknown condition: hide, so content meant to be restricted is never shown by mistake <===//
    return '';
}
