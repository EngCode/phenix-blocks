<?php
/**
 * Phenix Blocks Admin Controls
 * @since Phenix WP 1.0
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//====> Singular Label of a Data Manager Item <====//
if (!function_exists('pds_data_label_singular')) :
    /**
     * Singular label of a Data Manager post type or taxonomy: the form saves label-singular, older and bundled items use label_singular
     * @since Phenix Blocks 2.0.0
     * @return string
    */
    function pds_data_label_singular($item) {
        $item = (array) $item;
        foreach (array('label-singular', 'label_singular') as $key) {
            if (!empty($item[$key]) && is_string($item[$key])) return $item[$key];
        }
        return '';
    }
endif;

//====> Data Manager Option Values <====//
if (!function_exists('pds_data_flag')) :
    /**
     * A Data Manager on/off option: the saved value as a boolean, or the default when the item has none (items saved before PB-543)
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return bool
    */
    function pds_data_flag($options, $key, $default) {
        $options = (array) $options;
        if (!isset($options[$key]) || $options[$key] === '') return $default;
        return filter_var($options[$key], FILTER_VALIDATE_BOOLEAN);
    }
endif;

if (!function_exists('pds_data_text')) :
    /**
     * A Data Manager text option, sanitised, or the default when it is empty
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_data_text($options, $key, $default = '') {
        $options = (array) $options;
        $value   = isset($options[$key]) && is_scalar($options[$key]) ? trim((string) $options[$key]) : '';
        return $value === '' ? $default : sanitize_text_field($value);
    }
endif;

//====> Generated Labels <====//
if (!function_exists('pds_data_labels')) :
    /**
     * The labels of a Data Manager post type or taxonomy, built from its plural and singular labels
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return array
    */
    function pds_data_labels($plural, $singular, $is_taxonomy = false) {
        //===> Shared Labels <===//
        $labels = array(
            'name'          => $plural,
            'menu_name'     => $plural,
            'singular_name' => $singular,
            /* translators: %s: singular name */
            'add_new_item'  => sprintf(__('Add New %s', 'pds-blocks'), $singular),
            /* translators: %s: singular name */
            'edit_item'     => sprintf(__('Edit %s', 'pds-blocks'), $singular),
            /* translators: %s: singular name */
            'view_item'     => sprintf(__('View %s', 'pds-blocks'), $singular),
            /* translators: %s: plural name */
            'all_items'     => sprintf(__('All %s', 'pds-blocks'), $plural),
            /* translators: %s: plural name */
            'search_items'  => sprintf(__('Search %s', 'pds-blocks'), $plural),
            /* translators: %s: plural name */
            'not_found'     => sprintf(__('No %s found.', 'pds-blocks'), $plural),
        );

        //===> Post Type Labels <===//
        if (!$is_taxonomy) return $labels + array(
            'add_new'            => __('Add New', 'pds-blocks'),
            /* translators: %s: singular name */
            'new_item'           => sprintf(__('New %s', 'pds-blocks'), $singular),
            /* translators: %s: plural name */
            'view_items'         => sprintf(__('View %s', 'pds-blocks'), $plural),
            /* translators: %s: plural name */
            'not_found_in_trash' => sprintf(__('No %s found in Trash.', 'pds-blocks'), $plural),
            /* translators: %s: singular name */
            'parent_item_colon'  => sprintf(__('Parent %s:', 'pds-blocks'), $singular),
            //===> Archive links and titles (menus, the Query and archive titles) use the plain plural name, as before PB-543 <===//
            'archives'           => $plural,
            /* translators: %s: singular name */
            'item_published'     => sprintf(__('%s published.', 'pds-blocks'), $singular),
            /* translators: %s: singular name */
            'item_updated'       => sprintf(__('%s updated.', 'pds-blocks'), $singular),
        );

        //===> Taxonomy Labels <===//
        return $labels + array(
            /* translators: %s: singular name */
            'update_item'                => sprintf(__('Update %s', 'pds-blocks'), $singular),
            /* translators: %s: singular name */
            'new_item_name'              => sprintf(__('New %s Name', 'pds-blocks'), $singular),
            /* translators: %s: singular name */
            'parent_item'                => sprintf(__('Parent %s', 'pds-blocks'), $singular),
            /* translators: %s: singular name */
            'parent_item_colon'          => sprintf(__('Parent %s:', 'pds-blocks'), $singular),
            /* translators: %s: plural name */
            'popular_items'              => sprintf(__('Popular %s', 'pds-blocks'), $plural),
            /* translators: %s: plural name */
            'separate_items_with_commas' => sprintf(__('Separate %s with commas', 'pds-blocks'), $plural),
            /* translators: %s: plural name */
            'add_or_remove_items'        => sprintf(__('Add or remove %s', 'pds-blocks'), $plural),
            /* translators: %s: plural name */
            'choose_from_most_used'      => sprintf(__('Choose from the most used %s', 'pds-blocks'), $plural),
            /* translators: %s: plural name */
            'back_to_items'              => sprintf(__('&larr; Back to %s', 'pds-blocks'), $plural),
        );
    }
endif;

//====> Posts Type [Creation] <====//
if (!function_exists('pds_cpt_create')) :
    /**
     * Register a post type on init from a Data Manager entry. Options it doesn't have keep the values used before PB-543.
     * @since Phenix Blocks 1.0
     * @return void
    */

    function pds_cpt_create ($options) {
        add_action('init', function () use ($options) {
            //==== Names ====//
            $options        = (array) $options;
            $name           = $options["name"];
            $label          = $options["label"];
            $singular       = pds_data_text($options, 'singular', $name);
            $label_singular = pds_data_label_singular($options);

            //==== Labels: generated from the singular label (the plural one when it is empty); singular_name keeps the singular key as before ====//
            $labels = pds_data_labels($label, $label_singular ?: $label);
            $labels['singular_name'] = $label_singular ?: $singular;
            $rewrite        = pds_data_text($options, 'rewrite', $name);
            $archive_slug   = pds_data_text($options, 'archive_slug');
            $template       = isset($options['template']) && !empty($options['template']) ? $options["template"] : "";
            $menu_icon      = pds_data_text($options, 'menu_icon', 'category');
            $menu_position  = isset($options['menu_position']) && is_numeric($options['menu_position']) && $options['menu_position'] !== '' ? (int) $options['menu_position'] : 17;
            $taxonomies     = isset($options['taxonomies']) && !empty($options['taxonomies']) ? (array) $options["taxonomies"] : array("post_tag");
            $supports       = isset($options['supports']) && is_array($options['supports']) && $options['supports'] ? array_map('sanitize_key', $options['supports']) : array('title', 'editor', 'thumbnail', 'excerpt', 'revisions', 'comments', 'page-attributes');
            $is_public      = pds_data_flag($options, 'public', true);
            $has_archive    = pds_data_flag($options, 'has_archive', true);

            //==== Template Correct ====//
            if($template && getType($template) !== 'array') {
                //===> An Editor Pattern (wp_block:<id>) Is Registered as pds-template/<id> (patterns-migration.php) <===//
                if (str_starts_with($template, 'wp_block:')) $template = 'pds-template/' . intval(substr($template, 9));
                $template = array(array('core/pattern', array('slug' => $template)));
            }

            //==== Template Lock: all, insert or contentOnly ====//
            $template_lock = pds_data_text($options, 'template_lock');
            $template_lock = in_array($template_lock, array('all', 'insert', 'contentOnly'), true) ? $template_lock : false;

            //==== Capability Type: post or page ====//
            $capability_type = pds_data_text($options, 'capability_type', 'post') === 'page' ? 'page' : 'post';

            //==== CPT Options ====//
            $args = array(
                'labels'              => $labels,
                'description'         => pds_data_text($options, 'description'),
                'public'              => $is_public,
                'publicly_queryable'  => pds_data_flag($options, 'publicly_queryable', $is_public),
                'exclude_from_search' => pds_data_flag($options, 'exclude_from_search', !$is_public),
                'show_ui'             => pds_data_flag($options, 'show_ui', true),
                'show_in_menu'        => pds_data_flag($options, 'show_in_menu', true),
                'show_in_nav_menus'   => pds_data_flag($options, 'show_in_nav_menus', $is_public),
                'show_in_admin_bar'   => pds_data_flag($options, 'show_in_admin_bar', true),
                'show_in_rest'        => pds_data_flag($options, 'show_in_rest', true),
                //===> Core types keep their REST routes (/wp/v2/posts, /wp/v2/pages) when the Data Manager replaces them <===//
                'rest_base'           => pds_data_text($options, 'rest_base', array('post' => 'posts', 'page' => 'pages')[$name] ?? $name),
                'menu_position'       => $menu_position,
                'menu_icon'           => 'dashicons-'.$menu_icon,
                'capability_type'     => $capability_type,
                'map_meta_cap'        => true,
                'hierarchical'        => pds_data_flag($options, 'hierarchical', false),
                'has_archive'         => $has_archive && $archive_slug !== '' ? $archive_slug : $has_archive,
                'can_export'          => pds_data_flag($options, 'can_export', true),
                'delete_with_user'    => pds_data_flag($options, 'delete_with_user', false),
                'taxonomies'          => $taxonomies,
                'template'            => $template,
                'template_lock'       => $template_lock,
                'supports'            => $supports,
                'rewrite'             => array(
                    'slug'       => $rewrite,
                    'with_front' => pds_data_flag($options, 'with_front', true),
                    'feeds'      => pds_data_flag($options, 'feeds', $has_archive),
                    'pages'      => pds_data_flag($options, 'pages', true),
                ),
            );

            register_post_type($name, $args);
        });
    }
endif;