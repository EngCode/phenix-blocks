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
