<?php
/**
 * Phenix Blocks
 * @since Phenix WP 1.0
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== Block Render ====//
/**
 * Taxonomies block: terms of a taxonomy, each rendered with a theme template part
 * @since Phenix Blocks 1.0
 * @return string
*/
function pds_taxonomies_render($block_attributes, $content) {
    //===> Start Collecting Data <===//
    $markup = ''; ob_start();

    //===> Define Attributes <===//
    $slider_attrs = "";
    $grid_classes = "";

    //===> Render Options <===//
    $renderedProps = pds_blocks_options_render($block_attributes, $slider_attrs, $grid_classes);

    //===> Get Rendered Attributes <===//
    $slider_attrs = $renderedProps["slider_attrs"]; 
    $grid_classes = $renderedProps["grid_classes"];

    //====> Correct Hide Empty Option <====//
    if (!isset($block_attributes['query']["hide_empty"]) || !$block_attributes['query']["hide_empty"]) {
        $block_attributes['query']["hide_empty"] = false;
        //====> Show Empty Sub Terms <====//
        $block_attributes['query']["hierarchical"] = true;
    }

    //====> Correct Hierarchical Option <====//
    if (isset($block_attributes['query']["withTerms"]) && $block_attributes['query']["withTerms"]) {
        $block_attributes['query']["parent"] = '';
    } else {
        $block_attributes['query']["parent"] = 0;
    }

    //===> Check if the Taxonomy Exists <===//
    if (!isset($block_attributes['query']['taxonomy']) || !taxonomy_exists($block_attributes['query']['taxonomy'])) { ob_end_clean(); return ''; }

    //===> Create New Query <===//
    $categories = get_terms($block_attributes['query']);
    if (empty($categories) || is_wp_error($categories)) { ob_end_clean(); return ''; }
    $template_part = pds_blocks_template_slug($block_attributes['template_part'] ?? '');

    //===> Grid Wrapper <===//
    if (!empty($block_attributes['isFlexbox']) || isset($block_attributes['flexbox']['slider']) && $block_attributes['flexbox']['slider']) { echo '<div class="'.esc_attr($grid_classes).'" '.$slider_attrs.'>'; }

    //===> Loop Through Categories <===//
    foreach ($categories as $category) :
        //===> Set Extra ID <===//
        $category->cat_ID = $category->term_id;
        //===> Get Template Part <===//
        get_template_part("template-parts/".$template_part, null, $category);
    endforeach;

    //===> End Grid Wrapper <===//
    if (!empty($block_attributes['isFlexbox']) || isset($block_attributes['flexbox']['slider']) && $block_attributes['flexbox']['slider']) { echo '</div>'; }

    //===> Stop Collecting Data <===//
    $blockOutput = ob_get_clean();
    $markup  .= $blockOutput;
    return "{$markup}";
}
