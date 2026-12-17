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

//====> Posts Type [Creation] <====//
if (!function_exists('pds_cpt_create')) :
    /**
     * Register a post type on init from a Data Manager entry (name, label, rewrite, template, taxonomies …)
     * @since Phenix Blocks 1.0
     * @return void
    */

    function pds_cpt_create ($options) {
        add_action('init', function () use ($options) {
            //==== Get Options ====//
            $name = $options["name"];
            $label = $options["label"];
            $rewrite = isset($options['rewrite']) && !empty($options['rewrite']) ? $options["rewrite"] : $name;
            $singular = isset($options['singular']) && !empty($options['singular']) ? $options["singular"] : $options["name"];
            $label_singular = pds_data_label_singular($options);
            $template = isset($options['template']) && !empty($options['template']) ? $options["template"] : "";
            $menu_icon = isset($options['menu_icon']) && !empty($options['menu_icon']) ? $options["menu_icon"] : "category";
            $menu_position = isset($options['menu_position']) && !empty($options['menu_position']) ? $options["menu_position"] : 17;
            $taxonomies = isset($options['taxonomies']) && !empty($options['taxonomies']) ? $options["taxonomies"] : array("post_tag");
            $hierarchical = isset($options['hierarchical']) && !empty($options['hierarchical']) ? $options["hierarchical"] : false;

            //==== Template Correct ====//
            if($template && getType($template) !== 'array') {
                if ($template == "") {
                    $template = array();
                } else {
                    //===> An Editor Pattern (wp_block:<id>) Is Registered as pds-template/<id> (patterns-migration.php) <===//
                    if (str_starts_with($template, 'wp_block:')) $template = 'pds-template/' . intval(substr($template, 9));
                    $template = array (
                        array('core/pattern',
                            array ('slug' => $template),
                        ),
                    );
                }
            }

            //==== CPT Labels ====//
            $labels = array(
                'name'          => $label,
                'menu_name'     => $label,
                'singular_name' => $label_singular ? $label_singular : $singular,
            );

            //==== CPT Options ====//
            $args = array(
                'labels'        => $labels,
                'name'          => $name,
                'singular_name' => $singular,
                'menu_position' => $menu_position,
                'menu_icon'     => 'dashicons-'.$menu_icon,
                'public'        => true,
                'has_archive'   => true,
                'show_in_rest'  => true,
                'hierarchical'  => $hierarchical,
                'taxonomies'    => $taxonomies,
                'template'      => $template,
                'rewrite'       => array('slug' => $rewrite),
                'supports'      => array('title', 'editor', 'thumbnail', 'excerpt', 'revisions', 'comments', 'page-attributes'),
            );

            register_post_type($name, $args);
        });
    }
endif;