<?php
/**
 * Phenix Blocks Assets
 *
 * @link https://developer.wordpress.org/themes/basics/theme-functions/
 *
 * @package WordPress
 * @subpackage pds-blocks
 * @since Phenix Blocks 1.0
 * 
 * ========> Reference by Comments <=======
 ** 01 - Phenix Core
 ** 02 - Phenix Assets
 ** 03 - Phenix Admin CSS
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//====> Where Phenix may load <====//
if (!function_exists('pds_is_editor_shell')) :
	/**
	 * True while WordPress enqueues assets for the block editor page itself (the shell around the canvas).
	 * When WordPress collects the canvas iframe assets it turns should_load_block_editor_scripts_and_styles off,
	 * so this is false there, on the front end and on other admin screens.
	 * @since Phenix Blocks 2.0.0
	 * @return bool
	*/
	function pds_is_editor_shell() {
		return is_admin() && function_exists('wp_should_load_block_editor_scripts_and_styles') && wp_should_load_block_editor_scripts_and_styles();
	}
endif;

//====> Phenix Core <====//
if (!function_exists('phenix_core')) :
	/**
	 * Setup Core Phenix Design Assets
	 * @since Phenix Blocks 1.0
	 * @return void
	*/

    //=====> Phenix Assets [Head] <=====//
    function phenix_core () {
        //====> define props <====//
        $version = PDS_BLOCKS_VERSION;
        $assets_url = plugin_dir_url(__DIR__)."assets/";

        //====> Phenix CSS <====//
        if (!is_rtl()) :
            //====> Phenix LTR <====//
            wp_register_style('phenix', $assets_url. 'css/phenix.css', array(), $version);
            wp_register_style('phenix-utils', $assets_url. 'css/phenix-utils.css', array('phenix'), $version);
        else :
            //====> Phenix RTL <====//
            wp_register_style('phenix', $assets_url. 'css/phenix-rtl.css', array(), $version);
            wp_register_style('phenix-utils', $assets_url. 'css/phenix-utils-rtl.css', array('phenix'), $version);
        endif;

        //====> Phenix CSS: front end, canvas iframe and the plugin's own admin pages; never the editor shell <====//
        if (!pds_is_editor_shell()) {
            wp_enqueue_style('phenix');
            wp_enqueue_style('phenix-utils');
        }

        //====> Enqueue Phenix JS <====//
        wp_enqueue_script('phenix', $assets_url.'js/phenix.js', false, $version , true);

        //=====> Create Phenix API Key <=====//
        //===> threeUtils: URL of a three-utils.js supplied by a 3D add-on (filter pds_three_utils_url); empty = 3D viewer off <===//
        if (is_user_logged_in() && current_user_can('manage_options') || current_user_can('edit_others_posts')) {
            wp_localize_script('phenix', 'PDS_WP_KEY', array(
                'site' => esc_url_raw(site_url()),
                'root' => esc_url_raw(rest_url('pds-blocks/v2/')),
                'json' => esc_url_raw($assets_url."json"),
                'nonce' => wp_create_nonce('wp_rest'),
                'assetsBasePath' => trailingslashit($assets_url),
                'threeUtils' => esc_url_raw(apply_filters('pds_three_utils_url', '')),
            ));
        } else {
            wp_localize_script('phenix', 'PDS_WP_KEY', array(
                'site' => esc_url_raw(site_url()),
                'assetsBasePath' => trailingslashit($assets_url),
                'threeUtils' => esc_url_raw(apply_filters('pds_three_utils_url', '')),
            ));
        }

        //====> Get the Translation Files <====//
        wp_set_script_translations('phenix', 'pds-blocks', plugin_dir_path(__FILE__).'languages');
    }

    add_action('wp_enqueue_scripts', 'phenix_core');
    add_action('enqueue_block_assets', 'phenix_core');
    //===> The plugin's own admin pages still need Phenix until they move to WordPress components (PB-109) <===//
    $pds_is_plugin_page = isset($_GET['page']) && strpos($_GET['page'], 'pds-') !== false;
    if (get_option('pds_admin_style') && is_admin() && $pds_is_plugin_page) {
        add_action('admin_enqueue_scripts', 'phenix_core');
    }
endif;

//=====> Phenix Assets <=====//
if (!function_exists('phenix_assets')) :
	/**
	 * Setup Phenix Design Fonts and Third-Party
	 * @since Phenix WP 1.0
	 * @return void
	*/

    function phenix_assets () {
        //====> define props <====//
        $prim_font; $sec_font; $style_font;
        $final_files = array();
        $assets_url = plugin_dir_url(__DIR__)."assets/";
        $icons_font  = get_option("pds_icon_font");
        
        // Default to Font Awesome v7 Free if not set
        if (empty($icons_font)) {
            $icons_font = "fontawesome-7-free";
        }
        
        // Migrate old icon font values to new naming (remove pro, default to free)
        if ($icons_font === 'fontawesome-5') {
            $icons_font = 'fontawesome-5-free';
        } else if ($icons_font === 'fontawesome-6') {
            $icons_font = 'fontawesome-6-free';
        } else if ($icons_font === 'fontawesome-5-pro') {
            $icons_font = 'fontawesome-5-free';
        } else if ($icons_font === 'fontawesome-6-pro') {
            $icons_font = 'fontawesome-6-free';
        } else if ($icons_font === 'fontawesome-7-pro') {
            $icons_font = 'fontawesome-7-free';
        } else if ($icons_font === 'ui-icons') {
            $icons_font = 'ui-icons-straight';
        }
        $fonts_list  = (array) get_option("pds_fonts");

        //===> Custom Fonts <===//
        $custom_fonts = [
            "bio-sans",
            "tarek-v",
            "somar-sans",
            "somar-rounded",
            "ara-hamah-al-horra",
            "tactic-sans",
            "howdy-party",
            "dubai",
            "ge-ss-two",
            "palsam-arabic",
            "palsam-arabic-cursive",
            "PingAR",
            "Bahij-TheSansArabic-Bold",
            "SpaceColony"
        ];

        //===> Style Font Fallback <===//
        if (is_rtl() && !isset($fonts_list['style_rtl'])) {
            $fonts_list['style_rtl'] = $fonts_list['primary_rtl'];
        } else if (!is_rtl() && !isset($fonts_list['style'])) {
            $fonts_list['style'] = $fonts_list['primary'];
        }

        //====> Define the Fonts List <====//
        $current_fonts = [
            "icon" => $icons_font,
            "text" => array(
                "style" => is_rtl() === true ? $fonts_list['style_rtl'] : $fonts_list['style'],
                "primary" => is_rtl() === true ? $fonts_list['primary_rtl'] : $fonts_list['primary'],
                "secondary" => is_rtl() === true ? $fonts_list['secondary_rtl'] : $fonts_list['secondary']
            ),
        ];

        //===> Loop on the Fonts <===//
        foreach ($current_fonts['text'] as $key => $value) {
            //===> Define the Font File <===//
            if (is_array($fonts_list) && in_array($value, $custom_fonts, true)) {
                $final_files[$key] = $assets_url. 'webfonts/'.$value.'.css';
            } else if (get_option('pds_gfonts') === "on") {
                $final_files[$key] = 'https://fonts.googleapis.com/css2?family='.str_replace(" ", "+", $value).':wght@100;200;300;400;500;600;700;800;900&display=swap';
            }

            //===> Define Font Css Settings <===//
            if ($key === "primary") $prim_font = trim(str_replace("-", " ", $value));
            if ($key === "secondary") $sec_font  = trim(str_replace("-", " ", $value));
            if ($key === "style") $style_font  = trim(str_replace("-", " ", $value));
        }

        //===> Validate and Clean-up Files Names from Spaces and replace it with dash (-) <===//
        $final_files['primary_name'] = ucwords(str_replace("-", " ", $prim_font));
        $final_files['secondary_name'] = ucwords(str_replace("-", " ", $sec_font));
        $final_files['style_name'] = ucwords(str_replace("-", " ", $style_font));

        //===> Icon Font Name & Path <===//
        if ($icons_font === "none") {
            $final_files['icons_name'] = "none";
            $final_files['icons_font'] = false;
        } else {
            // Build display name
            $final_files['icons_name'] = str_replace("-", " ", $icons_font);
            
            // Fix display name based on font family
            if (strpos($icons_font, "fontawesome") !== false) {
                $final_files['icons_name'] = str_replace("fontawesome", "Font Awesome", $final_files['icons_name']);
                $final_files['icons_name'] = ucwords($final_files['icons_name']);
            } else if ($icons_font === "ui-icons-straight") {
                $final_files['icons_name'] = "UI Icons Straight";
            } else if ($icons_font === "ui-icons-rounded") {
                $final_files['icons_name'] = "UI Icons Rounded";
            } else {
                $final_files['icons_name'] = ucwords($final_files['icons_name']);
            }
            
            // Build CSS file path (new naming keeps -free/-pro suffix)
            $final_files['icons_font'] = $assets_url . 'webfonts/' . $icons_font . '.css';
        }

        //===> Return List of the Files <===//
        return $final_files;
    }

    function pds_optimized_asset () {
        //====> Get the Assets Files <====//
        $version = PDS_BLOCKS_VERSION;
        $assets_files = phenix_assets();

        //===> Editor shell: only the icon font (the icon picker previews it); text fonts belong to the canvas <===//
        if (pds_is_editor_shell()) {
            if (!empty($assets_files['icons_font'])) { wp_enqueue_style('fontawesome', $assets_files['icons_font'], false, $version, 'all'); }
            return;
        }

        //===> Load Primary Font <===//
        wp_enqueue_style('pds-primary-font', $assets_files['primary'], array('phenix'), $version);

        //===> Load Secondary Font <===//
        if (isset($assets_files['primary']) && $assets_files['primary'] !== $assets_files['secondary']) {
            wp_enqueue_style('pds-secondary-font', $assets_files['secondary'], array('phenix'), $version);
        }
        
        //===> Load Style Font <===//
        if (isset($assets_files['style']) && $assets_files['style'] !== $assets_files['primary']) {
            wp_enqueue_style('pds-style-font', $assets_files['style'], array('phenix'), $version);
        }

        //===> Load Icons Font <===//
        if (!empty($assets_files['icons_font']) && $assets_files['icons_font'] !== false) {
            wp_enqueue_style('fontawesome', $assets_files['icons_font'], false, $version, 'all');
        }

        //===> Set Font Css Settings <===//
        if (!wp_style_is('pds-fonts-variables', 'enqueued')) {
            //=====> Set Font Css Settings <====//
            if ($assets_files['primary_name'] !== $assets_files['secondary_name']) {
                wp_add_inline_style('pds-primary-font', 'body, :root {
                    --primary-font: '.$assets_files['primary_name'].', '.$assets_files['secondary_name'].';
                    --secondary-font: '.$assets_files['secondary_name'].', '.$assets_files['primary_name'].';
                    --style-font: '.$assets_files['style_name'].', '.$assets_files['primary_name'].';
                    --icons-font: "'.$assets_files['icons_name'].'";
                }');
            } else {
                wp_add_inline_style('pds-primary-font', 'body, :root {
                    --primary-font: '.$assets_files['primary_name'].';
                    --secondary-font: '.$assets_files['secondary_name'].';
                    --style-font: '.$assets_files['style_name'].', '.$assets_files['primary_name'].';
                    --icons-font: "'.$assets_files['icons_name'].'";
                }');
            }
            
            //=====> Set Font Css Settings <====//
            wp_style_add_data('pds-fonts-variables', 'enqueued', true);
        }
    };

    add_action('wp_enqueue_scripts', 'pds_optimized_asset');
    add_action('enqueue_block_assets', 'pds_optimized_asset');
    //===> Include Phenix Core in the Plugin Page <===//
    if (get_option('pds_admin_style') && is_admin() && isset($_GET['page']) && strpos($_GET['page'], 'pds-') !== false) {
        add_action('admin_enqueue_scripts', 'pds_optimized_asset');
    }
endif;

//====> Optimized Assets Resources <====//
add_filter( 'wp_resource_hints', function( $hints, $relation_type ) {
    //====> Pre-Connect Hints and DNS Prefetch Hints <====//
    if ('preconnect' === $relation_type || 'dns-prefetch' === $relation_type) {
        //====> Google Fonts <====//
        if (get_option('pds_gfonts') === "on") {
            $hints[] = 'https://fonts.googleapis.com';
            $hints[] = 'https://fonts.gstatic.com';
        }
    }
    //====> Return the Hints <====//
    return $hints;
}, 10, 2);

//=====> Phenix Admin CSS <=====//
if (!function_exists('pds_admin_style') && is_admin()) :
    /**
     * Setup WP Phenix Design Assets
     * @since Phenix Blocks 1.0
     * @return void
    */

    function pds_admin_style($hook) {
        $version = PDS_BLOCKS_VERSION;
        //===> Global for Admin <===//
        if (is_rtl()) {
            wp_enqueue_style('pds-admin', plugin_dir_url(__DIR__).'assets/css/admin-rtl.css', array(), $version);
        } else {
            wp_enqueue_style('pds-admin', plugin_dir_url(__DIR__).'assets/css/admin.css', array(), $version);
        }

        //===> Editor sidebar: Phenix classes used by the inspector controls, scoped to .pds-ui (until PB-105-107 replace them) <===//
        if (current_filter() === 'enqueue_block_editor_assets') {
            wp_enqueue_style('pds-editor-phenix', plugin_dir_url(__DIR__).'assets/css/pds-editor-phenix'.(is_rtl() ? '-rtl' : '').'.css', array(), $version);
        }

        //===> Plugin UI sheet without Phenix (WP admin tokens, scoped under .pds-ui); loads next to admin.css for now <===//
        wp_enqueue_style('pds-admin-ui', plugin_dir_url(__DIR__).'assets/css/pds-admin'.(is_rtl() ? '-rtl' : '').'.css', array('pds-admin'), $version);

        //===> Check Current Admin Page <===//
        $screen = get_current_screen();

        //===> Collection Data <===//
        if ($screen && str_contains($screen->id, 'pds-data-collection')) {
            wp_enqueue_script('phenix-data-collection', plugin_dir_url(__DIR__).'admin/data-collection.js', false, $version , true);
        }

        //===> Include Admin Script <===//
        wp_enqueue_script('phenix-admin-pages-script', plugin_dir_url(__DIR__).'admin/scripts.js', false, $version , true);

        //===> Load Font Awesome Solid for Admin UI Icons <===//
        wp_enqueue_style('font-awesome-solid', plugin_dir_url(__DIR__).'assets/webfonts/fontawesome-6-free.css', array(), $version);
    }

    //===> Include Phenix Core in the Plugin Pages / Editor <===//
    add_action('enqueue_block_editor_assets', 'pds_admin_style');
    if (get_option('pds_admin_style') && is_admin() && isset($_GET['page']) && strpos($_GET['page'], 'pds-') !== false) {
        add_action('admin_enqueue_scripts', 'pds_admin_style');
    }
endif;

//====> Defer Scripts <====//
if (!function_exists('pds_defer_scripts')) :
	/**
	 * Defer Scripts
	 * @since Phenix Blocks 1.0
	 * @return void
	*/

    function pds_defer_scripts($tag, $handle, $src) {
        // Array of script handles to defer
        $async_scripts = array('phenix');
        
        //===> Auto-defer any script that depends on phenix <===//
        global $wp_scripts;
        if (isset($wp_scripts->registered[$handle]) && in_array('phenix', (array) $wp_scripts->registered[$handle]->deps)) {
            $async_scripts[] = $handle;
        }
        
        // Check if the script is enqueued and should be deferred
        if (in_array($handle, $async_scripts) && wp_script_is($handle, 'enqueued')) {
            return str_replace('<script ', '<script defer ', $tag);
        }
    
        // Return the original tag if not deferring
        return $tag;
    }
    
    add_filter('script_loader_tag', 'pds_defer_scripts', 10, 3);
endif;

//====> Custom Body Classes <====//
if (!function_exists('pds_body_class')) :
	/**
	 * Defer Scripts
	 * @since Phenix Blocks 1.0
	 * @return void
	*/
    add_filter('body_class', 'pds_body_class');
    
    function pds_body_class( $classes ) {
        if (pds_loader_enabled()) { $classes[] = 'pds-loader'; }
        return $classes;
    }
endif;

//===> Loading Page <===//
if (!function_exists('pds_loader_enabled')) :
	/**
	 * Whether the page loader should print on this request
	 * @since Phenix Blocks 2.0.0
	 * @return bool
	*/
	function pds_loader_enabled() {
		if (get_option('pds_loading_enable') !== 'on') return false;
		if (is_admin() || wp_doing_ajax() || wp_is_json_request() || (defined('REST_REQUEST') && REST_REQUEST)) return false;
		if (is_feed() || is_embed() || is_customize_preview() || pds_is_editor_context()) return false;
		return true;
	}

	//===> One-time: keep the loader on for sites that already had one (v1 printed it everywhere) <===//
	function pds_loader_migrate() {
		if (get_option('pds_loading_enable', null) !== null) return;
		add_option('pds_loading_enable', is_array(get_option('pds_loading')) ? 'on' : '');
	}

	add_action('plugins_loaded', 'pds_loader_migrate', 5);
endif;

if (!function_exists('pds_loader_failsafe')) :
	/**
	 * Loader CSS + tiny hide script, shared by the plugin and theme loaders.
	 * The overlay fades out by CSS after 2.5s even if no script runs.
	 * @since Phenix Blocks 2.0.0
	 * @return void
	*/
	function pds_loader_failsafe() {
		?>
<style id="pds-loader-css">
.px-page-loader{animation:pds-loader-out .4s ease 2.5s forwards}
.pds-page-loader{position:fixed;inset:0;z-index:999999999;display:flex;align-items:center;justify-content:center;text-align:center}
.pds-loaded .px-page-loader{opacity:0;visibility:hidden;pointer-events:none;transition:opacity .3s ease,visibility 0s linear .3s}
@keyframes pds-loader-out{to{opacity:0;visibility:hidden;pointer-events:none}}
.px-page-loader-text{margin:0;font-size:1rem;padding:.625rem .313rem}
.px-page-loader-progress{width:12rem;max-width:80vw;height:5px;margin:1rem auto 0;background:rgba(0,0,0,.15);border-radius:5px;overflow:hidden}
.px-page-loader-progress::before{content:"";display:block;height:100%;width:0;background:var(--primary-color,currentColor);animation:pds-loader-progress 2s ease-out forwards}
.pds-loaded .px-page-loader-progress::before{width:100%}
@keyframes pds-loader-progress{to{width:90%}}
@media (prefers-reduced-motion:reduce){.px-page-loader,.px-page-loader *{transition:none!important;animation-duration:0s!important}}
</style>
<script data-cfasync="false">(function(){var d=document.documentElement,h=function(){d.classList.add('pds-loaded')};if(document.readyState!=='loading')h();else document.addEventListener('DOMContentLoaded',h);window.addEventListener('pageshow',h)})();</script>
		<?php
	}
endif;

if (!function_exists('pds_loader_template')) :
	function pds_loader_template() {
        if (!pds_loader_enabled()) return;
        $theme_loading = (array) get_option("pds_loading");

        if(isset($theme_loading['theme']) && $theme_loading['theme'] == "on") {
            get_template_part('template-parts/loading');
            pds_loader_failsafe();
        } else {
            require_once(dirname(__FILE__) . '/loading.php');
            pds_loader_failsafe();
        }
	}

	add_action('wp_body_open', 'pds_loader_template');
endif;

//===> Lightbox Template <===//
if (!function_exists('pds_lightbox_template')) :
	function pds_lightbox_template() {
		require_once(dirname(__FILE__) . '/lightbox.php');
	}

	add_action('wp_footer', 'pds_lightbox_template');
endif;

//===> Loading Media Library Scripts (Phenix admin pages, post and term screens with uploaders) <===//
add_action('admin_enqueue_scripts', function ($hook) {
    $is_plugin_page = isset($_GET['page']) && strpos(sanitize_key($_GET['page']), 'pds-') === 0;
    if ($is_plugin_page || in_array($hook, array('post.php', 'post-new.php', 'edit-tags.php', 'term.php'), true)) {
        wp_enqueue_media();
    }
});

//===> Allow GLTF/GLB file upload in WordPress <===//
function add_gltf_mime_types($mime_types) {
    //====> Add .gltf and .glb (binary gltf) file formats <====//
    $mime_types['gltf'] = 'model/gltf+json';
    $mime_types['glb'] = 'model/gltf-binary';
    return $mime_types;
}

add_filter('upload_mimes', 'add_gltf_mime_types');

//===> Fix MIME type detection for GLTF/GLB files <===//
function fix_gltf_mime_type_detection($data, $file, $filename, $mimes) {
    //====> If WordPress thinks it's not a valid file, let's check manually <====//
    if (isset($data['ext']) && $data['ext'] === false) {
        $ext = pathinfo($filename, PATHINFO_EXTENSION);
        
        if ($ext === 'gltf') {
            $data['ext'] = 'gltf';
            $data['type'] = 'model/gltf+json';
        } elseif ($ext === 'glb') {
            $data['ext'] = 'glb';
            $data['type'] = 'model/gltf-binary';    
        }
    }
    
    return $data;
}

add_filter('wp_check_filetype_and_ext', 'fix_gltf_mime_type_detection', 10, 4);
//===> Custom field screens (Data Manager meta boxes on post and term screens) <===//
//===> Phenix JS only (media uploader); the fields are styled by pds-admin.css, so no Phenix CSS reaches these screens <===//
if (!function_exists('pds_metabox_screen_assets')) :
	function pds_metabox_screen_assets($hook) {
		if (!in_array($hook, array('post.php', 'post-new.php', 'edit-tags.php', 'term.php'), true)) return;
		$metaboxes = get_option('pds_metabox');
		if (!is_array($metaboxes) || count($metaboxes) === 0) return;

		phenix_core();
		wp_dequeue_style('phenix-utils');
		wp_dequeue_style('phenix');
		wp_enqueue_style('pds-admin-ui', PDS_BLOCKS_URL . 'assets/css/pds-admin' . (is_rtl() ? '-rtl' : '') . '.css', array(), PDS_BLOCKS_VERSION);
	}

	add_action('admin_enqueue_scripts', 'pds_metabox_screen_assets', 20);
endif;
