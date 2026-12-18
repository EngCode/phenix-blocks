<?php
/**
 * Phenix Blocks
 * @since Phenix WP 1.0
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== Block Render ====//
/**
 * Taxonomies block. Saved before PB-505 (no inner blocks): rendered as before by pds_taxonomies_render_legacy(), with the
 * Card Template it saved ("_placeholder" when none was saved). Since PB-505 its Grid Row and Card are rendered in
 * $content (the Card repeats per term, pds_taxonomies_cards()).
 * @since Phenix Blocks 1.0
 * @return string
*/
function pds_taxonomies_render($block_attributes, $content, $block = null) {
    if (!$block || empty($block->parsed_block['innerBlocks'])) {
        if ($block) $block_attributes['template_part'] = $block->parsed_block['attrs']['template_part'] ?? '_placeholder';
        return pds_taxonomies_render_legacy($block_attributes);
    }
    return $content;
}

//==== The Terms of a Taxonomies Block ====//
/**
 * The terms of a Taxonomies block, read once per request: get_terms() with the corrections the old render made (empty
 * terms and sub terms shown unless Hide Empty is on, top level only unless Sub Terms is on). Empty when the taxonomy
 * does not exist. With Current Post on (PB-520), only the terms of $post_id (the post in context, else the current post).
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return WP_Term[]
*/
function pds_taxonomies_terms($query, $post_id = 0) {
    static $runs = array();
    $query = (array) $query;
    if (!empty($query['current_post'])) {
        $post_id = $post_id ? (int) $post_id : (int) get_the_ID();
        if (!$post_id) return array();
        $query['object_ids'] = $post_id;
    }
    unset($query['current_post']);
    if (!isset($query['hide_empty']) || !$query['hide_empty']) {
        $query['hide_empty'] = false;
        $query['hierarchical'] = true;
    }
    $query['parent'] = isset($query['withTerms']) && $query['withTerms'] ? '' : 0;
    if (!isset($query['taxonomy']) || !is_string($query['taxonomy']) || !taxonomy_exists($query['taxonomy'])) return array();

    $key = md5((string) wp_json_encode($query));
    if (isset($runs[$key])) return $runs[$key];
    $terms = get_terms($query);
    return $runs[$key] = (empty($terms) || is_wp_error($terms)) ? array() : $terms;
}

//==== The Card per Term ====//
/**
 * The terms of a Taxonomies block for its Card (pds_card_render()): the Card Template per term (with the term as its
 * args, as before), or the Card's inner blocks per term with phenix/termId in context. No wrapper per term.
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return string
*/
function pds_taxonomies_cards($block) {
    $terms = pds_taxonomies_terms($block->context['phenix/taxonomiesQuery'] ?? array(), $block->context['postId'] ?? 0);
    $template_part = pds_blocks_template_slug($block->context['phenix/taxonomiesTemplatePart'] ?? '');

    $markup = '';
    foreach ($terms as $term) {
        if ($template_part !== '') {
            $term->cat_ID = $term->term_id;
            ob_start();
            get_template_part('template-parts/' . $template_part, null, $term);
            $markup .= ob_get_clean();
            continue;
        }
        $block_instance = $block->parsed_block;
        $block_instance['blockName'] = 'core/null';
        $markup .= (new WP_Block($block_instance, array('phenix/termId' => $term->term_id, 'phenix/taxonomy' => $term->taxonomy)))->render(array('dynamic' => false));
    }
    return $markup;
}

//==== Taxonomies Saved Before PB-505 ====//
/**
 * Taxonomies saved before PB-505 (no inner blocks): terms of a taxonomy, each rendered with a theme template part, inside
 * the grid or slider wrapper of the PHP options renderer. Kept as it was until no such block is left.
 * @since Phenix Blocks 1.0
 * @return string
*/
function pds_taxonomies_render_legacy($block_attributes) {
    //===> Start Collecting Data <===//
    $markup = ''; ob_start();

    //===> Define Attributes <===//
    $slider_attrs = "";
    $grid_classes = "";

    //===> Render Options <===//
    $renderedProps = pds_blocks_options_render($block_attributes, $slider_attrs, $grid_classes, true);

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
    if (!empty($block_attributes['isFlexbox']) || isset($block_attributes['flexbox']['slider']) && $block_attributes['flexbox']['slider']) { echo '<div class="'.esc_attr($grid_classes).'" '.$slider_attrs.'>'; } // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- $slider_attrs is built with esc_attr()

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
