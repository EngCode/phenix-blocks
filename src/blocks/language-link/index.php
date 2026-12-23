<?php
/**
 * Phenix Blocks
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== Block Render ====//
/**
 * Language Link (PB-182): the saved button once per language (not the current one with Hide Current Language).
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return string
*/
function pds_language_link_render($attributes, $content, $block) {
    $settings = (array) ($block->context['phenix/languages'] ?? array());
    $links = '';
    foreach (pds_languages_list($settings) as $language) {
        if (esc_url((string) ($language['url'] ?? '')) === '' || (!empty($settings['hideCurrent']) && !empty($language['current']))) continue;
        $links .= pds_language_button($content, $language, $attributes, true);
    }
    return $links;
}
