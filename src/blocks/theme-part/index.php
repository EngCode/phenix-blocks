<?php
/**
 * Phenix Blocks
 * @since Phenix WP 1.0
 * @return void
*/
if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== Block Render ====//
/**
 * Theme Part block: one theme template part, with the block attributes as its arguments
 * @since Phenix Blocks 1.0
 * @return string
*/
function pds_theme_part_render($block_attributes, $content) {
    //===> Start Collecting Data <===//
    $markup = '';ob_start();

    //===> Get Part <===//
    get_template_part('template-parts/'.pds_blocks_template_slug($block_attributes['part_name'] ?? ''), null, $block_attributes);

    //===> Stop Collecting Data <===//
    $blockOutput = ob_get_clean();
    $markup  .= $blockOutput;
    return "{$markup}";
}
