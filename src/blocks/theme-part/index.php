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
function px_theme_part_render($block_attributes, $content) {
    //===> Start Collecting Data <===//
    $markup = '';ob_start();

    //===> Get Part <===//
    get_template_part('template-parts/'.pds_blocks_template_slug($block_attributes['part_name'] ?? ''), null, $block_attributes);

    //===> Stop Collecting Data <===//
    $blockOutput = ob_get_clean();
    $markup  .= pds_theme_part_animation((string) $blockOutput, $block_attributes['style']['animation'] ?? array());
    return "{$markup}";
}

/**
 * Theme Part animations (PB-189): the data-* the JS renderer prints for style.animation, set on the part's first element
 * (the part has no wrapper). Values pass through the tag processor, which escapes them.
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return string
*/
function pds_theme_part_animation($markup, $animation) {
    if (!is_array($animation) || empty($animation['name']) || trim($markup) === '') return $markup;

    $tags = new WP_HTML_Tag_Processor($markup);
    if (!$tags->next_tag()) return $markup;

    //===> Attribute Names, as OptionsRenderer's animation handler names them <===//
    $names = array('name' => 'data-animation', 'group' => 'data-lazy-group', 'reverse' => 'data-flow');
    $allowed = array('name', 'exit', 'duration', 'delay', 'offset', 'inset', 'reverse', 'scrollDriven', 'drivenEnd', 'stagger', 'group', 'hasExit');

    foreach ($animation as $key => $value) {
        if (!in_array($key, $allowed, true) || !is_scalar($value) || $value === '' || $value === false) continue;
        $tags->set_attribute($names[$key] ?? "data-{$key}", $key === 'group' ? 'true' : (string) (is_bool($value) ? 'true' : $value));
    }

    return $tags->get_updated_html();
}
