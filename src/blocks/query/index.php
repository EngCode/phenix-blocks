<?php
/**
 * Phenix Blocks
 * @since Phenix WP 1.0
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== Block Render ====//
/**
 * Posts Query block. Saved before PB-504 (no inner blocks): rendered as before by px_query_render_legacy(), with the
 * Card Template it saved ("_placeholder" when none was saved). Since PB-504 its Grid Row and Card are rendered in $content
 * (the Card repeats per post, pds_posts_query_cards()), and the pagination follows, from the same query.
 * @since Phenix Blocks 1.0
 * @return string
*/
function px_query_render($block_attributes, $content, $block = null) {
    //===> Saved Before PB-504 <===//
    if (!$block || empty($block->parsed_block['innerBlocks'])) {
        if ($block) $block_attributes['template_part'] = $block->parsed_block['attrs']['template_part'] ?? '_placeholder';
        return px_query_render_legacy($block_attributes);
    }

    //===> Pagination After the Posts <===//
    $query = (array) ($block_attributes['query'] ?? array());
    if (!isset($query['pagination']) || $query['pagination'] !== true) return $content;
    $run = pds_posts_query_run($query);
    if (!$run['query'] || !$run['query']->have_posts()) return $content;
    ob_start();
    pagination($run['query'], $run['pagination']);
    return $content . ob_get_clean();
}

//==== Query Arguments ====//
/**
 * The WP_Query arguments of a Posts Query and its pagination() options, built as px_query_render_legacy() builds them:
 * the pagination_* keys, the taxonomies and terms, per page, the page, and the search keywords and URL filters.
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return array{0: array, 1: array}
*/
function pds_posts_query_args($query) {
    $query = (array) $query;

    //===> Pagination Options (PB-193): the pagination() parameters, kept out of the WP_Query arguments <===//
    $pagination_options = array();
    foreach (array('container', 'buttons', 'normal_btn', 'active_btn', 'next_icon', 'prev_icon') as $option) {
        if (isset($query["pagination_{$option}"]) && is_string($query["pagination_{$option}"]) && trim($query["pagination_{$option}"]) !== '') {
            $pagination_options[$option] = sanitize_text_field($query["pagination_{$option}"]);
        }
        unset($query["pagination_{$option}"]);
    }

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
            $query['s'] = sanitize_text_field($_GET["s"] ?? '');

            //===> Get the Post Type <===//
            if (isset($_GET["post_type"])) {
                $query['post_type'] = sanitize_text_field($_GET["post_type"]);
            }

            //===> Set Default Type <===//
            else if (!isset($query['post_type']) || empty($query['post_type'])) {
                $query['post_type'] = "post";
            };

            //===> Generate Taxonomies from the URL <===//
            if (!isset($query['tax_query'])) {
                $query['tax_query'] = array('relation' => 'AND');
            }

            //===> for Each Taxonomy of the Post Type <===//
            foreach (get_object_taxonomies($query['post_type']) as $taxonomy) {
                //===> Skip Taxonomies Not Present in the URL <===//
                if (!isset($_GET[$taxonomy]) || $_GET[$taxonomy] === '') continue;

                //===> Support Comma Separated & Array Params <===//
                $url_terms = is_array($_GET[$taxonomy]) ? $_GET[$taxonomy] : array_map('trim', explode(',', $_GET[$taxonomy]));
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
        query_posts($current_query);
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

    $markup = '';
    while ($the_query->have_posts()) {
        $the_query->the_post();
        if ($template_part !== '') {
            ob_start();
            get_template_part('template-parts/' . $template_part);
            $markup .= ob_get_clean();
            continue;
        }
        $block_instance = $block->parsed_block;
        $block_instance['blockName'] = 'core/null';
        $markup .= (new WP_Block($block_instance, array('postId' => get_the_ID(), 'postType' => get_post_type())))->render(array('dynamic' => false));
    }
    $the_query->rewind_posts();
    wp_reset_postdata();
    return $markup;
}

//==== Posts Query Saved Before PB-504 ====//
/**
 * Posts Query saved before PB-504 (no inner blocks): posts of a custom or the main query, each rendered with a theme
 * template part, inside the grid or slider wrapper of the PHP options renderer. Kept as it was until no such block is left.
 * @since Phenix Blocks 1.0
 * @return string
*/
function px_query_render_legacy($block_attributes) {
    //===> Start Collecting Data <===//
    $markup = '';ob_start();

    //===> Define Attributes <===//
    $slider_attrs = ""; 
    $grid_classes = "";
    $query = $block_attributes['query'];

    //===> Pagination Options (PB-193): the pagination() parameters, kept out of the WP_Query arguments <===//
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
            $query['s'] = sanitize_text_field($_GET["s"] ?? '');

            //===> Get the Post Type <===//
            if (isset($_GET["post_type"])) {
                $query['post_type'] = sanitize_text_field($_GET["post_type"]);
            }

            //===> Set Default Type <===//
            else if (!isset($query['post_type']) || empty($query['post_type'])) {
                $query['post_type'] = "post";
            };

            //===> Generate Taxonomies from the URL <===//
            if (!isset($query['tax_query'])) {
                $query['tax_query'] = array('relation' => 'AND');
            }

            //===> for Each Taxonomy of the Post Type <===//
            foreach (get_object_taxonomies($query['post_type']) as $taxonomy) {
                //===> Skip Taxonomies Not Present in the URL <===//
                if (!isset($_GET[$taxonomy]) || $_GET[$taxonomy] === '') continue;

                //===> Support Comma Separated & Array Params <===//
                $url_terms = is_array($_GET[$taxonomy]) ? $_GET[$taxonomy] : array_map('trim', explode(',', $_GET[$taxonomy]));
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
        query_posts($current_query);
    }

    //==== Start Query =====//
    if (isset($the_query) && $the_query->have_posts() || have_posts()) {
        //===> Grid Wrapper <===//
        if (!empty($block_attributes['isFlexbox']) || isset($block_attributes['flexbox']['slider']) && $block_attributes['flexbox']['slider']) {
            echo '<div class="'.esc_attr($grid_classes).'" '.$slider_attrs. '>';
        }

        //===> Custom Loop <===//
        if (isset($query['post_type']) && !empty($query['post_type']) && $the_query->have_posts()) {
            while ($the_query->have_posts()):
                //=== Template Part ===//
                get_template_part("template-parts/".$template_part, null, $the_query->the_post());
            endwhile;
        } 
        //===> Native Loop <===//
        else {
            //===> Start Loop <===//
            while (have_posts()):
                //=== Template Part ===//
                get_template_part("template-parts/".$template_part, null, the_post());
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
                pagination($the_query, $pagination_options);
            } 
            //===> Native Query <===//
            else {
                pagination($wp_query, $pagination_options);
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
