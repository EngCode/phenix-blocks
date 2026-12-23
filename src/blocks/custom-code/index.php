<?php
/**
 * Phenix Blocks
 * @since Phenix WP 1.0
 * @return void
*/
if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== Block Render ====//
/**
 * Custom Code block: the saved HTML, CSS, JavaScript or shortcode output
 * @since Phenix Blocks 1.0
 * @return string
*/
function pds_custom_code_render($block_attributes, $content) {
    $markup = pds_custom_code_markup($block_attributes);

    //===> Print In: the page head or footer (PB-524); the editor preview (a REST request) shows the code in place <===//
    $print_in = $block_attributes['print_in'] ?? '';
    if (in_array($print_in, array('head', 'body', 'footer'), true) && ($block_attributes['type'] ?? 'html') !== 'shortcode' && !(function_exists('wp_is_serving_rest_request') && wp_is_serving_rest_request())) {
        pds_custom_code_queue($print_in, $markup);
        return '';
    }
    return $markup;
}

//==== The Code of a Custom Code Block ====//
/**
 * The markup a Custom Code block prints: HTML as saved, CSS in <style>, JS in a <script> run on DOMContentLoaded, or the shortcode output.
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return string
*/
function pds_custom_code_markup($block_attributes) {
    //===> Start Collecting Data <===//
    $block_attributes = array_merge(array('type' => 'html', 'code' => ''), (array) $block_attributes);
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

//==== Print In: Head and Footer (PB-524) ====//
if (!function_exists('pds_custom_code_queue')) :
    /**
     * Queue code for the page head or footer. The head is printed on wp_head; code that renders after wp_head
     * (classic themes render the content later) is printed by pds_custom_code_print_head() from the post content first,
     * so it is skipped here, else it goes to the footer instead.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return void
    */
    function pds_custom_code_queue($place, $markup = null) {
        static $queue = array('head' => array(), 'body' => array(), 'footer' => array(), 'printed' => array());
        if ($markup === null) return $queue;
        if ($place === 'printed') { $queue['printed'][md5($markup)] = true; return; }
        if (($place === 'head' && did_action('wp_head')) || ($place === 'body' && did_action('wp_body_open'))) {
            if (isset($queue['printed'][md5($markup)])) return;
            $place = 'footer';
        }
        $queue[$place][] = $markup;
    }

    /**
     * Print the queued code of one place, and empty it.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return void
    */
    function pds_custom_code_print($place) {
        $queue = pds_custom_code_queue($place, null);
        foreach (array_unique($queue[$place] ?? array()) as $markup) {
            if (isset($queue['printed'][md5($markup)])) continue;
            echo $markup; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built by pds_custom_code_markup(); the save guard limits JavaScript to unfiltered_html users
            pds_custom_code_queue('printed', $markup);
        }
    }

    /**
     * wp_head: the head code of the viewed post (classic themes render it after wp_head), then what block templates queued.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return void
    */
    function pds_custom_code_print_head() {
        if (is_singular()) {
            $walk = function ($blocks) use (&$walk) {
                foreach ($blocks as $block) {
                    $attrs = $block['attrs'] ?? array();
                    if ($block['blockName'] === 'phenix/custom-code' && in_array($attrs['print_in'] ?? '', array('head', 'body'), true) && ($attrs['type'] ?? 'html') !== 'shortcode') {
                        pds_custom_code_queue($attrs['print_in'], pds_custom_code_markup($attrs));
                    }
                    if (!empty($block['innerBlocks'])) $walk($block['innerBlocks']);
                }
            };
            $post = get_queried_object();
            if ($post instanceof WP_Post && has_block('phenix/custom-code', $post)) $walk(parse_blocks($post->post_content));
        }
        pds_custom_code_print('head');
    }

    add_action('wp_head', 'pds_custom_code_print_head', 1);
    add_action('wp_body_open', function () { pds_custom_code_print('body'); }, 1); //===> Body Open: themes must call wp_body_open() <===//
    add_action('wp_footer', function () { pds_custom_code_print('footer'); }, 20);
endif;

//==== Save Guard: only users with unfiltered_html can add or change JavaScript ====//
if (!function_exists('pds_custom_code_js_list')) :
    /**
     * Collect the code of every Custom Code block of the JavaScript type in parsed blocks.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return array
    */
    function pds_custom_code_js_list($blocks, $list = array()) {
        foreach ($blocks as $block) {
            if ($block['blockName'] === 'phenix/custom-code' && ($block['attrs']['type'] ?? '') === 'javascript') $list[] = (string) ($block['attrs']['code'] ?? '');
            if (!empty($block['innerBlocks'])) $list = pds_custom_code_js_list($block['innerBlocks'], $list);
        }
        return $list;
    }

    /**
     * Empty the JavaScript of Custom Code blocks that are new or changed, keeping code that was already saved.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return array [blocks, changed]
    */
    function pds_custom_code_strip_js($blocks, $allowed) {
        $changed = false;
        foreach ($blocks as $i => $block) {
            if ($block['blockName'] === 'phenix/custom-code' && ($block['attrs']['type'] ?? '') === 'javascript') {
                $code = (string) ($block['attrs']['code'] ?? '');
                if ($code !== '' && !in_array($code, $allowed, true)) { $blocks[$i]['attrs']['code'] = ''; $changed = true; }
            }
            if (!empty($block['innerBlocks'])) {
                list($blocks[$i]['innerBlocks'], $inner_changed) = pds_custom_code_strip_js($block['innerBlocks'], $allowed);
                $changed = $changed || $inner_changed;
            }
        }
        return array($blocks, $changed);
    }

    /**
     * Users without unfiltered_html can't save new JavaScript in Custom Code blocks. WordPress already filters
     * the HTML type with kses for them; plain script text is not markup, so it has to be checked here.
     * Code an administrator saved before stays when such a user edits the post.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return array
    */
    function pds_custom_code_save_guard($data, $postarr) {
        if (current_user_can('unfiltered_html') || empty($data['post_content']) || !str_contains($data['post_content'], 'wp:phenix/custom-code')) return $data;

        $content = wp_unslash($data['post_content']);
        $old = !empty($postarr['ID']) ? get_post_field('post_content', (int) $postarr['ID'], 'raw') : '';
        $allowed = $old ? pds_custom_code_js_list(parse_blocks($old)) : array();

        list($blocks, $changed) = pds_custom_code_strip_js(parse_blocks($content), $allowed);
        if ($changed) $data['post_content'] = wp_slash(serialize_blocks($blocks));
        return $data;
    }

    add_filter('wp_insert_post_data', 'pds_custom_code_save_guard', 20, 2);
endif;
