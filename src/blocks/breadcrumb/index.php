<?php
/**
 * Phenix Blocks: Breadcrumb block (PB-528)
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== The Breadcrumb Items of the Page Being Viewed ====//
if (!function_exists('pds_breadcrumb_items')) :
    /**
     * The breadcrumb items, from the home page to the page being viewed. Page Head and the Breadcrumb block print them.
     * Each item: label (HTML a post title may have; cleaned again when printed), url (empty for no link), and home / current flags. Filterable with pds_breadcrumb_items.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return array
    */
    function pds_breadcrumb_items() {
        $items = array();

        //===> Home <===//
        $items[] = array('label' => is_rtl() ? esc_html__('الرئيسية', 'pds-blocks') : esc_html__('Home', 'pds-blocks'), 'url' => (string) get_option('home'), 'home' => true);

        //===> Post Type or Archive <===//
        if (is_category() || is_archive() || is_single()) {
            if (is_single()) {
                $type = get_post_type_object(get_post_type());
                if ($type) $items[] = array('label' => esc_html($type->labels->name), 'url' => (string) get_post_type_archive_link(get_post_type()), 'link' => true);
            } else {
                $items[] = array('label' => wp_kses_post(get_the_archive_title()), 'url' => '');
            }
        }

        //===> The Post's First Category, then its Title <===//
        if (is_single() || is_page()) {
            if (is_single()) {
                $terms = get_post_type(get_the_ID()) === 'product' ? get_the_terms(get_the_ID(), 'product_cat') : get_the_category();
                if (!empty($terms) && !is_wp_error($terms)) {
                    $link = get_term_link($terms[0]);
                    $items[] = array('label' => esc_html($terms[0]->name), 'url' => is_wp_error($link) ? '' : (string) $link, 'link' => true);
                }
            }
            $items[] = array('label' => wp_kses_post(get_the_title()), 'url' => '', 'current' => true);
        }

        return (array) apply_filters('pds_breadcrumb_items', $items);
    }
endif;

//==== Breadcrumb Items as List Items ====//
if (!function_exists('pds_breadcrumb_list_items')) :
    /**
     * The items as <li> elements. $home_icon is the class list of the home item (empty for none).
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_breadcrumb_list_items($items, $home_icon = 'fas fa-home tx-icon', $hide_home = false, $hide_current = false) {
        $html = '';
        foreach ($items as $item) {
            if (($hide_home && !empty($item['home'])) || ($hide_current && !empty($item['current']))) continue;
            $class = !empty($item['home']) && $home_icon !== '' ? ' class="'.esc_attr($home_icon).'"' : '';
            $current = !empty($item['current']) ? ' aria-current="page"' : '';
            $label = wp_kses_post((string) ($item['label'] ?? ''));
            $html .= '<li'.$class.$current.'>'.((!empty($item['url']) || !empty($item['link'])) ? '<a href="'.esc_url($item['url'] ?? '').'">'.$label.'</a>' : $label).'</li>';
        }
        return $html;
    }
endif;

//==== Block Render ====//
if (!function_exists('pds_breadcrumb_render')) :
    /**
     * Breadcrumb block: a <nav> with the items. In the editor (a REST request) sample items stand in for the page's.
     * Yoast SEO's breadcrumb is used when it is active, as in Page Head.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_breadcrumb_render($block_attributes, $content) {
        $block_attributes = (array) $block_attributes;
        $setting = isset($block_attributes['setting']) && is_array($block_attributes['setting']) ? $block_attributes['setting'] : array();
        $in_editor = function_exists('wp_is_serving_rest_request') && wp_is_serving_rest_request();
        if (is_front_page() && !$in_editor) return '';

        //===> Wrapper: saved by the editor since 2.0.0-alpha.2; Breadcrumbs saved before it get their classes from the deprecated PHP renderer <===//
        $wrapper = trim((string) $content);
        if ($wrapper === '' || !preg_match('#^<nav\b[^>]*>\s*</nav>$#i', $wrapper)) {
            $rendered = pds_blocks_options_render(array_diff_key($block_attributes, array('setting' => 1)), '', 'wp-block-phenix-breadcrumb pds-breadcrumb ', true);
            $wrapper = '<nav class="'.esc_attr(trim($rendered['grid_classes'])).'" aria-label="'.esc_attr__('Breadcrumb', 'pds-blocks').'"></nav>';
        }

        //===> Separator: plain text, no quotes, backslashes or markup <===//
        $separator = isset($setting['separator']) && is_scalar($setting['separator']) ? mb_substr(trim(preg_replace('/["\'<>;{}]/', '', (string) $setting['separator'])), 0, 3) : '';
        $list_attrs = $separator !== '' ? ' style="--divider-icon: &quot;'.esc_attr(str_replace('\\', '\\\\', $separator)).'&quot;"' : ' data-type="font-icon"';

        //===> Items <===//
        $home_icon = !empty($setting['no_home_icon']) ? '' : trim((isset($setting['home_icon']) && is_string($setting['home_icon']) && trim($setting['home_icon']) !== '' ? $setting['home_icon'] : 'fas fa-home').' tx-icon');
        $items = $in_editor ? array(
            array('label' => is_rtl() ? esc_html__('الرئيسية', 'pds-blocks') : esc_html__('Home', 'pds-blocks'), 'url' => '#', 'home' => true),
            array('label' => esc_html__('Section', 'pds-blocks'), 'url' => '#'),
            array('label' => esc_html__('Current Page', 'pds-blocks'), 'url' => '', 'current' => true),
        ) : pds_breadcrumb_items();

        if (!$in_editor && function_exists('yoast_breadcrumb')) {
            $list = (string) yoast_breadcrumb('<div class="px-breadcrumb flexbox custom-icon links-inherit"'.$list_attrs.'>', '</div>', false);
        } else {
            $list = '<ul class="px-breadcrumb reset-list flexbox custom-icon links-inherit"'.$list_attrs.'>'.pds_breadcrumb_list_items($items, $home_icon, !empty($setting['hide_home']), !empty($setting['hide_current'])).'</ul>';
        }

        return preg_replace('#\s*</nav>$#i', $list.'</nav>', $wrapper, 1);
    }
endif;
