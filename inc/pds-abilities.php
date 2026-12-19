<?php
/**
 * Phenix abilities (PB-557): what an AI agent can read and do on a Phenix site, registered with the WordPress
 * Abilities API (6.9+). The MCP Adapter plugin lists the public abilities to agents as MCP tools.
 *
 * Reading (editors and up): the blocks and their attributes, the patterns, the design tokens and the Data Manager items.
 * Checking: block markup against the Phenix attribute schema. Writing: a page, post or pattern from checked markup
 * (authors and up, by the post type's capabilities), and Data Manager post types, taxonomies and field groups (admins).
 * Abilities run through the REST API, which checks the cookie nonce or the application password before they run.
 *
 * @package Phenix Blocks
 * @since Phenix Blocks 1.9.0
 */

/**======> Reference By Comment <======
 * ===> 01 - Shared Settings
 * ===> 02 - Blocks and Patterns
 * ===> 03 - Design Tokens
 * ===> 04 - Markup Check
 * ===> 05 - Create Content
 * ===> 06 - Data Manager
 * ===> 07 - Registration
 * ===> 08 - Hooks
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

/*====> Shared Settings <====*/
if (!function_exists('pds_abilities_meta')) :
	/**
	 * The meta of a Phenix ability: shown in REST and MCP unless the pds_abilities_public filter returns false
	 * @since Phenix Blocks 1.9.0
	 * @return array
	*/
	function pds_abilities_meta($readonly, $destructive = false, $idempotent = false) {
		$public = (bool) apply_filters('pds_abilities_public', true);
		return array(
			'public'       => $public,
			'show_in_rest' => $public,
			'mcp'          => array('public' => $public),
			'annotations'  => array('readonly' => $readonly, 'destructive' => $destructive, 'idempotent' => $readonly || $idempotent),
		);
	}

	/**
	 * Permission of the reading abilities: anyone who can edit posts (the block editor reads the same data)
	 * @since Phenix Blocks 1.9.0
	 * @return bool
	*/
	function pds_abilities_can_read() { return current_user_can('edit_posts'); }

	/**
	 * Permission of the Data Manager abilities: the same as the Data Manager screen
	 * @since Phenix Blocks 1.9.0
	 * @return bool
	*/
	function pds_abilities_can_manage() { return current_user_can('manage_options'); }

	/**
	 * A list of strings from an ability input, each one sanitised
	 * @since Phenix Blocks 1.9.0
	 * @return array
	*/
	function pds_abilities_keys($list) {
		return array_values(array_filter(array_map('sanitize_key', (array) $list)));
	}
endif;

/*====> Blocks and Patterns <====*/
if (!function_exists('pds_abilities_list_blocks')) :
	/**
	 * The Phenix blocks with their attributes; with a block name, that block's attributes in full
	 * @since Phenix Blocks 1.9.0
	 * @return array|WP_Error
	*/
	function pds_abilities_list_blocks($input = array()) {
		$name   = isset($input['name']) ? sanitize_text_field($input['name']) : '';
		$schema = pds_abilities_block_schema();
		$blocks = array();

		//====> One Block: Its Attributes and the Phenix Schema of Each Option Group <====//
		if ($name !== '') {
			$block = WP_Block_Type_Registry::get_instance()->get_registered($name);
			if (!$block || !str_starts_with($name, 'phenix/')) return new WP_Error('pds_unknown_block', __('No Phenix block has this name.', 'pds-blocks'));
			return array(
				'name'        => $block->name,
				'title'       => $block->title,
				'description' => $block->description,
				'parent'      => $block->parent,
				'dynamic'     => $block->is_dynamic(),
				'attributes'  => $block->attributes,
				'schema'      => $schema['blocks'][$name] ?? array(),
			);
		}

		//====> All Blocks: Names and Attribute Names <====//
		foreach (WP_Block_Type_Registry::get_instance()->get_all_registered() as $block) {
			if (!str_starts_with($block->name, 'phenix/')) continue;
			$blocks[] = array(
				'name'        => $block->name,
				'title'       => $block->title,
				'description' => $block->description,
				'parent'      => $block->parent,
				'dynamic'     => $block->is_dynamic(),
				'attributes'  => array_keys((array) $block->attributes),
			);
		}

		return array('blocks' => $blocks);
	}
endif;

if (!function_exists('pds_abilities_list_patterns')) :
	/**
	 * The patterns built from Phenix blocks; with a pattern name, its markup with the patterns inside it expanded
	 * @since Phenix Blocks 1.9.0
	 * @return array|WP_Error
	*/
	function pds_abilities_list_patterns($input = array()) {
		$name     = isset($input['name']) ? sanitize_text_field($input['name']) : '';
		$registry = WP_Block_Patterns_Registry::get_instance();

		//====> One Pattern: Its Markup <====//
		if ($name !== '') {
			$content = pds_demo_pattern_content($name);
			if ($content === '') return new WP_Error('pds_unknown_pattern', __('No pattern has this name.', 'pds-blocks'));
			return array('name' => $name, 'content' => $content);
		}

		//====> All Patterns with Phenix Blocks <====//
		$patterns = array();
		foreach ($registry->get_all_registered() as $pattern) {
			if (empty($pattern['content']) || !str_contains($pattern['content'], '<!-- wp:phenix/')) continue;
			$patterns[] = array(
				'name'        => $pattern['name'],
				'title'       => $pattern['title'] ?? '',
				'description' => $pattern['description'] ?? '',
				'categories'  => $pattern['categories'] ?? array(),
			);
		}

		return array('patterns' => $patterns);
	}
endif;

/*====> Design Tokens <====*/
if (!function_exists('pds_abilities_design_tokens')) :
	/**
	 * The site's design tokens: colour presets, fonts and font sizes from theme.json and Global Styles, the Phenix
	 * breakpoints, spacing scale and icon font, and the site direction
	 * @since Phenix Blocks 1.9.0
	 * @return array
	*/
	function pds_abilities_design_tokens() {
		//====> Presets: the Theme Layer (with the Phenix Defaults, pds-theme-json.php) and Global Styles; the WordPress Defaults Only Without a Theme Layer <====//
		$preset = function ($path) {
			$value = wp_get_global_settings($path);
			if (!is_array($value) || !$value) return array();
			if (!isset($value['theme']) && !isset($value['custom']) && !isset($value['default'])) return $value;
			$merged = array();
			$origins = isset($value['theme']) ? array('theme', 'custom') : array('default', 'custom');
			foreach ($origins as $origin) {
				foreach ((array) ($value[$origin] ?? array()) as $item) { if (isset($item['slug'])) $merged[$item['slug']] = $item; }
			}
			return array_values($merged);
		};

		return array(
			'colors'       => $preset(array('color', 'palette')),
			'gradients'    => $preset(array('color', 'gradients')),
			'fonts'        => $preset(array('typography', 'fontFamilies')),
			'font_sizes'   => $preset(array('typography', 'fontSizes')),
			//===> src/sass/assets/mixin/_breakpoints.scss: a breakpoint class applies from its width up <===//
			'breakpoints'  => array('sm' => 500, 'md' => 768, 'lg' => 1200, 'xl' => 1400),
			'spacing'      => array(
				'scale'    => range(0, 100, 5),
				'unit'     => 'px',
				'classes'  => array('pd', 'pdt', 'pdb', 'pds', 'pde', 'pdx', 'pdy', 'mg', 'mt', 'mb', 'ms', 'me', 'mx', 'my'),
				'example'  => 'pdt-20 pdt-md-40',
			),
			'icon_font'    => get_option('pds_icon_font') ?: 'fa6',
			'direction'    => is_rtl() ? 'rtl' : 'ltr',
			'locale'       => get_locale(),
			'class_reference' => 'https://github.com/EngCode/phenix-blocks/blob/main/skills/phenix-blocks/references/classes.md',
		);
	}
endif;

/*====> Markup Check <====*/
if (!function_exists('pds_abilities_block_schema')) :
	/**
	 * The Phenix attribute schema (assets/json/block-schemas.json, built by npm run docs:ref) with its $ref links
	 * replaced by their definitions, as the WordPress schema validator does not follow $ref
	 * @since Phenix Blocks 1.9.0
	 * @return array
	*/
	function pds_abilities_block_schema() {
		static $schema = null;
		if ($schema !== null) return $schema;

		$file   = PDS_BLOCKS_PATH . 'assets/json/block-schemas.json';
		$data   = file_exists($file) ? json_decode((string) file_get_contents($file), true) : null;
		$schema = is_array($data) ? $data : array('definitions' => array(), 'blocks' => array());

		//====> Replace Each $ref with Its Definition <====//
		$resolve = function ($node) use (&$resolve, $schema) {
			if (!is_array($node)) return $node;
			if (isset($node['$ref']) && is_string($node['$ref'])) {
				$key = str_replace('#/definitions/', '', $node['$ref']);
				return $resolve($schema['definitions'][$key] ?? array());
			}
			return array_map($resolve, $node);
		};
		$schema['blocks'] = $resolve($schema['blocks'] ?? array());
		return $schema;
	}
endif;

if (!function_exists('pds_abilities_check_markup')) :
	/**
	 * Check saved block markup: every block comment closed in order, valid attribute JSON, Phenix blocks that exist,
	 * and Phenix attributes that match the attribute schema. The HTML each static block saves is checked only in the
	 * editor (npm run blocks:validate, or the skill's check.mjs).
	 * @since Phenix Blocks 1.9.0
	 * @return array
	*/
	function pds_abilities_check_markup($content) {
		$errors   = array();
		$warnings = array();
		$stack    = array();
		$count    = 0;
		$registry = WP_Block_Type_Registry::get_instance();
		$schema   = pds_abilities_block_schema();

		//====> Every Block Comment, in Order <====//
		preg_match_all('/<!--\s+(\/)?wp:([a-z][a-z0-9_-]*(?:\/[a-z][a-z0-9_-]*)?)(?:\s+(\{.*?\}))?\s+(\/)?-->/s', (string) $content, $comments, PREG_SET_ORDER);
		foreach ($comments as $comment) {
			$closer = $comment[1] === '/';
			$name   = str_contains($comment[2], '/') ? $comment[2] : 'core/' . $comment[2];

			//===> A Closer Must Close the Last Open Block <===//
			if ($closer) {
				$open = array_pop($stack);
				/* translators: 1: closing block name, 2: open block name */
				if ($open !== $name) $errors[] = sprintf(__('%1$s is closed where %2$s is still open.', 'pds-blocks'), $name, $open ?: __('no block', 'pds-blocks'));
				continue;
			}

			$count++;
			if (empty($comment[4])) $stack[] = $name;

			//===> Attributes: Valid JSON <===//
			$attributes = array();
			if (!empty($comment[3])) {
				$attributes = json_decode($comment[3], true);
				/* translators: %s: block name */
				if (!is_array($attributes)) { $errors[] = sprintf(__('%s: the attributes are not valid JSON.', 'pds-blocks'), $name); continue; }
			}

			//===> The Block Exists <===//
			$block = $registry->get_registered($name);
			if (!$block) {
				/* translators: %s: block name */
				$message = sprintf(__('%s is not a registered block.', 'pds-blocks'), $name);
				if (str_starts_with($name, 'phenix/')) $errors[] = $message; else $warnings[] = $message;
				continue;
			}

			//===> Phenix Attributes Match the Schema <===//
			if (!str_starts_with($name, 'phenix/') || empty($schema['blocks'][$name])) continue;
			$valid = rest_validate_value_from_schema($attributes, array('type' => 'object', 'properties' => $schema['blocks'][$name]), $name);
			if (is_wp_error($valid)) foreach ($valid->get_error_messages() as $message) $errors[] = $message;

			//===> Attributes the Block Does Not Have (stored, but nothing reads them) <===//
			$known = array_merge(array_keys((array) $block->attributes), array('className', 'anchor', 'lock', 'metadata', 'align', 'style'));
			foreach (array_diff(array_keys($attributes), $known) as $unknown) {
				/* translators: 1: block name, 2: attribute name */
				$warnings[] = sprintf(__('%1$s has no attribute named %2$s.', 'pds-blocks'), $name, $unknown);
			}
		}

		//====> Blocks Left Open <====//
		/* translators: %s: block name */
		foreach ($stack as $open) $errors[] = sprintf(__('%s is never closed.', 'pds-blocks'), $open);

		return array(
			'valid'    => !$errors,
			'blocks'   => $count,
			'errors'   => array_values(array_unique($errors)),
			'warnings' => array_values(array_unique($warnings)),
			'checks'   => __('Block comments, attribute JSON, block names and the Phenix attribute schema. The HTML of static blocks is checked only in the editor or with the phenix-blocks skill (scripts/check.mjs).', 'pds-blocks'),
		);
	}
endif;

/*====> Create Content <====*/
if (!function_exists('pds_abilities_content_can')) :
	/**
	 * Permission of the Create Content ability: the post type's create capability, and its publish capability for a published post
	 * @since Phenix Blocks 1.9.0
	 * @return bool
	*/
	function pds_abilities_content_can($input = array()) {
		$type = get_post_type_object(sanitize_key($input['post_type'] ?? 'page'));
		if (!$type || !$type->show_in_rest) return false;
		if (!current_user_can($type->cap->create_posts)) return false;
		if (in_array($input['status'] ?? 'draft', array('publish', 'private'), true)) return current_user_can($type->cap->publish_posts);
		return true;
	}
endif;

if (!function_exists('pds_abilities_create_content')) :
	/**
	 * Create a page, post or pattern (post type wp_block) from patterns and block markup, after the markup check
	 * @since Phenix Blocks 1.9.0
	 * @return array|WP_Error
	*/
	function pds_abilities_create_content($input = array()) {
		$post_type = sanitize_key($input['post_type'] ?? 'page');
		$status    = sanitize_key($input['status'] ?? 'draft');
		$content   = '';

		//====> Content: the Patterns in Order, Then the Markup <====//
		foreach ((array) ($input['patterns'] ?? array()) as $pattern) {
			$markup = pds_demo_pattern_content(sanitize_text_field($pattern));
			/* translators: %s: pattern name */
			if ($markup === '') return new WP_Error('pds_unknown_pattern', sprintf(__('No pattern has the name %s.', 'pds-blocks'), $pattern));
			$content .= $markup . "\n\n";
		}
		$content .= (string) ($input['content'] ?? '');
		if (trim($content) === '') return new WP_Error('pds_empty_content', __('Give the patterns or the markup of the content.', 'pds-blocks'));

		//====> Check the Markup Before Saving <====//
		$check = pds_abilities_check_markup($content);
		if (!$check['valid']) return new WP_Error('pds_invalid_markup', __('The markup has errors; nothing was saved.', 'pds-blocks'), $check);

		//====> Save: wp_insert_post() unslashes, and filters the content for users without unfiltered_html <====//
		$post_id = wp_insert_post(wp_slash(array(
			'post_type'    => $post_type,
			'post_status'  => $status,
			'post_title'   => sanitize_text_field($input['title'] ?? ''),
			'post_content' => $content,
		)), true);
		if (is_wp_error($post_id)) return $post_id;

		//===> Patterns Are Unsynced Unless Asked <===//
		if ($post_type === 'wp_block' && empty($input['synced'])) update_post_meta($post_id, 'wp_pattern_sync_status', 'unsynced');

		return array(
			'id'       => $post_id,
			'status'   => get_post_status($post_id),
			'edit_url' => get_edit_post_link($post_id, 'raw'),
			'url'      => $post_type === 'wp_block' ? '' : get_permalink($post_id),
			'warnings' => $check['warnings'],
		);
	}
endif;

/*====> Data Manager <====*/
if (!function_exists('pds_abilities_list_data')) :
	/**
	 * The Data Manager items: post types, taxonomies and field groups, with the names an agent needs to use them
	 * @since Phenix Blocks 1.9.0
	 * @return array
	*/
	function pds_abilities_list_data() {
		$items = function ($option, $fields) {
			$list = array();
			foreach ((array) get_option($option, array()) as $item) {
				$item = (array) $item;
				$row  = array();
				foreach ($fields as $key) $row[$key] = $item[$key] ?? null;
				$list[] = $row;
			}
			return $list;
		};

		//====> Field Groups: Field Names and Types Only <====//
		$groups = $items('pds_metabox', array('name', 'label', 'enable', 'datatype', 'post_types', 'taxonomies', 'position', 'fields'));
		foreach ($groups as &$group) {
			$group['fields'] = array_map(function ($field) {
				$field = (array) $field;
				return array('name' => $field['name'] ?? '', 'label' => $field['label'] ?? '', 'type' => $field['type'] ?? 'text');
			}, (array) $group['fields']);
		}
		unset($group);

		return array(
			'post_types'   => $items('pds_types', array('name', 'label', 'enable', 'taxonomies', 'supports', 'has_archive')),
			'taxonomies'   => $items('pds_taxonomies', array('name', 'label', 'enable', 'post_types', 'hierarchical')),
			'field_groups' => $groups,
		);
	}
endif;

if (!function_exists('pds_abilities_add_item')) :
	/**
	 * Add an item to a Data Manager option (pds_types, pds_taxonomies or pds_metabox); a name already in use is refused
	 * @since Phenix Blocks 1.9.0
	 * @return array|WP_Error
	*/
	function pds_abilities_add_item($option, $item, $taken = false) {
		$items = (array) get_option($option, array());
		foreach ($items as $existing) {
			if ((((array) $existing)['name'] ?? '') === $item['name']) $taken = true;
		}
		/* translators: %s: item name */
		if ($taken) return new WP_Error('pds_name_taken', sprintf(__('The name %s is already in use.', 'pds-blocks'), $item['name']));

		//====> Saved Like the Data Manager Screen; the Item Registers on the Next Request <====//
		$items[] = $item;
		update_option($option, $items);
		return array('name' => $item['name'], 'saved' => true, 'note' => __('Registered on the next request. Edit it in Phenix Blocks → Data Manager.', 'pds-blocks'));
	}
endif;

if (!function_exists('pds_abilities_create_post_type')) :
	/**
	 * Add a Data Manager post type
	 * @since Phenix Blocks 1.9.0
	 * @return array|WP_Error
	*/
	function pds_abilities_create_post_type($input = array()) {
		$name = sanitize_key($input['name'] ?? '');
		return pds_abilities_add_item('pds_types', array(
			'enable'         => true,
			'name'           => $name,
			'label'          => sanitize_text_field($input['label'] ?? ''),
			'label-singular' => sanitize_text_field($input['label_singular'] ?? ''),
			'menu_icon'      => sanitize_key($input['menu_icon'] ?? 'category'),
			'supports'       => pds_abilities_keys($input['supports'] ?? array('title', 'editor', 'thumbnail', 'excerpt')),
			'taxonomies'     => pds_abilities_keys($input['taxonomies'] ?? array()),
			'public'         => (bool) ($input['public'] ?? true),
			'has_archive'    => (bool) ($input['has_archive'] ?? true),
			'hierarchical'   => (bool) ($input['hierarchical'] ?? false),
		), post_type_exists($name));
	}
endif;

if (!function_exists('pds_abilities_create_taxonomy')) :
	/**
	 * Add a Data Manager taxonomy
	 * @since Phenix Blocks 1.9.0
	 * @return array|WP_Error
	*/
	function pds_abilities_create_taxonomy($input = array()) {
		$name = sanitize_key($input['name'] ?? '');
		return pds_abilities_add_item('pds_taxonomies', array(
			'enable'         => true,
			'name'           => $name,
			'label'          => sanitize_text_field($input['label'] ?? ''),
			'label-singular' => sanitize_text_field($input['label_singular'] ?? ''),
			'post_types'     => pds_abilities_keys($input['post_types'] ?? array()),
			'public'         => (bool) ($input['public'] ?? true),
			'hierarchical'   => (bool) ($input['hierarchical'] ?? true),
		), taxonomy_exists($name));
	}
endif;

if (!function_exists('pds_abilities_create_field_group')) :
	/**
	 * Add a Data Manager field group, shown on posts of the post types and on terms of the taxonomies it names
	 * @since Phenix Blocks 1.9.0
	 * @return array|WP_Error
	*/
	function pds_abilities_create_field_group($input = array()) {
		$post_types = pds_abilities_keys($input['post_types'] ?? array());
		$taxonomies = pds_abilities_keys($input['taxonomies'] ?? array());
		$fields     = array();

		//====> Fields: Unique Names, Plain Settings <====//
		foreach ((array) ($input['fields'] ?? array()) as $field) {
			$name = sanitize_key($field['name'] ?? '');
			/* translators: %s: field name */
			if ($name === '' || $name[0] === '_' || isset($fields[$name])) return new WP_Error('pds_field_name', sprintf(__('The field name %s is empty, starts with _ or is used twice.', 'pds-blocks'), $name));
			$fields[$name] = array(
				'name'        => $name,
				'label'       => sanitize_text_field($field['label'] ?? $name),
				'type'        => sanitize_key($field['type'] ?? 'text'),
				'placeholder' => sanitize_text_field($field['placeholder'] ?? ''),
				'default'     => sanitize_text_field($field['default'] ?? ''),
				'help'        => sanitize_text_field($field['help'] ?? ''),
				'required'    => !empty($field['required']),
				'options'     => array_map(function ($option) {
					return array('value' => sanitize_text_field($option['value'] ?? ''), 'label' => sanitize_text_field($option['label'] ?? ''));
				}, (array) ($field['options'] ?? array())),
			);
		}
		if (!$fields) return new WP_Error('pds_no_fields', __('A field group needs at least one field.', 'pds-blocks'));

		return pds_abilities_add_item('pds_metabox', array(
			'enable'     => true,
			'name'       => sanitize_key($input['name'] ?? ''),
			'label'      => sanitize_text_field($input['label'] ?? ''),
			'datatype'   => array_values(array_filter(array($post_types ? 'post_types' : '', $taxonomies ? 'taxonomies' : ''))),
			'post_types' => $post_types,
			'taxonomies' => $taxonomies,
			'position'   => sanitize_key($input['position'] ?? 'side'),
			'fields'     => array_values($fields),
		));
	}
endif;

/*====> Registration <====*/
if (!function_exists('pds_abilities_register_category')) :
	/**
	 * Register the Phenix Blocks ability category
	 * @since Phenix Blocks 1.9.0
	 * @return void
	*/
	function pds_abilities_register_category() {
		wp_register_ability_category('phenix-blocks', array(
			'label'       => __('Phenix Blocks', 'pds-blocks'),
			'description' => __('Build pages with the Phenix blocks and design system, and add post types, taxonomies and custom fields.', 'pds-blocks'),
		));
	}
endif;

if (!function_exists('pds_abilities_schemas')) :
	/**
	 * The input schemas of the Phenix abilities, by ability name
	 * @since Phenix Blocks 1.9.0
	 * @return array
	*/
	function pds_abilities_schemas() {
		$names  = array('type' => 'array', 'items' => array('type' => 'string', 'pattern' => '^[a-z0-9_-]+$'));
		$string = array('type' => 'string');
		$field_types = array('text', 'textarea', 'number', 'email', 'url', 'date', 'time', 'color', 'select', 'multi-select', 'option-radio', 'option-checkbox', 'option-switch', 'media-file');

		return array(
			'list-blocks'   => array('type' => 'object', 'default' => array(), 'properties' => array(
				'name' => array('type' => 'string', 'description' => __('A block name such as phenix/container, for its attributes in full. Leave it out to list every Phenix block.', 'pds-blocks')),
			)),
			'list-patterns' => array('type' => 'object', 'default' => array(), 'properties' => array(
				'name' => array('type' => 'string', 'description' => __('A pattern name such as pds-blocks/cta-band, for its markup. Leave it out to list the patterns.', 'pds-blocks')),
			)),
			'check-markup'  => array('type' => 'object', 'required' => array('content'), 'properties' => array(
				'content' => array('type' => 'string', 'description' => __('Saved block markup (post content).', 'pds-blocks')),
			)),
			'create-content' => array('type' => 'object', 'required' => array('title'), 'properties' => array(
				'title'     => $string,
				'post_type' => array('type' => 'string', 'default' => 'page', 'description' => __('page, post, a custom post type, or wp_block for a pattern.', 'pds-blocks')),
				'status'    => array('type' => 'string', 'enum' => array('draft', 'pending', 'publish', 'private'), 'default' => 'draft'),
				'patterns'  => array('type' => 'array', 'items' => $string, 'description' => __('Pattern names whose markup starts the content, in order (see list-patterns).', 'pds-blocks')),
				'content'   => array('type' => 'string', 'description' => __('Block markup added after the patterns.', 'pds-blocks')),
				'synced'    => array('type' => 'boolean', 'default' => false, 'description' => __('For wp_block only: a synced pattern.', 'pds-blocks')),
			)),
			'create-post-type' => array('type' => 'object', 'required' => array('name', 'label'), 'properties' => array(
				'name'           => array('type' => 'string', 'pattern' => '^[a-z0-9_-]{1,20}$'),
				'label'          => $string,
				'label_singular' => $string,
				'menu_icon'      => array('type' => 'string', 'description' => __('A Dashicons name without the dashicons- prefix.', 'pds-blocks')),
				'supports'       => $names,
				'taxonomies'     => $names,
				'public'         => array('type' => 'boolean'),
				'has_archive'    => array('type' => 'boolean'),
				'hierarchical'   => array('type' => 'boolean'),
			)),
			'create-taxonomy' => array('type' => 'object', 'required' => array('name', 'label'), 'properties' => array(
				'name'           => array('type' => 'string', 'pattern' => '^[a-z0-9_-]{1,32}$'),
				'label'          => $string,
				'label_singular' => $string,
				'post_types'     => $names,
				'public'         => array('type' => 'boolean'),
				'hierarchical'   => array('type' => 'boolean'),
			)),
			'create-field-group' => array('type' => 'object', 'required' => array('name', 'label', 'fields'), 'properties' => array(
				'name'       => array('type' => 'string', 'pattern' => '^[a-z0-9_-]{1,40}$'),
				'label'      => $string,
				'post_types' => $names,
				'taxonomies' => $names,
				'position'   => array('type' => 'string', 'enum' => array('side', 'normal', 'advanced')),
				'fields'     => array('type' => 'array', 'minItems' => 1, 'items' => array('type' => 'object', 'required' => array('name', 'type'), 'properties' => array(
					'name'        => array('type' => 'string', 'pattern' => '^[a-z0-9-][a-z0-9_-]*$'),
					'label'       => $string,
					'type'        => array('type' => 'string', 'enum' => $field_types),
					'placeholder' => $string,
					'default'     => $string,
					'help'        => $string,
					'required'    => array('type' => 'boolean'),
					'options'     => array('type' => 'array', 'items' => array('type' => 'object', 'properties' => array('value' => $string, 'label' => $string))),
				))),
			)),
		);
	}
endif;

if (!function_exists('pds_abilities_register')) :
	/**
	 * Register the Phenix abilities
	 * @since Phenix Blocks 1.9.0
	 * @return void
	*/
	function pds_abilities_register() {
		$schemas = pds_abilities_schemas();

		//====> Name => Label, Description, Callback, Permission, Read Only (Check Markup changes nothing, but is not marked read only: REST runs read-only abilities by GET, too short for page markup) <====//
		$abilities = array(
			'list-blocks'    => array(__('List Phenix blocks', 'pds-blocks'), __('Lists the Phenix blocks (phenix/*) with their attribute names, or one block with its attributes, defaults and the Phenix attribute schema. Read it before writing block markup.', 'pds-blocks'), 'pds_abilities_list_blocks', 'pds_abilities_can_read', true),
			'list-patterns'  => array(__('List Phenix patterns', 'pds-blocks'), __('Lists the block patterns built from Phenix blocks, or returns one pattern\'s markup. Pattern markup is valid in the editor, so start pages from patterns.', 'pds-blocks'), 'pds_abilities_list_patterns', 'pds_abilities_can_read', true),
			'get-design-tokens' => array(__('Get design tokens', 'pds-blocks'), __('Returns the site\'s colour presets, fonts, font sizes, the Phenix breakpoints and spacing scale, the icon font and the site direction (LTR or RTL).', 'pds-blocks'), 'pds_abilities_design_tokens', 'pds_abilities_can_read', true),
			'check-markup'   => array(__('Check block markup', 'pds-blocks'), __('Checks block markup before it is saved: block comments closed in order, attribute JSON, block names, and Phenix attributes against the attribute schema. Returns errors and warnings.', 'pds-blocks'), 'pds_abilities_check_markup_input', 'pds_abilities_can_read', false),
			'list-data'      => array(__('List Data Manager items', 'pds-blocks'), __('Lists the post types, taxonomies and custom field groups added in the Phenix Data Manager.', 'pds-blocks'), 'pds_abilities_list_data', 'pds_abilities_can_read', true),
			'create-content' => array(__('Create a page or pattern', 'pds-blocks'), __('Creates a page, post, custom post or pattern (post type wp_block) from pattern names and block markup. The markup is checked first; with errors nothing is saved. Saves a draft unless a status is given.', 'pds-blocks'), 'pds_abilities_create_content', 'pds_abilities_content_can', false),
			'create-post-type' => array(__('Create a post type', 'pds-blocks'), __('Adds a post type to the Phenix Data Manager. It is registered on the next request.', 'pds-blocks'), 'pds_abilities_create_post_type', 'pds_abilities_can_manage', false),
			'create-taxonomy'  => array(__('Create a taxonomy', 'pds-blocks'), __('Adds a taxonomy to the Phenix Data Manager for the given post types. It is registered on the next request.', 'pds-blocks'), 'pds_abilities_create_taxonomy', 'pds_abilities_can_manage', false),
			'create-field-group' => array(__('Create a custom field group', 'pds-blocks'), __('Adds a group of custom fields to the Phenix Data Manager, shown on the given post types and taxonomies. The values show in the REST API and in Dynamic Values.', 'pds-blocks'), 'pds_abilities_create_field_group', 'pds_abilities_can_manage', false),
		);

		//====> Register Each Ability <====//
		foreach ($abilities as $name => $ability) {
			$args = array(
				'label'               => $ability[0],
				'description'         => $ability[1],
				'category'            => 'phenix-blocks',
				'execute_callback'    => $ability[2],
				'permission_callback' => $ability[3],
				'meta'                => pds_abilities_meta($ability[4], false, $name === 'check-markup'),
			);
			if (isset($schemas[$name])) $args['input_schema'] = $schemas[$name];
			wp_register_ability('pds-blocks/' . $name, $args);
		}
	}

	/**
	 * Check Markup ability: the markup check with the ability's input
	 * @since Phenix Blocks 1.9.0
	 * @return array
	*/
	function pds_abilities_check_markup_input($input = array()) {
		return pds_abilities_check_markup($input['content'] ?? '');
	}
endif;

/*====> Hooks: these actions run only where WordPress has the Abilities API (6.9+) <====*/
add_action('wp_abilities_api_categories_init', 'pds_abilities_register_category');
add_action('wp_abilities_api_init', 'pds_abilities_register');
