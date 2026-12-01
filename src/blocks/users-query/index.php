<?php
/**
 * Phenix Blocks
 * @since Phenix WP 1.0
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== Block Render ====//
/**
 * Users Query block: users, each rendered with a theme template part
 * @since Phenix Blocks 1.0
 * @return string
*/
function px_users_query_render($block_attributes, $content) {
    //===> Start Collecting Data <===//
    $markup = '';ob_start();

    //===> Define Attributes <===//
    $slider_attrs = "";
    $grid_classes = "";

    //===> Render Options <===//
    $renderedProps = pds_blocks_options_render($block_attributes, $slider_attrs, $grid_classes);

    //===> Get Rendered Attributes <===//
    $slider_attrs = $renderedProps["slider_attrs"]; 
    $grid_classes = $renderedProps["grid_classes"];

    //===> Create New Query <===//
    $users = get_users($block_attributes['query']);

    //===> Default Query <===//
    $default_query = ["hide_empty"];
    foreach ($default_query as $option_name) {
        if (!isset($block_attributes['query'][$option_name])) {
            if ($option_name === "hide_empty")  { $block_attributes['query'][$option_name] = false; }
            else { $block_attributes['query'][$option_name] = ''; }
        }
    };

    //===> Grid Wrapper <===//
    if (!empty($block_attributes['isFlexbox']) || isset($block_attributes['flexbox']['slider']) && $block_attributes['flexbox']['slider']) { echo '<div class="'.$grid_classes.'" '.$slider_attrs.'>'; }

    //===> Loop Through Users <===//
    foreach ($users as $user) :
        get_template_part("template-parts/".pds_blocks_template_slug($block_attributes["template_part"] ?? ''), null, $user);
    endforeach;

    //===> End Grid Wrapper <===//
    if (!empty($block_attributes['isFlexbox']) || isset($block_attributes['flexbox']['slider']) && $block_attributes['flexbox']['slider']) { echo '</div>'; }

    //===> Stop Collecting Data <===//
    $blockOutput = ob_get_clean();
    $markup  .= $blockOutput;
    return "{$markup}";
}
