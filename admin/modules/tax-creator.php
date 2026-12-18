<?php
/**
 * Phenix Blocks Admin Controls
 * @since Phenix WP 1.0
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//====> Posts Type [Creation] <====//
if (!function_exists('pds_tax_create')) :
    /**
     * Register a taxonomy on init from a Data Manager entry (name, label, post_types, hierarchical …)
     * @since Phenix Blocks 1.0
     * @return void
    */

    function pds_tax_create ($options) {
        add_action('init', function () use ($options) {
            //==== Names ====//
            $options        = (array) $options;
            $name           = $options["name"];
            $label          = $options["label"];
            $singular       = pds_data_text($options, 'singular', $name);
            $label_singular = pds_data_label_singular($options);

            //==== Labels: generated from the singular label (the plural one when it is empty); singular_name keeps the singular key as before ====//
            $labels = pds_data_labels($label, $label_singular ?: $label, true);
            $labels['singular_name'] = $label_singular ?: $singular;
            $post_types     = isset($options['post_types']) ? (array) $options["post_types"] : array();
            $is_public      = pds_data_flag($options, 'public', true);
            $hierarchical   = pds_data_flag($options, 'hierarchical', true);

            //==== Default Term: a name, or none ====//
            $default_term = pds_data_text($options, 'default_term');

            //==== Taxonomy Options ====//
            $args = array(
                'labels'             => $labels,
                'description'        => pds_data_text($options, 'description'),
                'public'             => $is_public,
                'publicly_queryable' => pds_data_flag($options, 'publicly_queryable', $is_public),
                'hierarchical'       => $hierarchical,
                'show_ui'            => pds_data_flag($options, 'show_ui', true),
                'show_in_menu'       => pds_data_flag($options, 'show_in_menu', true),
                'show_in_nav_menus'  => pds_data_flag($options, 'show_in_nav_menus', $is_public),
                'show_tagcloud'      => pds_data_flag($options, 'show_tagcloud', true),
                'show_in_quick_edit' => pds_data_flag($options, 'show_in_quick_edit', true),
                'show_admin_column'  => pds_data_flag($options, 'show_admin_column', true),
                'show_in_rest'       => pds_data_flag($options, 'show_in_rest', true),
                //===> Core taxonomies keep their REST routes (/wp/v2/categories, /wp/v2/tags) when the Data Manager replaces them <===//
                'rest_base'          => pds_data_text($options, 'rest_base', array('category' => 'categories', 'post_tag' => 'tags')[$name] ?? $name),
                'query_var'          => true,
                'sort'               => pds_data_flag($options, 'sort', false),
                'default_term'       => $default_term !== '' ? array('name' => $default_term) : null,
                'rewrite'            => array(
                    'slug'         => pds_data_text($options, 'rewrite', $name),
                    'with_front'   => pds_data_flag($options, 'with_front', true),
                    'hierarchical' => pds_data_flag($options, 'rewrite_hierarchical', false),
                ),
            );

            register_taxonomy($name, $post_types, $args);
        });
    }
endif;