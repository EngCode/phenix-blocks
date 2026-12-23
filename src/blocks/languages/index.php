<?php
/**
 * Phenix Blocks
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== The Site's Languages ====//
if (!function_exists('pds_languages_plugin')) :
    /**
     * The active translation plugin the Languages block reads: Polylang, WPML or TranslatePress ('' for none).
     * Polylang comes first: it also answers some WPML functions.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_languages_plugin() {
        if (function_exists('pll_the_languages')) return 'Polylang';
        if (defined('ICL_SITEPRESS_VERSION')) return 'WPML';
        if (function_exists('trp_custom_language_switcher')) return 'TranslatePress';
        return '';
    }
endif;

if (!function_exists('pds_languages_list')) :
    /**
     * The languages of the site, or of the block's own list (PB-182), each with the link to the current page in that language.
     * $settings: the block's languages attribute (source, custom, hideCurrent, hideMissing). hideCurrent is left to the Language Link.
     * Each language: name, code, locale (for lang and hreflang), url, flag (an image address of the translation plugin) and current.
     * Filterable with pds_languages, for another translation plugin. Values are not escaped here.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return array
    */
    function pds_languages_list($settings = array()) {
        $settings = (array) $settings;
        $plugin = pds_languages_plugin();
        $skip_missing = !empty($settings['hideMissing']);
        $languages = array();

        //===> The Block's Own List: the current language is the one with the site's language code <===//
        if (($settings['source'] ?? '') === 'custom') {
            $locale = strtolower(str_replace('_', '-', determine_locale()));
            foreach ((array) ($settings['custom'] ?? array()) as $item) {
                if (!is_array($item)) continue;
                $code = is_scalar($item['code'] ?? '') ? trim((string) ($item['code'] ?? '')) : '';
                $name = is_scalar($item['name'] ?? '') ? trim((string) ($item['name'] ?? '')) : '';
                if ($name === '' && $code === '') continue;
                $tag = strtolower(str_replace('_', '-', $code));
                $languages[] = array(
                    'name' => $name !== '' ? $name : $code, 'code' => $code, 'locale' => str_replace('_', '-', $code), 'flag' => '',
                    'url' => is_scalar($item['url'] ?? '') ? (string) ($item['url'] ?? '') : '',
                    'current' => $tag !== '' && ($tag === $locale || strpos($locale, $tag . '-') === 0),
                );
            }
        }

        //===> Polylang <===//
        elseif ($plugin === 'Polylang') {
            foreach ((array) pll_the_languages(array('raw' => 1, 'hide_if_no_translation' => $skip_missing ? 1 : 0)) as $item) {
                $languages[] = array('name' => $item['name'], 'code' => $item['slug'], 'locale' => $item['locale'], 'url' => $item['url'], 'flag' => $item['flag'], 'current' => !empty($item['current_lang']));
            }
        }

        //===> WPML <===//
        elseif ($plugin === 'WPML') {
            $current = apply_filters('wpml_current_language', null);
            foreach ((array) apply_filters('wpml_active_languages', null, array('skip_missing' => $skip_missing ? 1 : 0)) as $key => $item) {
                $code = $item['language_code'] ?? $item['code'] ?? $key;
                $languages[] = array(
                    'name' => $item['native_name'] ?? $item['translated_name'] ?? $code, 'code' => $code, 'locale' => str_replace('_', '-', $item['default_locale'] ?? $code),
                    'url' => $item['url'] ?? '', 'flag' => $item['country_flag_url'] ?? '', 'current' => !empty($item['active']) || $code === $current,
                );
            }
        }

        //===> TranslatePress: every page exists in every language <===//
        elseif ($plugin === 'TranslatePress') {
            global $TRP_LANGUAGE;
            $current = $TRP_LANGUAGE ? $TRP_LANGUAGE : get_locale();
            foreach ((array) trp_custom_language_switcher() as $key => $item) {
                $locale = $item['language_code'] ?? $key;
                $languages[] = array(
                    'name' => $item['language_name'] ?? $locale, 'code' => $item['short_language_name'] ?? $locale, 'locale' => str_replace('_', '-', $locale),
                    'url' => $item['current_page_url'] ?? '', 'flag' => $item['flag_link'] ?? '', 'current' => $locale === $current,
                );
            }
        }

        return (array) apply_filters('pds_languages', $languages, $settings, $plugin);
    }
endif;

//==== A Language in a Saved Button ====//
if (!function_exists('pds_language_button')) :
    /**
     * Write a language into the saved Language Button or Language Link: the flag, the name or code, and (for links) the address,
     * lang and hreflang. The current language gets is-active and aria-current.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_language_button($html, $language, $attributes, $is_link) {
        $name = wp_strip_all_tags((string) ($language['name'] ?? ''));
        $code = strtoupper((string) ($language['code'] ?? ''));
        $flag = !isset($attributes['flag']) || $attributes['flag'] ? esc_url((string) ($language['flag'] ?? '')) : '';
        $show = $attributes['show'] ?? 'name';
        $is_square = strpos((string) ($attributes['type'] ?? ''), 'square') !== false;

        //===> The Text: flag only with no flag to show falls back to the name <===//
        $text = $show === 'code' && $code !== '' ? $code : ($show === 'none' && $flag !== '' ? '' : $name);
        if ($is_square) $text = '';
        $inner = $flag !== '' ? '<img class="px-flag' . ($text === '' ? ' px-flag-only' : '') . '" src="' . $flag . '" alt="" aria-hidden="true" />' : '';
        $inner .= esc_html($text);

        $tags = new WP_HTML_Tag_Processor(trim($html));
        if (!$tags->next_tag()) return '';
        if ($text !== $name) $tags->set_attribute('aria-label', $name);
        if ($is_square) $tags->set_attribute('title', $name);
        //===> TranslatePress translates the page's text: language names stay as they are <===//
        $tags->set_attribute('data-no-translation', true);

        if ($is_link) {
            $tags->set_attribute('href', esc_url((string) ($language['url'] ?? '')));
            $tags->remove_attribute('rel');
            if (!empty($language['locale'])) {
                $tags->set_attribute('lang', (string) $language['locale']);
                $tags->set_attribute('hreflang', (string) $language['locale']);
            }
            if (!empty($language['current'])) {
                $tags->add_class('is-active');
                $tags->set_attribute('aria-current', 'true');
            }
        } else {
            $tags->set_attribute('type', 'button');
            $tags->set_attribute('aria-haspopup', 'true');
            $tags->set_attribute('aria-expanded', 'false');
        }

        //===> The Saved Label Gives Way to the Language (quoted attribute values may hold a ">") <===//
        return (string) preg_replace_callback('#^(<[a-z]+(?:[^>"\']|"[^"]*"|\'[^\']*\')*>).*(</[a-z]+>)$#si', function ($parts) use ($inner) {
            return $parts[1] . $inner . $parts[2];
        }, $tags->get_updated_html());
    }
endif;

//==== The Languages in the Editor ====//
if (!function_exists('pds_languages_editor_data')) :
    /**
     * Pass the site's languages and the translation plugin's name to the editor as window.pdsLanguages, for the block's preview.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return void
    */
    function pds_languages_editor_data() {
        $languages = array_map(function ($language) {
            return array('name' => (string) $language['name'], 'code' => (string) $language['code'], 'flag' => esc_url_raw((string) $language['flag']), 'current' => !empty($language['current']));
        }, array_values(pds_languages_list()));
        wp_add_inline_script('pds-blocks-logic', 'window.pdsLanguages = ' . wp_json_encode(array('plugin' => pds_languages_plugin(), 'languages' => $languages)) . ';', 'before');
    }

    add_action('enqueue_block_editor_assets', 'pds_languages_editor_data');
endif;

//==== Block Render ====//
/**
 * Languages block (PB-182): the saved wrapper, or nothing when there is no other language to choose.
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return string
*/
function pds_languages_render($attributes, $content) {
    $languages = pds_languages_list($attributes['languages'] ?? array());
    $others = array_filter($languages, function ($language) { return empty($language['current']); });
    if (empty($others)) return '';

    $tags = new WP_HTML_Tag_Processor($content);
    if (!$tags->next_tag()) return '';
    if ($tags->get_attribute('role') === null) $tags->set_attribute('role', 'navigation');
    if ($tags->get_attribute('aria-label') === null) $tags->set_attribute('aria-label', __('Languages', 'pds-blocks'));
    return $tags->get_updated_html();
}
