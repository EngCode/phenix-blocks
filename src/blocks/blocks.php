<?php
/**
 * Setting Gutenberg for Phenix Blocks
 * @since Phenix WP 1.0
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//====> Create Phenix Section <====//
add_filter( 'block_categories_all', function($categories, $post) {
    // Add a custom section (category) for your blocks
    $custom_category = array(
        'slug'  => 'phenix-blocks',        // Unique slug for the category
        'title' => __('Phenix Blocks', 'pds-blocks'), // Display name for the category
        'icon'  => 'screenoptions', // Optional: icon for the category in the list
    );

    // Add custom category to the beginning of the categories array
    array_unshift( $categories, $custom_category );

    return $categories;
}, 10, 2);

//====> Helper Functions [Check for Objects] <====//
if (!function_exists("pds_px_to_rem")) :
    /**
     * Pixels to rem (16px base)
     * @since Phenix Blocks 1.0
     * @return string
    */
    function pds_px_to_rem($size, $base = 16) {
        return ((int) $size / $base) . "rem";
    }
endif;

//====> Helper Functions [Check for Objects] <====//
if (!function_exists("pds_is_object_val")) :
    /**
     * True for objects and non-empty arrays (attribute groups)
     * @since Phenix Blocks 1.0
     * @return bool
    */
    function pds_is_object_val($option_value) {
        return is_object($option_value) || is_array($option_value) && count($option_value) > 0;
    }
endif;

//====> Helper Functions [Check for Boolean] <====//
if (!function_exists("pds_is_boolean_val")) :
    /**
     * True for booleans
     * @since Phenix Blocks 1.0
     * @return bool
    */
    function pds_is_boolean_val($option_value) {
        return is_bool($option_value);
    }
endif;

//====> Helper Functions [Check for Strings] <====//
if (!function_exists("pds_is_normal_value")) :
    /**
     * True for strings and numbers
     * @since Phenix Blocks 1.0
     * @return bool
    */
    function pds_is_normal_value($option_value) {
        return is_string($option_value) || is_numeric($option_value);
    }
endif;

//====> Helper Functions [Columns Renderer] <====//
if (!function_exists("pds_cols_render")) :
    /**
     * Column size suffix: -auto for 0, nothing for 13, -N otherwise
     * @since Phenix Blocks 1.0
     * @return string
    */
    function pds_cols_render($size) {
        if (intval($size) === 0) {
            return "-auto";
        } elseif (intval($size) === 13) {
            return "";
        } else {
            return "-" . $size;
        }
    }
endif;

//====> Helper Functions [Template Part Slug] <====//
if (!function_exists('pds_blocks_template_slug')) :
    /**
     * Template part path from a block attribute: letters, numbers, "-", "_" and "/" only, so it can't leave template-parts/
     * @since Phenix Blocks 2.0.0
     * @return string
    */
    function pds_blocks_template_slug($slug) {
        return trim(preg_replace('#/+#', '/', preg_replace('#[^A-Za-z0-9_/-]#', '', (string) $slug)), '/');
    }
endif;

//====> Helper Functions [HTML Attribute Name] <====//
if (!function_exists('pds_blocks_attr_name')) :
    /**
     * Attribute name from a block option key (letters, numbers, "-" and "_")
     * @since Phenix Blocks 2.0.0
     * @return string
    */
    function pds_blocks_attr_name($name) {
        return preg_replace('/[^A-Za-z0-9_-]/', '', (string) $name);
    }
endif;

//====> Helper Functions [Block Options Renderer] <====//
if (!function_exists("pds_blocks_options_render")) :
    /**
     * Block attributes to classes and data attributes for dynamic blocks; both returned values are escaped.
     * Deprecated (PB-111): blocks save their classes in the editor now (JS OptionsRenderer). It stays only as the fallback for
     * Posts Query, Taxonomies and Breadcrumb blocks saved before that, and is removed in 2.0.0; Tools → Phenix Migration converts them.
     * $internal: true for those fallbacks (no deprecation notice).
     * @since Phenix Blocks 1.0
     * @deprecated 2.0.0-alpha.2 Save the classes with window.PhenixBlocks.OptionsRenderer in the block's save().
     * @return array
    */
    function pds_blocks_options_render($block_attributes, $slider_attrs, $grid_classes, $internal = false) {
        if (!$internal) _deprecated_function(__FUNCTION__, '2.0.0-alpha.2', 'window.PhenixBlocks.OptionsRenderer');

        //===> PHP 8.2 Fixes <===//
        $block_attributes = (array) $block_attributes;

        //===> Grid Layout Mode <===//
        if (isset($block_attributes['className'])) {
            $grid_classes .= $block_attributes['className'].' ';
        }

        //===> Dynamic Data Setter <===//
        foreach ($block_attributes as $option_name => $option_value) {
            //===> Exclude Options <===//
            $excluded = ["id", "preview", "query", "template_part"];
            if ($option_name === "id" && is_scalar($option_value) && $option_value !== '') { $slider_attrs .= ' id="'.esc_attr($option_value).'"'; }
            if (in_array($option_name, $excluded) || !isset($block_attributes[$option_name])) { continue; }

            //===> if its a Normal Values that should be string <===//
            elseif (pds_is_normal_value($option_value)) {
                //===> Classes Options <===//
                $grid_classes .= ' ' . str_replace(',', ' ', $block_attributes[$option_name]);
            }

            //===> for Boolean Options <===//
            elseif (pds_is_boolean_val($option_value) && $block_attributes[$option_name]) {
                if ($option_name === 'isFlexbox') { $grid_classes .= "row "; }
            }

            //===> if its object[group] Option like [style, typography, slider...] <===//
            elseif (pds_is_object_val($option_value)) {
                //===> loop on the Object Options <===//
                foreach ($option_value as $sub_option => $sub_value) {
                    //===> Check if the attribute is Set <===//
                    if (!isset($block_attributes[$option_name][$sub_option])) { continue; }

                    //===> Add Slider Name <===//
                    if (isset($block_attributes['flexbox']['slider']) && $block_attributes['flexbox']['slider'] === true) {
                        $grid_classes .= " px-slider ";
                    }

                    //===> Checker for Slider Mode <===//
                    if ($option_name === 'slider') {
                        //===> if not-related option return void <===//
                        if (in_array($sub_option, ["align", "nowrap", "masonry"])) { continue; }
                        //===> add data attributes <===//
                        if (strpos($sub_option, "[object") === false && $sub_value !== "" && is_scalar($sub_value)) {
                            $slider_attrs .= ' data-'.pds_blocks_attr_name($sub_option).'="'.esc_attr($sub_value).'"';
                        }
                    }

                    //===> Flexbox Options <===//
                    elseif ($option_name === "flexbox" && strpos($sub_option, "cols") !== false) {
                        //===> Slider Mode <===//
                        if (isset($block_attributes['flexbox']['slider']) && $block_attributes['flexbox']['slider'] === true) {
                            $dataAttr = 'data-' . ($sub_option === "cols" ? "items" : str_replace('cols-', '', $sub_option));
                            $slider_attrs .= ' '.pds_blocks_attr_name($dataAttr).'="'.esc_attr($sub_value).'"';
                            //===> if is Slider and is Fade or one Slide per view disable flexbox <===//
                            if (isset($block_attributes['slider']['type']) && $block_attributes['slider']['type'] === 'fade') {
                                $grid_classes = str_replace('row', '', $grid_classes);
                            }
                        } else {
                            //===> add Classes <===//
                            $grid_classes .= ' ' . str_replace('cols', 'row-cols', $sub_option) . pds_cols_render($sub_value);
                        }
                    }

                    //===> Other Options <===//
                    elseif ($option_name === "flexbox" || $option_name === "style" || $option_name === "typography") {
                        //===> Postion Absolute Sticky <===//
                        if ($sub_option === "position" && $sub_value === "sticky-absolute") {$block_attributes["data-sticky"] = $sub_value;} 
                        //===> Animated Elements <===//
                        elseif ($sub_option === "animate-elements") {$grid_classes .= ' ' . $sub_value;}
                        //===> Padding Values <===//
                        elseif (strpos($sub_option, 'pdt') !== false || strpos($sub_option, 'pds') !== false || strpos($sub_option, 'pde') !== false || strpos($sub_option, 'pdb') !== false) {$grid_classes .= " $sub_option-$sub_value";}
                        //===> Margin Values <===//
                        elseif (strpos($sub_option, 'mt') !== false || strpos($sub_option, 'ms') !== false || strpos($sub_option, 'me') !== false || strpos($sub_option, 'mb') !== false) {$grid_classes .= " $sub_option-$sub_value";}
                        //===> Positions Values <===//
                        elseif (strpos($sub_option, 'pos-') !== false) {$grid_classes .= " $sub_option-$sub_value";}
                        //===> Layout Gap <===//
                        elseif ((strpos($sub_option, 'gpx') !== false || strpos($sub_option, 'gpy') !== false) && $sub_option !== "gpy-fix") {$grid_classes .= " $sub_option-$sub_value";}
                        //===> Other Values <===//
                        elseif (!pds_is_boolean_val($sub_value)) {
                            $grid_classes .= " " . str_replace(',', ' ', $sub_value) . " ";
                        }
                    };
                }
            };
        }

        //===> Return Rendered Values (attributes escaped here; grid_classes is ready for class="") <===//
        return array("slider_attrs"=>$slider_attrs, "grid_classes"=>esc_attr(trim(preg_replace('/\s+/', ' ', $grid_classes))));
    }
endif;

//====> Blocks List [folder => render callback] <====//
if (!function_exists('pds_blocks_list')) :
    /**
     * Every block folder and its render callback (null for static blocks)
     * @since Phenix Blocks 1.0
     * @return array
    */
    function pds_blocks_list() {
        return array(
            'container'      => null,
            'group'          => null,
            'logo'           => null,
            'navigation'     => 'pds_navigation_render',
            'menu-item'      => null,
            'grid-row'       => null,
            'grid-column'    => null,
            'page-head'      => 'pds_page_head_render',
            'breadcrumb'     => 'pds_breadcrumb_render',
            'query'          => 'pds_query_render',
            'taxonomies'     => 'pds_taxonomies_render',
            'theme-part'     => 'pds_theme_part_render',
            'popup'          => null,
            'button'         => null,
            'text-list-item' => null,
            'text'           => null,
            'media-element'  => null,
            'icon-element'   => null,
            'custom-code'    => 'pds_custom_code_render',
            'logical-block'  => 'pds_logical_block_render',
            'users-query'    => 'pds_users_query_render',
            'user-template'  => 'pds_user_template_render',
            'card'           => 'pds_card_render',
            'tabs'           => null,
            'tabs-navigation' => null,
            'tab-button'     => null,
            'tabs-panels'    => null,
            'tab-panel'      => null,
            'accordion'      => null,
            'accordion-item' => null,
            'accordion-trigger' => null,
            'accordion-content' => null,
            'progress'       => null,
            'timer'          => null,
            'timer-unit'     => null,
            'timer-number'   => null,
            'timer-label'    => null,
            'languages'      => 'pds_languages_render',
            'language-button' => 'pds_language_button_render',
            'language-list'  => null,
            'language-link'  => 'pds_language_link_render',
            'map'            => null,
            'map-view'       => null,
            'map-location'   => null,
        );
    }
endif;

//====> Shared Editor Scripts <====//
if (!function_exists('pds_blocks_register_editor_helpers')) :
    /**
     * Register the shared editor scripts pds-helpers.js and pds-data-list.js
     * @since Phenix Blocks 1.0
     * @return void
    */
    function pds_blocks_register_editor_helpers() {
        $version = PDS_BLOCKS_VERSION;
        $helpers_uri = plugin_dir_url(__FILE__);
        $dependencies = array('wp-blocks', 'wp-element', 'wp-editor', 'wp-edit-site', 'wp-plugins', 'wp-hooks', 'wp-compose', 'wp-block-editor', 'wp-components', 'wp-i18n');

        wp_register_script('pds-blocks-logic', $helpers_uri.'pds-helpers.js', $dependencies, $version, true);

        //===> The Options Map the Renderer reads (options-map.json, PB-266) <===//
        $options_map = json_decode((string) file_get_contents(__DIR__ . '/options-map.json'), true);
        if (is_array($options_map)) {
            wp_add_inline_script('pds-blocks-logic', 'window.pdsOptionsMap = ' . wp_json_encode($options_map) . ';', 'before');
        }
        wp_register_script('pds-blocks-data', $helpers_uri.'pds-data-list.js', $dependencies, $version, true);

        //===> Older Renderers for Block Deprecations (PB-269) <===//
        wp_register_script('pds-blocks-legacy', $helpers_uri.'pds-legacy-renderers.js', array('pds-blocks-logic'), $version, true);
    }
endif;

//====> Make a Block Editor Script Load After the Helpers <====//
if (!function_exists('pds_blocks_add_editor_deps')) :
    /**
     * Make a block editor script depend on the shared helper scripts
     * @since Phenix Blocks 1.0
     * @return void
    */
    function pds_blocks_add_editor_deps($block_type) {
        $scripts = wp_scripts();

        foreach ($block_type->editor_script_handles as $handle) {
            if (!isset($scripts->registered[$handle])) { continue; }
            $deps = $scripts->registered[$handle]->deps;
            $scripts->registered[$handle]->deps = array_unique(array_merge($deps, array('pds-blocks-logic', 'pds-blocks-legacy', 'pds-blocks-data')));
        }
    }
endif;

//====> Register Enabled Blocks from the Built block.json <====//
if (!function_exists('pds_blocks_register')) :
    /**
     * Register every block from its built block.json, using the metadata manifest
     * @since Phenix Blocks 1.0
     * @return void
    */
    function pds_blocks_register() {
        $build_path = PDS_BLOCKS_PATH.'assets/js/blocks';
        $manifest = $build_path.'/blocks-manifest.php';

        pds_blocks_register_editor_helpers();

        //===> Read all metadata from one cached file <===//
        if (file_exists($manifest) && function_exists('wp_register_block_metadata_collection')) {
            wp_register_block_metadata_collection($build_path, $manifest);
        }

        //===> Every block is registered; hiding blocks is done in the editor (Preferences → Blocks) <===//
        foreach (pds_blocks_list() as $folder => $render_callback) {
            $args = $render_callback ? array('render_callback' => $render_callback) : array();
            $block_type = register_block_type($build_path.'/'.$folder, $args);

            if ($block_type) { pds_blocks_add_editor_deps($block_type); }
        }
    }

    add_action('init', 'pds_blocks_register');
endif;

//====> Container and Popup Drop alignfull on the Front End <====//
if (!function_exists('pds_blocks_front_alignfull')) :
    /**
     * The Container and Popup blocks use the alignfull class in the editor only (they are full width on their own).
     * On the front end they lose the class on their own wrapper, in every theme, so core layouts never move them sideways;
     * other blocks keep theirs (owner, 2026-12-19). Replaces the front-end script that removed every alignfull class on the page.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_blocks_front_alignfull($block_content, $block) {
        if (!in_array($block['blockName'] ?? '', array('phenix/container', 'phenix/popup'), true) || !str_contains($block_content, 'alignfull')) return $block_content;
        //===> Editor previews (REST) keep the class, as before <===//
        if (is_admin() || (defined('REST_REQUEST') && REST_REQUEST)) return $block_content;

        $tags = new WP_HTML_Tag_Processor($block_content);
        if (!$tags->next_tag()) return $block_content;
        $tags->remove_class('alignfull');
        return $tags->get_updated_html();
    }

    add_filter('render_block', 'pds_blocks_front_alignfull', 10, 2);
endif;

//=====> Enqueue Phenix Blocks Editor Helpers <=====//
if (!function_exists('phenix_blocks')) :
    /**
     * Enqueue the shared editor helper scripts in the block editor
     * @since Phenix Blocks 1.0
     * @return void
    */
    function phenix_blocks() {
        wp_enqueue_script('pds-blocks-logic');
        wp_enqueue_script('pds-blocks-data');
    }

    add_action('enqueue_block_editor_assets', 'phenix_blocks');
endif;

//====> Media Element: let core add width/height/srcset to library images <====//
if (!function_exists('pds_media_attachment_id')) :
    //===> Find the attachment for an uploads URL (handles -WxH and -scaled copies) <===//
    function pds_media_attachment_id($src) {
        static $found = array();
        if (isset($found[$src])) return $found[$src];

        $id = attachment_url_to_postid($src);
        if (!$id) {
            $original = preg_replace('/-\d+x\d+(?=\.[a-z0-9]+$)/i', '', $src);
            $id = attachment_url_to_postid($original);
            if (!$id) { $id = attachment_url_to_postid(preg_replace('/(\.[a-z0-9]+)$/i', '-scaled$1', $original)); }
        }

        return $found[$src] = (int) $id;
    }

    //===> Add the wp-image-{id} class core needs; wp_filter_content_tags() does the rest <===//
    function pds_media_element_image_class($block_content) {
        if (strpos($block_content, 'px-media-img') === false) return $block_content;

        $tags = new WP_HTML_Tag_Processor($block_content);
        while ($tags->next_tag(array('tag_name' => 'img', 'class_name' => 'px-media-img'))) {
            $src = (string) $tags->get_attribute('src');
            if ($src === '' || preg_match('/\bwp-image-\d+\b/', (string) $tags->get_attribute('class'))) continue;

            $id = pds_media_attachment_id($src);
            if ($id && wp_attachment_is_image($id)) { $tags->add_class('wp-image-' . $id); }
        }

        return $tags->get_updated_html();
    }

    add_filter('render_block_phenix/media-element', 'pds_media_element_image_class');
endif;

//====> Default Images: the bundled placeholder where a block has no image <====//
if (!function_exists('pds_block_placeholder')) :
    /**
     * URL of a bundled placeholder image (assets/img/placeholder-<ratio>.svg)
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_placeholder_url($ratio) { return PDS_BLOCKS_URL . 'assets/img/placeholder-' . $ratio . '.svg'; }

    /**
     * Media Element, Icon Element and Logo save an image without an address when none is chosen: show the bundled placeholder.
     * Runs after the dynamic values (render_block), so an image from a field is kept.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_block_placeholder($block_content, $block) {
        $is_media = $block['blockName'] === 'phenix/media-element';
        if (!$is_media && strpos($block_content, '<img') === false) return $block_content;
        $tags = new WP_HTML_Tag_Processor($block_content);

        //===> Media Element: phenix.js reads data-src from the element itself <===//
        if ($is_media) {
            if (!$tags->next_tag() || $tags->get_attribute('data-src') !== null) return $block_content;
            $src = pds_placeholder_url('4x3');
            $tags->set_bookmark('media');
            if (in_array($tags->get_attribute('data-type'), array(null, 'image'), true) && $tags->next_tag(array('tag_name' => 'img', 'class_name' => 'px-media-img'))) {
                if ($tags->get_attribute('src') === null) $tags->set_attribute('src', $src);
                else $src = (string) $tags->get_attribute('src');
            }
            $tags->seek('media');
            $tags->set_attribute('data-src', $src);
            return $tags->get_updated_html();
        }

        //===> Icon Element and Logo (its mobile logo is square) <===//
        while ($tags->next_tag('img')) {
            if ($tags->get_attribute('src') !== null) continue;
            $tags->set_attribute('src', pds_placeholder_url($block['blockName'] === 'phenix/icon-element' || $tags->has_class('hidden-lg-up') ? '1x1' : '16x9'));
        }
        return $tags->get_updated_html();
    }

    foreach (array('media-element', 'icon-element', 'logo') as $pds_image_block) add_filter('render_block_phenix/' . $pds_image_block, 'pds_block_placeholder', 9, 2);
    unset($pds_image_block);
endif;

//====> Dynamic Blocks Render Callbacks <====//
foreach (pds_blocks_list() as $folder => $render_callback) {
    if ($render_callback) {
        require_once dirname(__FILE__).'/'.$folder.'/index.php';
    }
}
