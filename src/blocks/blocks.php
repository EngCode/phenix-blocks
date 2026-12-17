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
if (!function_exists("PxToREM")) :
    /**
     * Pixels to rem (16px base)
     * @since Phenix Blocks 1.0
     * @return string
    */
    function PxToREM($size, $base = 16) {
        return ((int) $size / $base) . "rem";
    }
endif;

//====> Helper Functions [Check for Objects] <====//
if (!function_exists("isObjectVal")) :
    /**
     * True for objects and non-empty arrays (attribute groups)
     * @since Phenix Blocks 1.0
     * @return bool
    */
    function isObjectVal($option_value) {
        return is_object($option_value) || is_array($option_value) && count($option_value) > 0;
    }
endif;

//====> Helper Functions [Check for Boolean] <====//
if (!function_exists("isBooleanVal")) :
    /**
     * True for booleans
     * @since Phenix Blocks 1.0
     * @return bool
    */
    function isBooleanVal($option_value) {
        return is_bool($option_value);
    }
endif;

//====> Helper Functions [Check for Strings] <====//
if (!function_exists("isNormalValue")) :
    /**
     * True for strings and numbers
     * @since Phenix Blocks 1.0
     * @return bool
    */
    function isNormalValue($option_value) {
        return is_string($option_value) || is_numeric($option_value);
    }
endif;

//====> Helper Functions [Columns Renderer] <====//
if (!function_exists("colsRender")) :
    /**
     * Column size suffix: -auto for 0, nothing for 13, -N otherwise
     * @since Phenix Blocks 1.0
     * @return string
    */
    function colsRender($size) {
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
            elseif (isNormalValue($option_value)) {
                //===> Classes Options <===//
                $grid_classes .= ' ' . str_replace(',', ' ', $block_attributes[$option_name]);
            }

            //===> for Boolean Options <===//
            elseif (isBooleanVal($option_value) && $block_attributes[$option_name]) {
                if ($option_name === 'isFlexbox') { $grid_classes .= "row "; }
            }

            //===> if its object[group] Option like [style, typography, slider...] <===//
            elseif (isObjectVal($option_value)) {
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
                            $grid_classes .= ' ' . str_replace('cols', 'row-cols', $sub_option) . colsRender($sub_value);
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
                        elseif (!isBooleanVal($sub_value)) {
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
            'navigation'     => 'px_navigation_render',
            'menu-item'      => null,
            'grid-row'       => null,
            'grid-column'    => null,
            'page-head'      => 'px_head_render',
            'breadcrumb'     => 'pds_breadcrumb_render',
            'query'          => 'px_query_render',
            'taxonomies'     => 'pds_taxonomies_render',
            'theme-part'     => 'px_theme_part_render',
            'popup'          => null,
            'button'         => null,
            'text-list-item' => null,
            'text'           => null,
            'media-element'  => null,
            'icon-element'   => null,
            'custom-code'    => 'px_custom_code_render',
            'logical-block'  => 'px_logical_block_render',
            'users-query'    => 'px_users_query_render',
            'user-template'  => 'pds_user_template_render',
            'card'           => 'pds_card_render',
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

//====> Popup on the Interactivity API (PB-112) <====//
if (!function_exists('pds_popup_interactive')) :
    /**
     * Add the phenix/popup directives to a saved Popup on the front end (src/blocks/popup/view.js): its context from the
     * data-* options, the classes and the backdrop the Phenix popup script used to add. The saved markup is not changed.
     * Lightbox popups and popups without an ID keep the Phenix script.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_popup_interactive($content) {
        if ((function_exists('wp_is_serving_rest_request') && wp_is_serving_rest_request()) || is_admin() || !class_exists('WP_HTML_Tag_Processor')) return $content;
        $tags = new WP_HTML_Tag_Processor($content);
        if (!$tags->next_tag() || !$tags->has_class('px-modal')) return $content;
        $id = (string) $tags->get_attribute('id');
        if ($id === '' || $tags->get_attribute('data-type') === 'lightbox' || $tags->get_attribute('data-wp-interactive') !== null) return $content;

        $flag = function ($name) use ($tags) { $value = $tags->get_attribute($name); return $value === true || in_array(strtolower((string) $value), array('1', 'true', 'on', 'yes'), true); };
        $backdrop = $tags->get_attribute('data-backdrop');
        $backdrop = $backdrop === null || $flag('data-backdrop');
        $context = array(
            'id' => $id,
            'hash' => $flag('data-hash') || $flag('data-hash_url'),
            'onload' => $flag('data-onload'),
            'timeout' => absint($tags->get_attribute('data-timeout')),
            'showon' => (string) $tags->get_attribute('data-showon'),
            'shown' => false,
        );
        foreach (array('w-fluid', 'h-100vh', 'flexbox', 'px-popup', 'pos-top-0', 'position-fx', 'pos-start-0', 'px-scrollbar', 'z-index-modal', 'overflow-y-auto') as $class) $tags->add_class($class);
        $tags->set_attribute('data-wp-interactive', 'phenix/popup');
        $tags->set_attribute('data-wp-context', wp_json_encode($context));
        $tags->set_attribute('data-wp-class--active', 'state.isOpen');
        $tags->set_attribute('data-wp-class--hidden', '!state.isOpen');
        $tags->set_attribute('data-wp-class--has-shown', 'context.shown');
        $tags->set_attribute('data-wp-on-document--click', 'actions.documentClick');
        $tags->set_attribute('data-wp-on-document--keydown', 'actions.keydown');
        $tags->set_attribute('data-wp-init', 'callbacks.init');
        $tags->set_attribute('data-wp-watch', 'callbacks.sync');
        $tags->set_attribute('role', 'dialog');
        $tags->set_attribute('aria-modal', 'true');
        if ($tags->next_tag(array('class_name' => 'modal-content'))) { $tags->add_class('position-rv'); $tags->add_class('z-index-header'); }
        $content = $tags->get_updated_html();

        //===> Backdrop: the last child, as the Phenix script added it <===//
        if ($backdrop && strpos($content, 'backdrop-btn') === false) {
            $end = strrpos($content, '</div>');
            if ($end !== false) $content = substr($content, 0, $end).'<button type="button" class="reset-button backdrop-btn modal-close position-fx fluid h-100vh pos-start-0 pos-top-0 bg-alpha-75" title="'.esc_attr__('Close Window', 'pds-blocks').'"></button>'.substr($content, $end);
        }
        return $content;
    }

    add_filter('render_block_phenix/popup', 'pds_popup_interactive');
endif;

//====> Dynamic Blocks Render Callbacks <====//
foreach (pds_blocks_list() as $folder => $render_callback) {
    if ($render_callback) {
        require_once dirname(__FILE__).'/'.$folder.'/index.php';
    }
}
