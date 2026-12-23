<?php
/**
 * Phenix Blocks
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== Block Render ====//
/**
 * Language Button (PB-182): the saved button with the current language (the first one when none is current).
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return string
*/
function pds_language_button_render($attributes, $content, $block) {
    $languages = pds_languages_list($block->context['phenix/languages'] ?? array());
    if (empty($languages)) return '';
    $current = array_filter($languages, function ($language) { return !empty($language['current']); });
    return pds_language_button($content, reset($current) ?: reset($languages), $attributes, false);
}
