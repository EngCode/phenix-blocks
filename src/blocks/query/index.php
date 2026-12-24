<?php
/**
 * Phenix Blocks
 * @since Phenix WP 1.0
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== Block Render ====//
/**
 * Posts Query block. Saved before PB-504 (no inner blocks): rendered as before by pds_query_render_legacy(), with the
 * Card Template it saved ("_placeholder" when none was saved). Since PB-504 its Grid Row and Card are rendered in $content
 * (the Card repeats per post, pds_posts_query_cards()), and the pagination follows, from the same query.
 * @since Phenix Blocks 1.0
 * @return string
*/
function pds_query_render($block_attributes, $content, $block = null) {
    //===> Saved Before PB-504 <===//
    if (!$block || empty($block->parsed_block['innerBlocks'])) {
        if ($block) $block_attributes['template_part'] = $block->parsed_block['attrs']['template_part'] ?? '_placeholder';
        return pds_query_render_legacy($block_attributes);
    }

    //===> Filter Bar Before the Posts (PB-124) <===//
    $query = (array) ($block_attributes['query'] ?? array());
    $content = pds_posts_query_filter_bar($query, $content);

    //===> Pagination After the Posts <===//
    if (!isset($query['pagination']) || $query['pagination'] !== true) return $content;
    $run = pds_posts_query_run($query);
    if (!$run['query'] || !$run['query']->have_posts()) return $content;
    ob_start();
    pds_pagination($run['query'], $run['pagination']);
    return $content . ob_get_clean();
}

//==== Filter Bar Taxonomy ====//
/**
 * The taxonomy of a Posts Query's Filter Bar (PB-124), or '' when it has none or the taxonomy doesn't exist.
 * @since Phenix Blocks 1.8.1
 * @return string
*/
function pds_posts_query_filter_taxonomy($query) {
    $taxonomy = is_string($query['filter_taxonomy'] ?? null) ? sanitize_key($query['filter_taxonomy']) : '';
    if ($taxonomy === '' || $taxonomy === 'none' || !taxonomy_exists($taxonomy)) return '';
    return $taxonomy;
}

//==== Filter Bar ====//
/**
 * Wraps the posts in a .px-filter with a bar of the terms the posts on the page have (PB-124). The Card marks each post
 * with .px-filter-item and .px-term-{id} (pds_posts_query_cards()), and the Phenix gridFilter() shows the matching ones.
 * Sliders are left as they are: hiding slides would break the slider.
 * @since Phenix Blocks 1.8.1
 * @return string
*/
function pds_posts_query_filter_bar($query, $content) {
    //===> Only with a Taxonomy, Posts and no Slider <===//
    $taxonomy = pds_posts_query_filter_taxonomy($query);
    if ($taxonomy === '' || strpos($content, 'px-slider') !== false) return $content;
    $run = pds_posts_query_run($query);
    if (!$run['query'] || !$run['query']->have_posts()) return $content;

    //===> Terms of the Posts on the Page <===//
    $post_ids = wp_list_pluck($run['query']->posts, 'ID');
    $terms    = wp_get_object_terms($post_ids, $taxonomy, array('orderby' => 'name'));
    if (is_wp_error($terms) || empty($terms)) return $content;

    //===> Classes: the bar, the buttons, and the normal and active button states <===//
    $text = function ($key, $default) use ($query) {
        return is_string($query[$key] ?? null) && trim($query[$key]) !== '' ? sanitize_text_field($query[$key]) : $default;
    };
    $container = $text('filter_container', 'flexbox flow-wrap align-center mb-20');
    $button    = $text('filter_button', 'btn small radius-sm me-10 mb-10');
    $normal    = $text('filter_normal', 'light');
    $active    = $text('filter_active', 'primary');
    $all_label = $text('filter_all', __('All', 'pds-blocks'));

    //===> Buttons: All, then each term <===//
    $buttons = '<button type="button" class="' . esc_attr("{$button} {$active}") . '" data-filter="all">' . esc_html($all_label) . '</button>';
    foreach ($terms as $term) {
        $buttons .= '<button type="button" class="' . esc_attr("{$button} {$normal}") . '" data-filter=".px-term-' . (int) $term->term_id . '">' . esc_html($term->name) . '</button>';
    }

    //===> The Bar Before the Posts <===//
    return '<div class="px-filter" data-normal="' . esc_attr($normal) . '" data-active="' . esc_attr($active) . '">'
        . '<div class="' . esc_attr($container) . '" role="group" aria-label="' . esc_attr__('Filter', 'pds-blocks') . '">' . $buttons . '</div>'
        . $content . '</div>';
}

//==== Search Post Type ====//
/**
 * The post type of a search without one in the block or the URL: the types of the page's own search ("any" unless a
 * plugin or the theme limits it), and blog posts on a page that is not a search.
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return string|array
*/
function pds_query_search_type() {
    global $wp_query;
    if (!$wp_query || !$wp_query->is_search()) return 'post';
    $post_type = $wp_query->get('post_type');
    return empty($post_type) ? 'any' : $post_type;
}

//==== Search Results per Page ====//
/**
 * The results per page of a search without a post type of its own. WordPress answers 404 for a page its own search doesn't
 * have, so when the block would need more pages than that search has, the page's own number is used.
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return int
*/
function pds_query_search_per_page($per_page) {
    global $wp_query;
    if ($per_page < 1 || !$wp_query || !$wp_query->is_search()) return $per_page;
    $page_own = (int) $wp_query->get('posts_per_page');
    return ceil($wp_query->found_posts / $per_page) > max(1, $wp_query->max_num_pages) && $page_own !== 0 ? $page_own : $per_page;
}

//==== Card Template of the Current Post ====//
/**
 * The markup of the theme's Card Template for the current post. A card that stops with an error is left out and the
 * error is logged, so one post (a page in a product card, for example) doesn't stop the whole page.
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return string
*/
function pds_query_card($template_part, $the_query) {
    $level = ob_get_level();
    $post_id = get_the_ID();
    ob_start();
    try {
        get_template_part('template-parts/' . $template_part);
        return ob_get_clean();
    } catch (\Throwable $error) {
        //===> Drop What the Card Printed, and Go Back to the Posts of the Query <===//
        while (ob_get_level() > $level) ob_end_clean();
        $the_query->reset_postdata();
        error_log(sprintf('Phenix Blocks: the card "%s" was left out for post %d: %s in %s:%d', $template_part, $post_id, $error->getMessage(), $error->getFile(), $error->getLine())); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log -- the error stopped the page before, and was logged by PHP
        return '';
    }
}

//==== Query Arguments ====//
/**
 * The WP_Query arguments of a Posts Query and its pds_pagination() options, built as pds_query_render_legacy() builds them:
 * the pagination_* keys, the taxonomies and terms, per page, the page, and the search keywords and URL filters.
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return array{0: array, 1: array}
*/
function pds_posts_query_args($query) {
    $query = (array) $query;

    //===> Pagination Options (PB-193): the pds_pagination() parameters, kept out of the WP_Query arguments <===//
    $pagination_options = array();
    foreach (array('container', 'buttons', 'normal_btn', 'active_btn', 'next_icon', 'prev_icon') as $option) {
        if (isset($query["pagination_{$option}"]) && is_string($query["pagination_{$option}"]) && trim($query["pagination_{$option}"]) !== '') {
            $pagination_options[$option] = sanitize_text_field($query["pagination_{$option}"]);
        }
        unset($query["pagination_{$option}"]);
    }
    //===> Filter Bar Settings (PB-124): not WP_Query arguments <===//
    foreach (array_keys($query) as $key) { if (strpos((string) $key, 'filter_') === 0) unset($query[$key]); }

    //===> Generate Taxonomies Query <===//
    if (isset($query['taxonomies-types']) && count($query['taxonomies-types']) > 0) {
        //===> Create Taxonomies in Query <===//
        $query['tax_query'] = array('relation' => 'AND');

        //===> for Each Taxonomy Type <===//
        foreach ($query['taxonomies-types'] as $taxonomy) {
            //===> Push the Taxonomy and its Terms <===//
            if (isset($query[$taxonomy.'-terms']) && count($query[$taxonomy.'-terms']) > 0) {
                //===> Get Terms <===//
                $terms = array();
                foreach ($query[$taxonomy.'-terms'] as $term) {
                    $terms[] = (int) $term;
                }

                //===> Add the Taxonomy <===//
                $query['tax_query'][] = array(
                    'terms' => $terms,
                    'operator' => 'IN',
                    'field' => 'term_id',
                    'taxonomy' => $taxonomy,
                    'include_children' => true,
                );
            }
        }

        //===> Remove unnecessary Args from the Query <===//
        unset($query['taxonomies-types']);
        unset($query[$taxonomy.'-terms']);
    }

    /*===> Sort by a Custom Field (PB-189): the meta key goes with a Meta Value order only, since a meta key alone also filters the posts <===*/
    $orderby = is_string($query['orderby'] ?? null) ? $query['orderby'] : '';
    if (in_array($orderby, array('meta_value', 'meta_value_num'), true) && is_string($query['meta_key'] ?? null) && trim($query['meta_key']) !== '') {
        $query['meta_key'] = sanitize_text_field($query['meta_key']);
    } else {
        unset($query['meta_key']);
        if ($orderby === 'meta_value' || $orderby === 'meta_value_num') unset($query['orderby']);
    }

    /*===> Query Items <===*/
    $posts_per_page = isset($query['per_page']) ? (int) $query['per_page'] : get_option('posts_per_page', 12);
    $query['posts_per_page'] = $posts_per_page;

    /*===> Set Pagination Page <===*/
    $paged = get_query_var('paged') ? get_query_var('paged') : (get_query_var('page') ? get_query_var('page') : 1);
    $query['paged'] = $paged;

    /*===> Ensure proper post counting <===*/
    $query['no_found_rows'] = false;
    $query['fields'] = '';

    /*===> Check for Search Query <===*/
    if (isset($query['s'])) {
        //===> if Search is Enable <===//
        if ($query['s'] === true) {
            //===> Get Search Keywords <===//
            $query['s'] = isset($_GET["s"]) ? sanitize_text_field(wp_unslash($_GET["s"])) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- public search links (GET), read only

            //===> Get the Post Type <===//
            if (isset($_GET["post_type"])) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                $query['post_type'] = sanitize_text_field(wp_unslash($_GET["post_type"])); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
            }

            //===> Set Default Type <===//
            else if (!isset($query['post_type']) || empty($query['post_type'])) {
                $query['post_type'] = pds_query_search_type();
                $query['posts_per_page'] = pds_query_search_per_page($posts_per_page);
            };

            //===> Generate Taxonomies from the URL <===//
            if (!isset($query['tax_query'])) {
                $query['tax_query'] = array('relation' => 'AND');
            }

            //===> for Each Taxonomy of the Post Type <===//
            foreach (get_object_taxonomies($query['post_type'] === 'any' ? array_values(get_post_types(array('exclude_from_search' => false))) : $query['post_type']) as $taxonomy) {
                //===> Skip Taxonomies Not Present in the URL <===//
                if (!isset($_GET[$taxonomy]) || $_GET[$taxonomy] === '') continue; // phpcs:ignore WordPress.Security.NonceVerification.Recommended

                //===> Support Comma Separated & Array Params, each term sanitized <===//
                $url_value = wp_unslash($_GET[$taxonomy]); // phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- each term is sanitized on the next line
                $url_terms = array_map('sanitize_text_field', is_array($url_value) ? $url_value : explode(',', (string) $url_value));
                $url_terms = array_values(array_filter($url_terms, function($term) { return $term !== ''; }));

                //===> Add the Taxonomy to the Query <===//
                if (count($url_terms) > 0) {
                    $query['tax_query'][] = array(
                        'terms' => $url_terms,
                        'operator' => 'IN',
                        'field' => 'slug',
                        'taxonomy' => $taxonomy,
                        'include_children' => true,
                    );
                }
            }
        }
        //===> if its Disable Delete the Prop <===//
        else { unset($query['s']); }
    };

    return array($query, $pagination_options);
}

//==== Run a Posts Query Once per Request ====//
/**
 * The query of a Posts Query, run once for its Card and its pagination: a WP_Query for a post type, or the main query
 * with the block's per page and page (query_posts(), as before) when no post type is set.
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return array{query: WP_Query|null, pagination: array}
*/
function pds_posts_query_run($query_attribute) {
    static $runs = array();
    list($query, $pagination_options) = pds_posts_query_args($query_attribute);
    $key = md5((string) wp_json_encode($query));
    if (isset($runs[$key])) return $runs[$key];

    global $wp_query;
    $the_query = null;
    if (!empty($query['post_type'])) {
        $the_query = new WP_Query($query);
    } elseif (isset($query['post_type'])) {
        //===> An empty post type: the old render looped the current query as it is <===//
        $the_query = $wp_query;
    } elseif (!is_admin() && $wp_query && $wp_query->is_main_query()) {
        $current_query = $wp_query->query;
        $current_query['posts_per_page'] = $query['posts_per_page'];
        $current_query['paged'] = $query['paged'];
        query_posts($current_query); // phpcs:ignore WordPress.WP.DiscouragedFunctions.query_posts_query_posts -- the block pages the main query on archives, so pagination links follow it (as since 1.0)
        $the_query = $GLOBALS['wp_query'];
    }

    return $runs[$key] = array('query' => $the_query, 'pagination' => $pagination_options);
}

//==== The Card per Post ====//
/**
 * The posts of a Posts Query for its Card (pds_card_render()): the Card Template per post, or the Card's inner blocks per
 * post with postId and postType in context. No wrapper per post: the Grid Row (or the page) holds them.
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return string
*/
function pds_posts_query_cards($block) {
    $run = pds_posts_query_run($block->context['phenix/postsQuery'] ?? array());
    $the_query = $run['query'];
    if (!$the_query || !$the_query->have_posts()) return '';
    $template_part = pds_blocks_template_slug($block->context['phenix/postsTemplatePart'] ?? '');
    $filter_taxonomy = pds_posts_query_filter_taxonomy($block->context['phenix/postsQuery'] ?? array());

    $markup = '';
    while ($the_query->have_posts()) {
        $the_query->the_post();
        if ($template_part !== '') {
            $markup .= pds_posts_query_filter_item(pds_query_card($template_part, $the_query), $filter_taxonomy);
            continue;
        }
        $block_instance = $block->parsed_block;
        $block_instance['blockName'] = 'core/null';
        $markup .= pds_posts_query_filter_item((new WP_Block($block_instance, array('postId' => get_the_ID(), 'postType' => get_post_type())))->render(array('dynamic' => false)), $filter_taxonomy);
    }
    $the_query->rewind_posts();
    wp_reset_postdata();
    return $markup;
}

//==== Filter Item ====//
/**
 * Marks the top-level elements of a post's card for the Filter Bar (PB-124): .px-filter-item and a .px-term-{id} class
 * for each term the current post has in the taxonomy. Without a taxonomy the markup is returned as it is.
 * @since Phenix Blocks 1.8.1
 * @return string
*/
function pds_posts_query_filter_item($markup, $taxonomy) {
    if ($taxonomy === '' || trim($markup) === '') return $markup;

    //===> The Classes of the Current Post <===//
    $classes = array('px-filter-item');
    $terms   = get_the_terms(get_the_ID(), $taxonomy);
    if (is_array($terms)) foreach ($terms as $term) $classes[] = 'px-term-' . (int) $term->term_id;

    //===> Every Top-Level Element: the HTML Processor knows the depth <===//
    $html = class_exists('WP_HTML_Processor') && method_exists('WP_HTML_Processor', 'get_current_depth') ? WP_HTML_Processor::create_fragment($markup) : null;
    if ($html) {
        $top = null;
        while ($html->next_tag()) {
            if ($html->is_tag_closer()) continue;
            $depth = $html->get_current_depth();
            if ($top === null) $top = $depth;
            if ($depth === $top) foreach ($classes as $class) $html->add_class($class);
        }
        if ($top !== null && !$html->get_last_error()) return $html->get_updated_html();
    }

    //===> Markup the HTML Processor doesn't support: the first element only <===//
    $tags = new WP_HTML_Tag_Processor($markup);
    if (!$tags->next_tag()) return $markup;
    foreach ($classes as $class) $tags->add_class($class);
    return $tags->get_updated_html();
}

//==== Posts Query Saved Before PB-504 ====//
/**
 * Posts Query saved before PB-504 (no inner blocks): posts of a custom or the main query, each rendered with a theme
 * template part, inside the grid or slider wrapper of the PHP options renderer. Kept as it was until no such block is left.
 * @since Phenix Blocks 1.0
 * @return string
*/
function pds_query_render_legacy($block_attributes) {
    //===> Start Collecting Data <===//
    $markup = '';ob_start();

    //===> Define Attributes <===//
    $slider_attrs = ""; 
    $grid_classes = "";
    $query = $block_attributes['query'];

    //===> Pagination Options (PB-193): the pds_pagination() parameters, kept out of the WP_Query arguments <===//
    $pagination_options = array();
    foreach (array('container', 'buttons', 'normal_btn', 'active_btn', 'next_icon', 'prev_icon') as $option) {
        if (isset($query["pagination_{$option}"]) && is_string($query["pagination_{$option}"]) && trim($query["pagination_{$option}"]) !== '') {
            $pagination_options[$option] = sanitize_text_field($query["pagination_{$option}"]);
        }
        unset($query["pagination_{$option}"]);
    }

    $template_part = pds_blocks_template_slug($block_attributes['template_part'] ?? '');

    //===> Generate Taxonomies Query <===//
    if (isset($query['taxonomies-types']) && count($query['taxonomies-types']) > 0) {
        //===> Create Taxonomies in Query <===//
        $query['tax_query'] = array('relation' => 'AND');

        //===> for Each Taxonomy Type <===//
        foreach ($query['taxonomies-types'] as $taxonomy) {
            //===> Push the Taxonomy and its Terms <===//
            if (isset($query[$taxonomy.'-terms']) && count($query[$taxonomy.'-terms']) > 0) {
                //===> Get Terms <===//
                $terms = array();
                foreach ($query[$taxonomy.'-terms'] as $term) {
                    $terms[] = (int) $term;
                }

                //===> Add the Taxonomy <===//
                $query['tax_query'][] = array(
                    'terms' => $terms,
                    'operator' => 'IN',
                    'field' => 'term_id',
                    'taxonomy' => $taxonomy,
                    'include_children' => true,
                );
            }
        }

        //===> Remove unnecessary Args from the Query <===//
        unset($query['taxonomies-types']);
        unset($query[$taxonomy.'-terms']);
    }

    //===> Render Options <===//
    $renderedProps = pds_blocks_options_render($block_attributes, $slider_attrs, $grid_classes, true);

    //===> Get Rendered Attributes <===//
    $slider_attrs = $renderedProps["slider_attrs"];
    $grid_classes = $renderedProps["grid_classes"];

    //===> Get Current Global Query <===//
    global $wp_query;

    /*===> Query Items <===*/
    $posts_per_page = isset($query['per_page']) ? (int) $query['per_page'] : get_option('posts_per_page', 12);
    $query['posts_per_page'] = $posts_per_page;

    /*===> Set Pagination Page <===*/
    $paged = get_query_var('paged') ? get_query_var('paged') : (get_query_var('page') ? get_query_var('page') : 1);
    $query['paged'] = $paged;

    /*===> Ensure proper post counting <===*/
    $query['no_found_rows'] = false;
    $query['fields'] = '';

    /*===> Check for Search Query <===*/
    if (isset($query['s'])) {
        //===> if Search is Enable <===//
        if ($query['s'] === true) {
            //===> Get Search Keywords <===//
            $query['s'] = isset($_GET["s"]) ? sanitize_text_field(wp_unslash($_GET["s"])) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- public search links (GET), read only

            //===> Get the Post Type <===//
            if (isset($_GET["post_type"])) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                $query['post_type'] = sanitize_text_field(wp_unslash($_GET["post_type"])); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
            }

            //===> Set Default Type <===//
            else if (!isset($query['post_type']) || empty($query['post_type'])) {
                $query['post_type'] = pds_query_search_type();
                $query['posts_per_page'] = pds_query_search_per_page($posts_per_page);
            };

            //===> Generate Taxonomies from the URL <===//
            if (!isset($query['tax_query'])) {
                $query['tax_query'] = array('relation' => 'AND');
            }

            //===> for Each Taxonomy of the Post Type <===//
            foreach (get_object_taxonomies($query['post_type'] === 'any' ? array_values(get_post_types(array('exclude_from_search' => false))) : $query['post_type']) as $taxonomy) {
                //===> Skip Taxonomies Not Present in the URL <===//
                if (!isset($_GET[$taxonomy]) || $_GET[$taxonomy] === '') continue; // phpcs:ignore WordPress.Security.NonceVerification.Recommended

                //===> Support Comma Separated & Array Params, each term sanitized <===//
                $url_value = wp_unslash($_GET[$taxonomy]); // phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- each term is sanitized on the next line
                $url_terms = array_map('sanitize_text_field', is_array($url_value) ? $url_value : explode(',', (string) $url_value));
                $url_terms = array_values(array_filter($url_terms, function($term) { return $term !== ''; }));

                //===> Add the Taxonomy to the Query <===//
                if (count($url_terms) > 0) {
                    $query['tax_query'][] = array(
                        'terms' => $url_terms,
                        'operator' => 'IN',
                        'field' => 'slug',
                        'taxonomy' => $taxonomy,
                        'include_children' => true,
                    );
                }
            }
        }
        //===> if its Disable Delete the Prop <===//
        else { unset($query['s']); }
    };

    //===> Create New Query <===//
    if (isset($query['post_type'])) {
        $the_query = new WP_Query($query);
    }

    //===> Apply Custom Options to Main Query <====//
    elseif (!is_admin() && $wp_query->is_main_query()) {
        //===> Get Current Query <====//
        $current_query = $wp_query->query;

        //===> Merge New Parameters <====//
        $current_query['posts_per_page'] = $posts_per_page;
        $current_query['paged'] = $paged;

        //===> Reset Query with New Parameters <====//
        query_posts($current_query); // phpcs:ignore WordPress.WP.DiscouragedFunctions.query_posts_query_posts -- the block pages the main query on archives, so pagination links follow it (as since 1.0)
    }

    //==== Start Query =====//
    //===> A search of the block's own post type stays empty without results: the page's own search may have other types <===//
    $own_search = isset($the_query, $query['s']) && $wp_query->is_search() && !isset($_GET['post_type']); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
    if (isset($the_query) && $the_query->have_posts() || !$own_search && have_posts()) {
        //===> Grid Wrapper <===//
        if (!empty($block_attributes['isFlexbox']) || isset($block_attributes['flexbox']['slider']) && $block_attributes['flexbox']['slider']) {
            echo '<div class="'.esc_attr($grid_classes).'" '.$slider_attrs. '>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- $slider_attrs is built with esc_attr()
        }

        //===> Custom Loop <===//
        if (isset($query['post_type']) && !empty($query['post_type']) && $the_query->have_posts()) {
            while ($the_query->have_posts()):
                //=== Template Part ===//
                $the_query->the_post();
                echo pds_query_card($template_part, $the_query); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the markup of the theme's own template part
            endwhile;
        } 
        //===> Native Loop <===//
        else {
            //===> Start Loop <===//
            while (have_posts()):
                //=== Template Part ===//
                the_post();
                echo pds_query_card($template_part, $wp_query); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the markup of the theme's own template part
            endwhile;
        };

        //===> End Grid Wrapper <===//
        if (!empty($block_attributes['isFlexbox']) || isset($block_attributes['flexbox']['slider']) && $block_attributes['flexbox']['slider']) {
            echo '</div>';
        }

        //=== Pagination ===//
        if (isset($query['pagination']) && $query['pagination'] === true) {
            //===> Custom Query <===//
            if (isset($query['post_type']) && $the_query->have_posts() && !empty($query['post_type'])) {
                pds_pagination($the_query, $pagination_options);
            } 
            //===> Native Query <===//
            else {
                pds_pagination($wp_query, $pagination_options);
            };
        }

        //=== Reset Query Data ===//
        wp_reset_postdata();
    }

    //===> Stop Collecting Data <===//
    $blockOutput = ob_get_clean();
    $markup  .= $blockOutput;
    return "{$markup}";
}
