<?php
/**
 * Data Manager Block Patterns → editor patterns (PB-315)
 *
 * The Data Manager no longer has a Block Patterns screen: patterns are made in the editor (Patterns, the wp_block
 * post type). Each pattern stored in the old `pds_block_patterns` option is copied once into a not-synced editor pattern,
 * and the old names keep working:
 *   - `phenix/<name>` stays registered (hidden from the inserter) with the editor pattern's content, so pages and
 *     templates with <!-- wp:pattern {"slug":"phenix/<name>"} /--> render the same, and later edits apply to them;
 *   - a post type whose starting template was `phenix/<name>` now points at the editor pattern (`wp_block:<id>`).
 * The `pds_block_patterns` option is kept, unchanged, until the migration is confirmed; then it can be deleted.
 * @since Phenix Blocks 2.0.0
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//===> Copied Patterns: name => wp_block ID (small, autoloaded) <===//
if (!function_exists('pds_patterns_map')) :
    /**
     * The editor pattern each old Data Manager pattern was copied to, as name => wp_block post ID
     * @since Phenix Blocks 2.0.0
     * @return array
    */
    function pds_patterns_map() {
        $map = get_option('pds_patterns_map', array());
        return is_array($map) ? $map : array();
    }
endif;

//===> Copy the Stored Patterns into Editor Patterns <===//
if (!function_exists('pds_migrate_patterns')) :
    /**
     * Copy each pds_block_patterns entry not copied yet into a not-synced editor pattern (wp_block), keep a name => ID map,
     * and point post types whose starting template was phenix/<name> at the copy. Safe to run again.
     * @since Phenix Blocks 2.0.0
     * @return array The map, name => wp_block ID
    */
    function pds_migrate_patterns() {
        $map = pds_patterns_map();
        $patterns = get_option('pds_block_patterns');
        $changed = false;

        if (is_array($patterns) && post_type_exists('wp_block')) {
            //===> wp_insert_post() filters the markup of users without unfiltered_html, as when they save a post <===//
            foreach ($patterns as $pattern) {
                $pattern = (array) $pattern;
                $name = isset($pattern['name']) ? sanitize_title($pattern['name']) : '';
                if ($name === '' || (isset($map[$name]) && get_post($map[$name]))) continue;

                $post_id = wp_insert_post(wp_slash(array(
                    'post_type'    => 'wp_block',
                    'post_status'  => 'publish',
                    'post_title'   => isset($pattern['title']) && $pattern['title'] !== '' ? $pattern['title'] : $name,
                    'post_name'    => $name,
                    'post_content' => isset($pattern['content']) ? (string) $pattern['content'] : '',
                    'meta_input'   => array('wp_pattern_sync_status' => 'unsynced'),
                )), true);
                if (is_wp_error($post_id) || !$post_id) continue;

                //===> Categories: the Same Slugs, as Pattern Categories <===//
                if (taxonomy_exists('wp_pattern_category') && !empty($pattern['category'])) {
                    wp_set_object_terms($post_id, array_map('sanitize_title', (array) $pattern['category']), 'wp_pattern_category');
                }

                $map[$name] = (int) $post_id;
                $changed = true;
            }
        }

        //===> Post Types: a phenix/<name> Starting Template Becomes the Copy <===//
        $types = get_option('pds_types');
        if (is_array($types) && $map) {
            $types_changed = false;
            foreach ($types as $index => $type) {
                $type = (array) $type;
                $template = isset($type['template']) ? (string) $type['template'] : '';
                $name = str_starts_with($template, 'phenix/') ? substr($template, 7) : '';
                if ($name !== '' && isset($map[$name])) {
                    $type['template'] = 'wp_block:' . $map[$name];
                    $types[$index] = $type;
                    $types_changed = true;
                }
            }
            if ($types_changed) update_option('pds_types', $types);
        }

        if ($changed || get_option('pds_patterns_map', null) === null) update_option('pds_patterns_map', $map, true);
        update_option('pds_patterns_pending', '', true);
        return $map;
    }

    //===> Run Once, then Again Only When pds_block_patterns Changes (an Import of Older Data) <===//
    add_action('admin_init', function () {
        if (!current_user_can('manage_options')) return;
        //===> The First Copy Waits for an Admin Who May Save Any HTML, so No Stored Markup Is Lost (multisite: a super admin); the stored patterns work until then <===//
        $first = get_option('pds_patterns_map', null) === null && current_user_can('unfiltered_html');
        if ($first || get_option('pds_patterns_pending')) pds_migrate_patterns();
    });
    add_action('update_option_pds_block_patterns', function () { update_option('pds_patterns_pending', '1', true); });
    add_action('add_option_pds_block_patterns', function () { update_option('pds_patterns_pending', '1', true); });
endif;

//===> Register an Editor Pattern under a Slug, Hidden from the Inserter (it Already Lists the Editor Pattern) <===//
if (!function_exists('pds_register_wp_block_pattern')) :
    /**
     * Register the content of a wp_block post as a block pattern under $slug, hidden from the inserter
     * @since Phenix Blocks 2.0.0
     * @return bool
    */
    function pds_register_wp_block_pattern($slug, $post_id) {
        if (!class_exists('WP_Block_Patterns_Registry') || WP_Block_Patterns_Registry::get_instance()->is_registered($slug)) return false;
        $post = get_post($post_id);
        if (!$post || $post->post_type !== 'wp_block' || $post->post_status === 'trash') return false;
        return register_block_pattern($slug, array(
            'title'    => $post->post_title,
            'content'  => $post->post_content,
            'inserter' => false,
        ));
    }
endif;

//===> Old phenix/<name> Slugs and Post Type Templates <===//
if (!function_exists('pds_register_patterns')) :
    /**
     * Register the old phenix/<name> slugs from their editor patterns, and pds-template/<id> for post types whose starting
     * template is an editor pattern. Sites not migrated yet still register the stored patterns directly. Once per request.
     * @since Phenix Blocks 2.0.0
     * @return void
    */
    function pds_register_patterns() {
        static $done = false;
        if ($done || !class_exists('WP_Block_Patterns_Registry')) return;
        $done = true;

        //===> Old Slugs <===//
        $map = get_option('pds_patterns_map', null);
        if (is_array($map)) {
            foreach ($map as $name => $post_id) pds_register_wp_block_pattern('phenix/' . $name, $post_id);
        } elseif (is_array($patterns = get_option('pds_block_patterns'))) {
            //===> Not Migrated Yet (no admin has opened the dashboard since the update) <===//
            foreach ($patterns as $pattern) {
                $pattern = (array) $pattern;
                if (empty($pattern['name']) || WP_Block_Patterns_Registry::get_instance()->is_registered('phenix/' . $pattern['name'])) continue;
                register_block_pattern('phenix/' . $pattern['name'], array(
                    'title'         => isset($pattern['title']) ? $pattern['title'] : $pattern['name'],
                    'categories'    => isset($pattern['category']) ? (array) $pattern['category'] : array('phenix'),
                    'content'       => isset($pattern['content']) ? $pattern['content'] : '',
                    'viewportWidth' => isset($pattern['width']) ? intval($pattern['width']) : 320,
                ));
            }
        }

        //===> Post Type Starting Templates from Editor Patterns <===//
        $types = get_option('pds_types');
        if (is_array($types)) {
            foreach ($types as $type) {
                $template = isset(((array) $type)['template']) ? (string) ((array) $type)['template'] : '';
                if (str_starts_with($template, 'wp_block:')) pds_register_wp_block_pattern('pds-template/' . intval(substr($template, 9)), intval(substr($template, 9)));
            }
        }
    }

    //===> Where Patterns Are Used: Admin Screens, REST (the Editor and Site Editor) <===//
    if (is_admin()) add_action('init', 'pds_register_patterns', 20);
    add_action('rest_api_init', 'pds_register_patterns');

    //===> Front End: Only the One a Pattern Block Asks For <===//
    add_filter('pre_render_block', function ($pre_render, $block) {
        if (isset($block['blockName'], $block['attrs']['slug']) && $block['blockName'] === 'core/pattern' && str_starts_with((string) $block['attrs']['slug'], 'phenix/')) {
            $map = get_option('pds_patterns_map', null);
            $name = substr((string) $block['attrs']['slug'], 7);
            if (is_array($map)) { if (isset($map[$name])) pds_register_wp_block_pattern('phenix/' . $name, $map[$name]); }
            else pds_register_patterns();
        }
        return $pre_render;
    }, 10, 2);
endif;

//===> Choices for a Post Type's Starting Template <===//
if (!function_exists('pds_get_template_choices')) :
    /**
     * The patterns a post type can start with: editor patterns (wp_block:<id>) and the inserter's registered patterns
     * (theme and plugin patterns, by name), as value => title
     * @since Phenix Blocks 2.0.0
     * @return array
    */
    function pds_get_template_choices() {
        $choices = array();
        foreach (get_posts(array('post_type' => 'wp_block', 'post_status' => 'publish', 'numberposts' => -1, 'orderby' => 'title', 'order' => 'ASC')) as $post) {
            $choices['wp_block:' . $post->ID] = $post->post_title;
        }
        if (class_exists('WP_Block_Patterns_Registry')) {
            foreach (WP_Block_Patterns_Registry::get_instance()->get_all_registered() as $pattern) {
                if (isset($pattern['inserter']) && $pattern['inserter'] === false) continue;
                $choices[$pattern['name']] = $pattern['title'];
            }
        }
        return $choices;
    }
endif;
