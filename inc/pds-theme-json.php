<?php
/**
 * theme.json presets for the Phenix design system (PB-110).
 *
 * Phenix CSS reads its colours from WordPress presets (`--primary-color: var(--wp--preset--color--primary)`
 * in `src/sass/integration/_wordpress.scss`). Phenix themes define those presets in their theme.json;
 * any other theme did not, so the Phenix colours were empty. This file adds the Phenix defaults to the
 * theme layer for every slug the theme leaves out, and the three Phenix text fonts as font families.
 * A preset the theme defines always wins, and Global Styles (the user layer) still overrides both.
 *
 * @package WordPress
 * @subpackage pds-blocks
 * @since Phenix Blocks 2.0.0
 */

/**======> Reference By Comment <======
 * ===> 01 - Phenix Colour Presets
 * ===> 02 - Phenix Font Presets
 * ===> 03 - Fill the Missing Presets
 * ===> 04 - theme.json Filter
 * ===> 05 - Hooks
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

/*====> Phenix Colour Presets <====*/
if (!function_exists('pds_theme_json_palette')) :
	/**
	 * The Phenix colour presets: the slugs Phenix CSS reads, with the default values from src/sass/_theme.scss.
	 * @since Phenix Blocks 2.0.0
	 * @return array
	*/
	function pds_theme_json_palette() {
		$colors = array(
			'background'          => array('#f6f6f6', __('Background', 'pds-blocks')),
			'text'                => array('#111111', __('Text', 'pds-blocks')),
			'primary'             => array('#0C97F9', __('Primary', 'pds-blocks')),
			'primary-hvr'         => array('#1A69F4', __('Primary Hover', 'pds-blocks')),
			'primary-dark'        => array('#040f27', __('Primary Dark', 'pds-blocks')),
			'primary-txt'         => array('#FFFFFF', __('Primary Text', 'pds-blocks')),
			'primary-offwhite'    => array('#e1eef7', __('Primary Offwhite', 'pds-blocks')),
			'secondary'           => array('#F8C25B', __('Secondary', 'pds-blocks')),
			'secondary-hvr'       => array('#FB955D', __('Secondary Hover', 'pds-blocks')),
			'secondary-dark'      => array('#b03513', __('Secondary Dark', 'pds-blocks')),
			'secondary-txt'       => array('#000000', __('Secondary Text', 'pds-blocks')),
			'secondary-offwhite'  => array('#fddfa8', __('Secondary Offwhite', 'pds-blocks')),
			'links'               => array('#0C97F9', __('Links', 'pds-blocks')),
			'info'                => array('#816CF3', __('Info', 'pds-blocks')),
			'gray'                => array('#868e96', __('Gray', 'pds-blocks')),
			'dark'                => array('#14171a', __('Dark', 'pds-blocks')),
			'success'             => array('#22B567', __('Success', 'pds-blocks')),
			'danger'              => array('#DE3131', __('Danger', 'pds-blocks')),
			'warning'             => array('#FAD934', __('Warning', 'pds-blocks')),
			'disable'             => array('#ebebeb', __('Disable', 'pds-blocks')),
			'info-offwhite'       => array('#CECCF9', __('Info Light', 'pds-blocks')),
			'gray-offwhite'       => array('#d9dde1', __('Gray Light', 'pds-blocks')),
			'dark-offwhite'       => array('#343a40', __('Dark Light', 'pds-blocks')),
			'success-offwhite'    => array('#C1EED9', __('Success Light', 'pds-blocks')),
			'danger-offwhite'     => array('#fbbbbb', __('Danger Light', 'pds-blocks')),
			'warning-offwhite'    => array('#FFE875', __('Warning Light', 'pds-blocks')),
			'component-bg-lvl-1'  => array('#FFFFFF', __('Component Background 1', 'pds-blocks')),
			'component-bg-lvl-2'  => array('#F2F2F2', __('Component Background 2', 'pds-blocks')),
			'component-bg-lvl-3'  => array('#F5F5F5', __('Component Background 3', 'pds-blocks')),
			'component-tx-lvl-1'  => array('#14171a', __('Component Text 1', 'pds-blocks')),
			'component-tx-lvl-2'  => array('#868e96', __('Component Text 2', 'pds-blocks')),
			'component-tx-lvl-3'  => array('#343a40', __('Component Text 3', 'pds-blocks')),
		);

		//====> theme.json Palette Format <====//
		$palette = array();
		foreach ($colors as $slug => $color) {
			$palette[] = array('slug' => $slug, 'color' => $color[0], 'name' => $color[1]);
		}
		return $palette;
	}
endif;

/*====> Phenix Font Presets <====*/
if (!function_exists('pds_theme_json_font_families')) :
	/**
	 * The Phenix text fonts as font-family presets; their values are the --primary-font / --secondary-font / --style-font variables from the Fonts settings.
	 * @since Phenix Blocks 2.0.0
	 * @return array
	*/
	function pds_theme_json_font_families() {
		return array(
			array('slug' => 'primary-font',   'name' => __('Primary Font', 'pds-blocks'),   'fontFamily' => 'var(--primary-font)'),
			array('slug' => 'secondary-font', 'name' => __('Secondary Font', 'pds-blocks'), 'fontFamily' => 'var(--secondary-font)'),
			array('slug' => 'style-font',     'name' => __('Style Font', 'pds-blocks'),     'fontFamily' => 'var(--style-font)'),
		);
	}
endif;

/*====> Fill the Missing Presets <====*/
if (!function_exists('pds_theme_json_fill_presets')) :
	/**
	 * Return $theme_presets followed by each preset of $defaults whose slug the theme does not define.
	 * @since Phenix Blocks 2.0.0
	 * @return array|null null when nothing is missing
	*/
	function pds_theme_json_fill_presets($theme_presets, $defaults) {
		//====> Slugs the Theme Defines <====//
		$theme_presets = is_array($theme_presets) ? $theme_presets : array();
		$slugs         = array();
		foreach ($theme_presets as $preset) {
			if (isset($preset['slug'])) $slugs[$preset['slug']] = true;
		}
		//====> Append the Missing Defaults <====//
		$added = false;
		foreach ($defaults as $preset) {
			if (isset($slugs[$preset['slug']])) continue;
			$theme_presets[] = $preset;
			$added = true;
		}
		return $added ? $theme_presets : null;
	}
endif;

/*====> theme.json Filter <====*/
if (!function_exists('pds_theme_json_presets')) :
	/**
	 * Add the Phenix colour and font presets to the theme layer of theme.json (wp_theme_json_data_theme filter).
	 * @since Phenix Blocks 2.0.0
	 * @return WP_Theme_JSON_Data
	*/
	function pds_theme_json_presets($theme_json) {
		//====> Theme Data: raw theme.json, presets keyed by origin (settings.color.palette.theme) <====//
		$data     = $theme_json->get_data();
		$settings = array();

		//===> A preset list of one origin replaces the whole list, so the theme's own presets are sent back with the missing Phenix ones <===//
		$palette = pds_theme_json_fill_presets($data['settings']['color']['palette']['theme'] ?? array(), pds_theme_json_palette());
		if ($palette) $settings['color']['palette'] = $palette;

		$families = pds_theme_json_fill_presets($data['settings']['typography']['fontFamilies']['theme'] ?? array(), pds_theme_json_font_families());
		if ($families) $settings['typography']['fontFamilies'] = $families;

		//====> Nothing Missing <====//
		if (empty($settings)) return $theme_json;

		//====> Merge into the Theme Layer <====//
		return $theme_json->update_with(array(
			'version'  => $data['version'] ?? 3,
			'settings' => $settings,
		));
	}
endif;

/*====> Hooks <====*/
add_filter('wp_theme_json_data_theme', 'pds_theme_json_presets');
