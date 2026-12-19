<?php
/**
  * Plugin Name: Phenix Design System - Blocks
  * Plugin URI: https://github.com/EngCode/phenix-blocks
  * Update URI: https://github.com/EngCode/phenix-blocks
  * Description: Phenix Design System - Blocks Ecosystem for WordPress v7.0+ and block based themes designed for phenix themes.
  * Version: 2.0.0-alpha.2
  * Requires at least: 7.0
  * Requires PHP: 8.0
  * Author: Abdullah.Ramadan
  * Author URI: https://phenixthemes.com
  * License: GPLv2 or later
  * License URI: https://www.gnu.org/licenses/gpl-2.0.html
  * Text Domain: pds-blocks
  * Domain Path: /languages
**/

//=====> Exit if accessed directly <=====//
if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//====> Define Constants <====//
if (!defined('PDS_BLOCKS_VERSION')) define('PDS_BLOCKS_VERSION', '2.0.0-alpha.2');
if (!defined('PDS_BLOCKS_URL')) define('PDS_BLOCKS_URL', plugin_dir_url(__FILE__));
if (!defined('PDS_BLOCKS_PATH')) define('PDS_BLOCKS_PATH', plugin_dir_path(__FILE__));
if (!defined('PDS_BLOCKS_FLAGS_URL')) define('PDS_BLOCKS_FLAGS_URL', 'https://cdn.jsdelivr.net/gh/EngCode/pdb-assets'); // GitHub package only: npm run dist:wporg removes this line

//===> Activation <===//
/**
 * Activation: runs the pds_blocks_active action (defaults, countries)
 * @since Phenix Blocks 1.0
 * @return void
*/
function pds_blocks_activate() {
	if (!current_user_can('activate_plugins')) return;
	do_action('pds_blocks_active');
}

register_activation_hook(__FILE__, 'pds_blocks_activate');

//====> Languages Path <====//
if (!function_exists('pds_textdomain')) {
	/**
	 * Load the pds-blocks translations
	 * @since Phenix WP 1.0
	 * @return void
	*/

	function pds_textdomain() {
		$languages = dirname(plugin_basename(__FILE__)). '/languages';
		load_plugin_textdomain('pds-blocks', false, $languages);
	}

	add_action('plugins_loaded', 'pds_textdomain');
}

//=====> Admin Pages <=====//
require_once(PDS_BLOCKS_PATH . 'admin/pds-admin.php');
require_once(PDS_BLOCKS_PATH . 'admin/pds-default.php');
//=====> Phenix Functions <=====//
require_once(PDS_BLOCKS_PATH . 'inc/pds-functions.php');
require_once(PDS_BLOCKS_PATH . 'inc/pds-svg-sanitizer.php');
require_once(PDS_BLOCKS_PATH . 'inc/pds-optimizer.php');
require_once(PDS_BLOCKS_PATH . 'inc/pds-spacing-collector.php');
//===> GitHub updater: left out of the WordPress.org package <===//
if (file_exists(PDS_BLOCKS_PATH . 'inc/pds-updater.php')) require_once(PDS_BLOCKS_PATH . 'inc/pds-updater.php');
//====> Assets and Blocks <====//
require_once(PDS_BLOCKS_PATH . 'inc/pds-assets.php');
require_once(PDS_BLOCKS_PATH . 'inc/pds-theme-json.php');
require_once(PDS_BLOCKS_PATH . 'src/blocks/blocks.php');
require_once(PDS_BLOCKS_PATH . 'inc/pds-block-bindings.php');
require_once(PDS_BLOCKS_PATH . 'inc/pds-patterns.php');
require_once(PDS_BLOCKS_PATH . 'inc/pds-demo.php');
require_once(PDS_BLOCKS_PATH . 'inc/pds-abilities.php');
//====> Other Features <====//
require_once(PDS_BLOCKS_PATH . 'inc/import-export.php');

//===> WooCommerce Integration (opt-in) <===//
if (!function_exists('pds_woo_enabled')) :
	/**
	 * True only when the "Enable WooCommerce" option is on and WooCommerce is active
	 * @since Phenix Blocks 2.0.0
	 * @return bool
	*/
	function pds_woo_enabled() {
		return get_option('pds_woo_status') === 'on' && class_exists('WooCommerce');
	}

	//===> Load after all plugins, so the WooCommerce check is reliable <===//
	function pds_woo_load() {
		if (!pds_woo_enabled()) return;
		require_once(PDS_BLOCKS_PATH . 'inc/woo-functions.php');
		require_once(PDS_BLOCKS_PATH . 'inc/pds-woocommerce.php');
	}

	add_action('plugins_loaded', 'pds_woo_load', 20);
endif;

//===> Blocks Patterns Categories <===//
if (!function_exists('pds_patterns_cats')) :
	/**
	 * Register the Phenix block pattern categories
	 * @since Phenix Blocks 1.0
	 * @return void
	*/
	function pds_patterns_cats () {
		//===> Blocks Patterns Categories <===//
		$pattern_categories = array(
			'sections' => 'Sections',
			'slides' => 'Hero Slides',
			'cards' => 'Cards',
			'elements' => 'Elements',
			'headers' => 'Headers',
			'pages' => 'General Pages',
			'single' => 'Single Pages',
			'footers' => 'Footers',
			'phenix' => 'Phenix'
		);

		//===> Register Blocks Categories <===//
		foreach ($pattern_categories as $slug => $label) {
			register_block_pattern_category($slug, array('label' => $label));
		}
	}

	add_action('init', 'pds_patterns_cats');
endif;

//===> Is Editor Context <===//
if (!function_exists('pds_is_editor_context')) :
	/**
	 * True for block-renderer and template REST requests and iframe previews (the editor), false on the front end
	 * @since Phenix Blocks 1.0
	 * @return bool
	*/
	function pds_is_editor_context() {
		//====> Inside REST request (covers Gutenberg and Site Editor) <====//
		if (defined('REST_REQUEST') && REST_REQUEST) {
			//===> Get Route <====//
			$route = isset($_SERVER['REQUEST_URI']) ? esc_url_raw(wp_unslash($_SERVER['REQUEST_URI'])) : '';

			//===> Block editor rendering (Gutenberg) <===//
			if (strpos($route, '/wp/v2/block-renderer/') !== false) { return true; }

			//===> Site editor (FSE) <===//
			if (strpos($route, '/wp/v2/templates/') !== false || strpos($route, '/wp/v2/template-parts/') !== false) { return true; }

			//===> Other REST calls — possibly preview or autosave <===//
			return false;
		}

		//===> Iframe preview (used inside block editors) <===//
		if (function_exists('wp_is_serving_iframe_request') && wp_is_serving_iframe_request()) { return true; }

		//====> Admin dashboard (not REST-based, classic editor or block settings pages) <====//
		// if (is_admin()) { return true; }

		//====> Normal frontend context <====//
		return false;
	}
endif;
