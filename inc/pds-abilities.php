<?php
/**
 * Phenix abilities (PB-557): what an AI agent can read and do on a Phenix site, registered with the WordPress
 * Abilities API (6.9+). The MCP Adapter plugin lists the public abilities to agents as MCP tools.
 *
 * Reading (editors and up): the blocks and their attributes, the patterns, the design tokens and the Data Manager items.
 * Checking: block markup against the Phenix attribute schema. Writing: a page, post or pattern from checked markup, and
 * updating or trashing it (by the post type's capabilities); Data Manager post types, taxonomies and field groups and the
 * site settings (admins); menus and theme templates (edit_theme_options); images from a URL (upload_files).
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
 * ===> 06 - Edit Content
 * ===> 07 - Data Manager
 * ===> 08 - Site Settings and Menus
 * ===> 09 - Theme Templates
 * ===> 10 - Media
 * ===> 11 - Registration
 * ===> 12 - Hooks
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
	 * Permission of the menu and template abilities: the same as Appearance → Menus and the Site Editor
	 * @since Phenix Blocks 1.9.0
	 * @return bool
	*/
	function pds_abilities_can_theme() { return current_user_can('edit_theme_options'); }

	/**
	 * Permission of Upload Media: the same as the media library
	 * @since Phenix Blocks 1.9.0
	 * @return bool
	*/
	function pds_abilities_can_upload() { return current_user_can('upload_files'); }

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

if (!function_exists('pds_abilities_build_content')) :
	/**
	 * The content of a create or update: the patterns in order, then the markup, checked before anything is saved
	 * @since Phenix Blocks 1.9.0
	 * @return array|WP_Error content and check result
	*/
	function pds_abilities_build_content($input) {
		$content = '';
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
		return array('content' => $content, 'check' => $check);
	}

	/**
	 * Check the template and the custom field values of a create or update before saving
	 * @since Phenix Blocks 1.9.0
	 * @return true|WP_Error
	*/
	function pds_abilities_check_extras($post_type, $input, $post_id = 0) {
		//====> Template: One of the Theme's Templates for This Post Type <====//
		if (!empty($input['template']) && !isset(pds_abilities_post_templates($post_type)[$input['template']])) {
			/* translators: %s: template slug */
			return new WP_Error('pds_unknown_template', sprintf(__('The theme has no template %s for this post type (see list-templates).', 'pds-blocks'), $input['template']));
		}

		//====> Fields: Registered and Shown in REST (the Data Manager registers its fields this way) <====//
		$keys = get_registered_meta_keys('post', $post_type);
		foreach (array_keys((array) ($input['fields'] ?? array())) as $key) {
			/* translators: %s: field name */
			if (empty($keys[$key]['show_in_rest']) || is_protected_meta($key, 'post')) return new WP_Error('pds_unknown_field', sprintf(__('%s is not a custom field of this post type (see list-data).', 'pds-blocks'), $key));
			//===> The Field's Own Permission (auth_callback), when the post exists already <===//
			/* translators: %s: field name */
			if ($post_id && !current_user_can('edit_post_meta', $post_id, $key)) return new WP_Error('pds_forbidden_field', sprintf(__('You are not allowed to edit the custom field %s of this post.', 'pds-blocks'), $key));
		}
		return true;
	}

	/**
	 * Save the template and the custom field values of a post; update_post_meta() runs each field's sanitize callback.
	 * A field the user is not allowed to edit is not saved.
	 * @since Phenix Blocks 1.9.0
	 * @return array warnings, one for each field left out
	*/
	function pds_abilities_save_extras($post_id, $input) {
		if (isset($input['template'])) update_post_meta($post_id, '_wp_page_template', sanitize_text_field($input['template']));
		$warnings = array();
		foreach ((array) ($input['fields'] ?? array()) as $key => $value) {
			if (!current_user_can('edit_post_meta', $post_id, $key)) {
				/* translators: %s: field name */
				$warnings[] = sprintf(__('The custom field %s was not saved: you are not allowed to edit it.', 'pds-blocks'), $key);
				continue;
			}
			update_post_meta($post_id, $key, wp_slash($value));
		}
		return $warnings;
	}

	/**
	 * The templates a post of this type can use: slug => title (empty slug is the default template)
	 * @since Phenix Blocks 1.9.0
	 * @return array
	*/
	function pds_abilities_post_templates($post_type) {
		$templates = array('' => __('Default template', 'pds-blocks'));
		foreach (wp_get_theme()->get_page_templates(null, $post_type) as $slug => $title) $templates[$slug] = $title;
		if (function_exists('get_block_templates')) {
			foreach (get_block_templates(array('post_type' => $post_type), 'wp_template') as $template) {
				if (!empty($template->is_custom)) $templates[$template->slug] = $template->title;
			}
		}
		return $templates;
	}

	/**
	 * What an agent gets back after saving a post
	 * @since Phenix Blocks 1.9.0
	 * @return array
	*/
	function pds_abilities_post_result($post_id, $warnings = array()) {
		return array(
			'id'       => $post_id,
			'status'   => get_post_status($post_id),
			'edit_url' => get_edit_post_link($post_id, 'raw'),
			'url'      => get_post_type($post_id) === 'wp_block' ? '' : get_permalink($post_id),
			'warnings' => $warnings,
		);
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
		$built     = pds_abilities_build_content($input);
		if (is_wp_error($built)) return $built;
		$extras = pds_abilities_check_extras($post_type, $input);
		if (is_wp_error($extras)) return $extras;

		//====> Save: wp_insert_post() unslashes, and filters the content for users without unfiltered_html <====//
		$post_id = wp_insert_post(wp_slash(array(
			'post_type'    => $post_type,
			'post_status'  => sanitize_key($input['status'] ?? 'draft'),
			'post_title'   => sanitize_text_field($input['title'] ?? ''),
			'post_excerpt' => sanitize_textarea_field($input['excerpt'] ?? ''),
			'post_parent'  => absint($input['parent'] ?? 0),
			'post_content' => $built['content'],
		)), true);
		if (is_wp_error($post_id)) return $post_id;

		//===> Patterns Are Unsynced Unless Asked <===//
		if ($post_type === 'wp_block' && empty($input['synced'])) update_post_meta($post_id, 'wp_pattern_sync_status', 'unsynced');
		if (!empty($input['featured_image'])) set_post_thumbnail($post_id, absint($input['featured_image']));
		$denied = pds_abilities_save_extras($post_id, $input);

		return pds_abilities_post_result($post_id, array_merge($built['check']['warnings'], $denied));
	}
endif;

/*====> Edit Content <====*/
if (!function_exists('pds_abilities_list_content')) :
	/**
	 * The posts of a post type the user can edit; with an id, that post's markup, template and custom field values
	 * @since Phenix Blocks 1.9.0
	 * @return array|WP_Error
	*/
	function pds_abilities_list_content($input = array()) {
		//====> One Post <====//
		if (!empty($input['id'])) {
			$post = get_post(absint($input['id']));
			if (!$post || !current_user_can('edit_post', $post->ID)) return new WP_Error('pds_unknown_post', __('No post with this id, or you cannot edit it.', 'pds-blocks'));
			$fields = array();
			foreach (get_registered_meta_keys('post', $post->post_type) as $key => $args) {
				if (!empty($args['show_in_rest']) && !is_protected_meta($key, 'post')) $fields[$key] = get_post_meta($post->ID, $key, true);
			}
			return array(
				'id'       => $post->ID,
				'title'    => $post->post_title,
				'type'     => $post->post_type,
				'status'   => $post->post_status,
				'parent'   => $post->post_parent,
				'template' => (string) get_post_meta($post->ID, '_wp_page_template', true),
				'url'      => get_permalink($post),
				'content'  => $post->post_content,
				'fields'   => $fields,
			);
		}

		//====> The Posts of a Type, Newest First <====//
		$type = get_post_type_object(sanitize_key($input['post_type'] ?? 'page'));
		if (!$type || !$type->show_in_rest) return new WP_Error('pds_unknown_type', __('No post type with this name is shown in REST.', 'pds-blocks'));
		$posts = get_posts(array(
			'post_type'      => $type->name,
			'post_status'    => array('publish', 'draft', 'pending', 'private', 'future'),
			'posts_per_page' => min(100, absint($input['per_page'] ?? 50) ?: 50),
			's'              => sanitize_text_field($input['search'] ?? ''),
			'perm'           => 'editable',
		));
		return array('posts' => array_map(function ($post) {
			return array('id' => $post->ID, 'title' => $post->post_title, 'status' => $post->post_status, 'parent' => $post->post_parent, 'url' => get_permalink($post), 'template' => (string) get_post_meta($post->ID, '_wp_page_template', true));
		}, $posts));
	}
endif;

if (!function_exists('pds_abilities_edit_can')) :
	/**
	 * Permission of Update Content: edit the post, and publish it when the status asks for it
	 * @since Phenix Blocks 1.9.0
	 * @return bool
	*/
	function pds_abilities_edit_can($input = array()) {
		$post = get_post(absint($input['id'] ?? 0));
		if (!$post || !current_user_can('edit_post', $post->ID)) return false;
		if (in_array($input['status'] ?? '', array('publish', 'private'), true)) return current_user_can(get_post_type_object($post->post_type)->cap->publish_posts);
		return true;
	}

	/**
	 * Permission of Trash Content: delete the post
	 * @since Phenix Blocks 1.9.0
	 * @return bool
	*/
	function pds_abilities_trash_can($input = array()) {
		$post = get_post(absint($input['id'] ?? 0));
		return $post && current_user_can('delete_post', $post->ID);
	}
endif;

if (!function_exists('pds_abilities_update_content')) :
	/**
	 * Update a post: title, status, excerpt, parent, template, featured image, custom fields, and its content
	 * (replaced by the patterns and markup given, after the markup check)
	 * @since Phenix Blocks 1.9.0
	 * @return array|WP_Error
	*/
	function pds_abilities_update_content($input = array()) {
		$post     = get_post(absint($input['id'] ?? 0));
		$update   = array('ID' => $post->ID);
		$warnings = array();

		//====> New Content Only When Patterns or Markup Are Given <====//
		if (!empty($input['patterns']) || isset($input['content'])) {
			$built = pds_abilities_build_content($input);
			if (is_wp_error($built)) return $built;
			$update['post_content'] = $built['content'];
			$warnings = $built['check']['warnings'];
		}
		$extras = pds_abilities_check_extras($post->post_type, $input, $post->ID);
		if (is_wp_error($extras)) return $extras;

		//====> The Other Fields Given <====//
		if (isset($input['title']))   $update['post_title']   = sanitize_text_field($input['title']);
		if (isset($input['status']))  $update['post_status']  = sanitize_key($input['status']);
		if (isset($input['excerpt'])) $update['post_excerpt'] = sanitize_textarea_field($input['excerpt']);
		if (isset($input['parent']))  $update['post_parent']  = absint($input['parent']);

		$post_id = wp_update_post(wp_slash($update), true);
		if (is_wp_error($post_id)) return $post_id;
		if (isset($input['featured_image'])) absint($input['featured_image']) ? set_post_thumbnail($post_id, absint($input['featured_image'])) : delete_post_thumbnail($post_id);
		$denied = pds_abilities_save_extras($post_id, $input);

		return pds_abilities_post_result($post_id, array_merge($warnings, $denied));
	}
endif;

if (!function_exists('pds_abilities_trash_content')) :
	/**
	 * Move a post to the trash; it can be restored from the Trash screen for 30 days
	 * @since Phenix Blocks 1.9.0
	 * @return array|WP_Error
	*/
	function pds_abilities_trash_content($input = array()) {
		$post = wp_trash_post(absint($input['id'] ?? 0));
		if (!$post) return new WP_Error('pds_trash_failed', __('The post could not be moved to the trash.', 'pds-blocks'));
		return array('id' => $post->ID, 'status' => 'trash');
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

/*====> Site Settings and Menus <====*/
if (!function_exists('pds_abilities_get_site')) :
	/**
	 * The site an agent builds on: title, front page, permalinks, logo, theme, menus and menu locations,
	 * and the Phenix Navigation blocks in the theme's template parts with the menu each one shows
	 * @since Phenix Blocks 1.9.0
	 * @return array
	*/
	function pds_abilities_get_site() {
		$theme     = wp_get_theme();
		$locations = get_nav_menu_locations();

		//====> Navigation Blocks in the Template Parts: menu_id is a menu location, or else a menu name or slug <====//
		$navigation = array();
		if (function_exists('get_block_templates')) {
			foreach (get_block_templates(array(), 'wp_template_part') as $part) {
				if (!preg_match_all('/<!-- wp:phenix\/navigation (\{.*?\}) \/?-->/', (string) $part->content, $found)) continue;
				foreach ($found[1] as $json) {
					$attributes   = (array) json_decode($json, true);
					$navigation[] = array('part' => $part->slug, 'menu_id' => $attributes['menu_id'] ?? '', 'menu_type' => $attributes['menu_type'] ?? 'menu');
				}
			}
		}

		return array(
			'title'          => get_bloginfo('name'),
			'tagline'        => get_bloginfo('description'),
			'url'            => home_url('/'),
			'language'       => get_locale(),
			'direction'      => is_rtl() ? 'rtl' : 'ltr',
			'show_on_front'  => get_option('show_on_front'),
			'front_page'     => (int) get_option('page_on_front'),
			'posts_page'     => (int) get_option('page_for_posts'),
			'permalinks'     => (string) get_option('permalink_structure'),
			'logo'           => (int) get_theme_mod('custom_logo', get_option('site_logo', 0)),
			'site_icon'      => (int) get_option('site_icon'),
			'theme'          => array('name' => $theme->get('Name'), 'stylesheet' => $theme->get_stylesheet(), 'block_theme' => wp_is_block_theme()),
			'menus'          => array_map(function ($menu) { return array('id' => $menu->term_id, 'name' => $menu->name, 'slug' => $menu->slug, 'items' => $menu->count); }, wp_get_nav_menus()),
			'menu_locations' => array_map(function ($title, $name) use ($locations) { return array('name' => $name, 'title' => $title, 'menu' => (int) ($locations[$name] ?? 0)); }, get_registered_nav_menus(), array_keys(get_registered_nav_menus())),
			'navigation'     => $navigation,
		);
	}
endif;

if (!function_exists('pds_abilities_update_site')) :
	/**
	 * Update the site settings an agent needs to finish a site: title, tagline, front page, posts page,
	 * permalinks, logo and site icon. Only the settings given change.
	 * @since Phenix Blocks 1.9.0
	 * @return array|WP_Error
	*/
	function pds_abilities_update_site($input = array()) {
		$page = function ($id) { $post = get_post($id); return $post && $post->post_type === 'page' && $post->post_status === 'publish'; };
		$image = function ($id) { return wp_attachment_is_image($id); };

		//====> Check Everything First, Then Save <====//
		foreach (array('front_page', 'posts_page') as $key) {
			/* translators: %s: setting name */
			if (!empty($input[$key]) && !$page(absint($input[$key]))) return new WP_Error('pds_not_a_page', sprintf(__('%s must be the id of a published page.', 'pds-blocks'), $key));
		}
		foreach (array('logo', 'site_icon') as $key) {
			/* translators: %s: setting name */
			if (!empty($input[$key]) && !$image(absint($input[$key]))) return new WP_Error('pds_not_an_image', sprintf(__('%s must be the id of an image in the media library (see upload-media).', 'pds-blocks'), $key));
		}

		if (isset($input['title']))   update_option('blogname', sanitize_text_field($input['title']));
		if (isset($input['tagline'])) update_option('blogdescription', sanitize_text_field($input['tagline']));

		//====> Front Page and Posts Page: a Front Page Id of 0 Shows the Latest Posts <====//
		if (isset($input['front_page'])) {
			update_option('show_on_front', absint($input['front_page']) ? 'page' : 'posts');
			update_option('page_on_front', absint($input['front_page']));
		}
		if (isset($input['posts_page'])) update_option('page_for_posts', absint($input['posts_page']));

		//====> Permalinks: the Common Structures Only <====//
		if (isset($input['permalinks'])) {
			$structures = array('plain' => '', 'post-name' => '/%postname%/', 'day-and-name' => '/%year%/%monthnum%/%day%/%postname%/', 'month-and-name' => '/%year%/%monthnum%/%postname%/');
			global $wp_rewrite;
			$wp_rewrite->set_permalink_structure($structures[$input['permalinks']] ?? '/%postname%/');
			flush_rewrite_rules(false);
		}

		//====> Logo: the Customizer Setting and the Site Logo Block Setting <====//
		if (isset($input['logo'])) {
			set_theme_mod('custom_logo', absint($input['logo']));
			update_option('site_logo', absint($input['logo']));
		}
		if (isset($input['site_icon'])) update_option('site_icon', absint($input['site_icon']));

		return pds_abilities_get_site();
	}
endif;

if (!function_exists('pds_abilities_set_menu')) :
	/**
	 * Create a menu, or replace the items of the menu with this name, and assign it to a menu location
	 * @since Phenix Blocks 1.9.0
	 * @return array|WP_Error
	*/
	function pds_abilities_set_menu($input = array()) {
		$name     = sanitize_text_field($input['name'] ?? '');
		$location = sanitize_key($input['location'] ?? '');
		$items    = (array) ($input['items'] ?? array());
		/* translators: %s: menu location */
		if ($location !== '' && !isset(get_registered_nav_menus()[$location])) return new WP_Error('pds_unknown_location', sprintf(__('The theme has no menu location %s (see get-site).', 'pds-blocks'), $location));

		//====> Check the Items: a Published Page or a Link, and a Parent Before Its Children <====//
		foreach ($items as $index => $item) {
			$page_id = absint($item['page_id'] ?? 0);
			/* translators: %d: item position */
			if ($page_id && get_post_status($page_id) !== 'publish') return new WP_Error('pds_menu_item', sprintf(__('Item %d: the page is not published.', 'pds-blocks'), $index));
			/* translators: %d: item position */
			if (!$page_id && empty($item['url'])) return new WP_Error('pds_menu_item', sprintf(__('Item %d needs a page_id or a url.', 'pds-blocks'), $index));
			/* translators: %d: item position */
			if (isset($item['parent']) && (int) $item['parent'] >= $index) return new WP_Error('pds_menu_item', sprintf(__('Item %d: parent must be the position of an earlier item.', 'pds-blocks'), $index));
		}

		//====> The Menu: Existing Items Are Removed, Then the New Ones Added in Order <====//
		$menu    = wp_get_nav_menu_object($name);
		$menu_id = $menu ? $menu->term_id : wp_create_nav_menu($name);
		if (is_wp_error($menu_id)) return $menu_id;
		foreach ((array) wp_get_nav_menu_items($menu_id, array('post_status' => 'any')) as $old) wp_delete_post($old->ID, true);

		$ids = array();
		foreach ($items as $index => $item) {
			$page_id = absint($item['page_id'] ?? 0);
			$args    = array(
				'menu-item-title'     => sanitize_text_field($item['title'] ?? ($page_id ? get_the_title($page_id) : '')),
				'menu-item-status'    => 'publish',
				'menu-item-parent-id' => isset($item['parent']) ? ($ids[(int) $item['parent']] ?? 0) : 0,
			);
			$args += $page_id
				? array('menu-item-type' => 'post_type', 'menu-item-object' => 'page', 'menu-item-object-id' => $page_id)
				: array('menu-item-type' => 'custom', 'menu-item-url' => esc_url_raw($item['url']));
			$ids[$index] = wp_update_nav_menu_item($menu_id, 0, $args);
		}

		//====> Location <====//
		if ($location !== '') set_theme_mod('nav_menu_locations', array_merge((array) get_theme_mod('nav_menu_locations', array()), array($location => $menu_id)));

		return array('id' => $menu_id, 'name' => $name, 'slug' => wp_get_nav_menu_object($menu_id)->slug, 'items' => count($ids), 'location' => $location);
	}
endif;

/*====> Theme Templates <====*/
if (!function_exists('pds_abilities_list_templates')) :
	/**
	 * The theme's templates and template parts, and what each one prints around the content (page title, header, footer);
	 * with a name, that template's markup
	 * @since Phenix Blocks 1.9.0
	 * @return array|WP_Error
	*/
	function pds_abilities_list_templates($input = array()) {
		if (!wp_is_block_theme()) return new WP_Error('pds_classic_theme', __('The active theme is not a block theme; its templates are PHP files.', 'pds-blocks'));
		$type = ($input['type'] ?? 'part') === 'template' ? 'wp_template' : 'wp_template_part';

		//====> One Template: Its Markup <====//
		if (!empty($input['name'])) {
			$template = get_block_template(get_stylesheet() . '//' . sanitize_key($input['name']), $type);
			if (!$template) return new WP_Error('pds_unknown_template', __('The theme has no template with this name.', 'pds-blocks'));
			return array('name' => $template->slug, 'type' => $type, 'title' => $template->title, 'customized' => $template->source === 'custom', 'content' => $template->content);
		}

		//====> All Templates and Parts <====//
		$list = function ($type) {
			return array_map(function ($template) {
				$content = (string) $template->content;
				return array(
					'name'        => $template->slug,
					'title'       => $template->title,
					'area'        => $template->area ?? '',
					'customized'  => $template->source === 'custom',
					'parts'       => preg_match_all('/<!-- wp:template-part \{"slug":"([^"]+)"/', $content, $found) ? $found[1] : array(),
					'prints_title' => (bool) preg_match('/wp:(post-title|phenix\/page-head|template-part \{"slug":"page-head")/', $content),
				);
			}, get_block_templates(array(), $type));
		};

		return array('templates' => $list('wp_template'), 'parts' => $list('wp_template_part'), 'page_templates' => pds_abilities_post_templates('page'));
	}
endif;

if (!function_exists('pds_abilities_update_template')) :
	/**
	 * Save a theme template or template part as the site's own copy, like the Site Editor does
	 * (Appearance → Editor can reset it to the theme's file)
	 * @since Phenix Blocks 1.9.0
	 * @return array|WP_Error
	*/
	function pds_abilities_update_template($input = array()) {
		if (!wp_is_block_theme()) return new WP_Error('pds_classic_theme', __('The active theme is not a block theme; its templates are PHP files.', 'pds-blocks'));
		$type     = ($input['type'] ?? 'part') === 'template' ? 'wp_template' : 'wp_template_part';
		$template = get_block_template(get_stylesheet() . '//' . sanitize_key($input['name'] ?? ''), $type);
		if (!$template) return new WP_Error('pds_unknown_template', __('The theme has no template with this name (see list-templates).', 'pds-blocks'));

		//====> Check the Markup Before Saving <====//
		$check = pds_abilities_check_markup((string) ($input['content'] ?? ''));
		if (!$check['valid']) return new WP_Error('pds_invalid_markup', __('The markup has errors; nothing was saved.', 'pds-blocks'), $check);

		//====> Update the Site's Copy, or Create It with the Theme and Area Terms <====//
		$post = array('post_type' => $type, 'post_status' => 'publish', 'post_content' => (string) $input['content']);
		if ($template->wp_id) {
			$post['ID'] = $template->wp_id;
			$post_id    = wp_update_post(wp_slash($post), true);
		} else {
			$post_id = wp_insert_post(wp_slash($post + array('post_name' => $template->slug, 'post_title' => $template->title)), true);
			if (!is_wp_error($post_id)) {
				wp_set_object_terms($post_id, get_stylesheet(), 'wp_theme');
				if ($type === 'wp_template_part') wp_set_object_terms($post_id, $template->area, 'wp_template_part_area');
			}
		}
		if (is_wp_error($post_id)) return $post_id;

		return array('name' => $template->slug, 'type' => $type, 'saved' => true, 'warnings' => $check['warnings']);
	}
endif;

/*====> Media <====*/
if (!function_exists('pds_abilities_upload_media')) :
	/**
	 * Add an image to the media library from a URL or from base64 data (JPEG, PNG, GIF, WebP or AVIF),
	 * for the logo, featured images and pattern images
	 * @since Phenix Blocks 1.9.0
	 * @return array|WP_Error
	*/
	function pds_abilities_upload_media($input = array()) {
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/media.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';
		$url = esc_url_raw($input['url'] ?? '');

		//====> Base64 Data: Written to a Temporary File, No Larger Than the Upload Limit <====//
		if (!empty($input['data'])) {
			$bytes = base64_decode(preg_replace('/^data:[^,]*,/', '', (string) $input['data']), true);
			if ($bytes === false || $bytes === '') return new WP_Error('pds_bad_data', __('data must be base64 image bytes.', 'pds-blocks'));
			if (strlen($bytes) > wp_max_upload_size()) return new WP_Error('pds_too_large', __('The image is larger than the upload limit.', 'pds-blocks'));
			$file = wp_tempnam('pds-ability-image');
			file_put_contents($file, $bytes); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents -- a temporary file from wp_tempnam(), handed to media_handle_sideload()
		}
		//====> URL: download_url() Uses wp_safe_remote_get(), Which Refuses Local and Private Addresses <====//
		else {
			if (!wp_http_validate_url($url)) return new WP_Error('pds_bad_url', __('Give a public http or https URL of an image, or its base64 data.', 'pds-blocks'));
			$file = download_url($url, 30);
			if (is_wp_error($file)) return $file;
		}

		//====> Images Only: the Type Comes from the File, Not from the URL <====//
		$types = array('image/jpeg' => 'jpg', 'image/png' => 'png', 'image/gif' => 'gif', 'image/webp' => 'webp', 'image/avif' => 'avif');
		$mime  = wp_get_image_mime($file);
		if (!isset($types[$mime])) {
			wp_delete_file($file);
			return new WP_Error('pds_not_an_image', __('The file is not a JPEG, PNG, GIF, WebP or AVIF image.', 'pds-blocks'));
		}

		$title = sanitize_text_field($input['title'] ?? '');
		$name  = sanitize_file_name(($title !== '' ? $title : pathinfo((string) wp_parse_url($url, PHP_URL_PATH), PATHINFO_FILENAME)) ?: 'image');
		$id    = media_handle_sideload(array('name' => $name . '.' . $types[$mime], 'tmp_name' => $file), absint($input['post_id'] ?? 0), $title !== '' ? $title : null);
		if (is_wp_error($id)) {
			wp_delete_file($file);
			return $id;
		}
		if (!empty($input['alt'])) update_post_meta($id, '_wp_attachment_image_alt', sanitize_text_field($input['alt']));

		$image = wp_get_attachment_image_src($id, 'full');
		return array('id' => $id, 'url' => $image[0] ?? wp_get_attachment_url($id), 'width' => $image[1] ?? 0, 'height' => $image[2] ?? 0);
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
		//====> The Abilities API Is in WordPress 6.9+ (the Plugin Requires 6.8) <====//
		if (function_exists('wp_register_ability_category')) wp_register_ability_category('phenix-blocks', array(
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
		$post_extras = array(
			'excerpt'        => $string,
			'parent'         => array('type' => 'integer', 'description' => __('The parent page id.', 'pds-blocks')),
			'template'       => array('type' => 'string', 'description' => __('A template slug from list-templates (page_templates); empty for the default.', 'pds-blocks')),
			'featured_image' => array('type' => 'integer', 'description' => __('An image id from the media library (see upload-media).', 'pds-blocks')),
			'fields'         => array('type' => 'object', 'description' => __('Custom field values by field name (see list-data).', 'pds-blocks')),
		);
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
			) + $post_extras),
			'list-content' => array('type' => 'object', 'default' => array(), 'properties' => array(
				'post_type' => array('type' => 'string', 'default' => 'page'),
				'id'        => array('type' => 'integer', 'description' => __('A post id, for its markup, template and custom field values.', 'pds-blocks')),
				'search'    => $string,
				'per_page'  => array('type' => 'integer', 'minimum' => 1, 'maximum' => 100),
			)),
			'update-content' => array('type' => 'object', 'required' => array('id'), 'properties' => array(
				'id'       => array('type' => 'integer'),
				'title'    => $string,
				'status'   => array('type' => 'string', 'enum' => array('draft', 'pending', 'publish', 'private')),
				'patterns' => array('type' => 'array', 'items' => $string, 'description' => __('Pattern names; with content, they replace the whole content.', 'pds-blocks')),
				'content'  => array('type' => 'string', 'description' => __('Block markup that replaces the content (after the patterns). Leave patterns and content out to keep the content.', 'pds-blocks')),
			) + $post_extras),
			'trash-content' => array('type' => 'object', 'required' => array('id'), 'properties' => array('id' => array('type' => 'integer'))),
			'update-site-settings' => array('type' => 'object', 'properties' => array(
				'title'      => $string,
				'tagline'    => $string,
				'front_page' => array('type' => 'integer', 'description' => __('A published page id for the home page; 0 shows the latest posts.', 'pds-blocks')),
				'posts_page' => array('type' => 'integer', 'description' => __('A published page id for the blog.', 'pds-blocks')),
				'permalinks' => array('type' => 'string', 'enum' => array('post-name', 'plain', 'day-and-name', 'month-and-name')),
				'logo'       => array('type' => 'integer', 'description' => __('An image id from the media library.', 'pds-blocks')),
				'site_icon'  => array('type' => 'integer', 'description' => __('A square image id, at least 512 pixels.', 'pds-blocks')),
			)),
			'set-menu' => array('type' => 'object', 'required' => array('name', 'items'), 'properties' => array(
				'name'     => array('type' => 'string', 'description' => __('The menu name; a menu with this name has its items replaced.', 'pds-blocks')),
				'location' => array('type' => 'string', 'description' => __('A menu location from get-site.', 'pds-blocks')),
				'items'    => array('type' => 'array', 'items' => array('type' => 'object', 'properties' => array(
					'title'   => $string,
					'page_id' => array('type' => 'integer'),
					'url'     => array('type' => 'string', 'format' => 'uri'),
					'parent'  => array('type' => 'integer', 'description' => __('The position (from 0) of an earlier item, for a submenu.', 'pds-blocks')),
				))),
			)),
			'list-templates' => array('type' => 'object', 'default' => array(), 'properties' => array(
				'type' => array('type' => 'string', 'enum' => array('part', 'template'), 'default' => 'part'),
				'name' => array('type' => 'string', 'description' => __('A template or part name, for its markup.', 'pds-blocks')),
			)),
			'update-template' => array('type' => 'object', 'required' => array('name', 'content'), 'properties' => array(
				'type'    => array('type' => 'string', 'enum' => array('part', 'template'), 'default' => 'part'),
				'name'    => $string,
				'content' => array('type' => 'string', 'description' => __('The whole markup of the template or part.', 'pds-blocks')),
			)),
			'upload-media' => array('type' => 'object', 'properties' => array(
				'url'     => array('type' => 'string', 'format' => 'uri', 'description' => __('A public URL of the image.', 'pds-blocks')),
				'data'    => array('type' => 'string', 'description' => __('Or the image bytes in base64 (a data: URL works too), for an image made or stored by the agent.', 'pds-blocks')),
				'title'   => $string,
				'alt'     => $string,
				'post_id' => array('type' => 'integer', 'description' => __('Attach the image to this post.', 'pds-blocks')),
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
			'list-content'   => array(__('List content', 'pds-blocks'), __('Lists the posts of a post type you can edit (pages by default), or returns one post\'s markup, template and custom field values. Read a post before updating it.', 'pds-blocks'), 'pds_abilities_list_content', 'pds_abilities_can_read', true),
			'update-content' => array(__('Update content', 'pds-blocks'), __('Updates a post: title, status, template, featured image, custom fields, or its content (replaced by the patterns and markup given, checked first). Only the fields given change.', 'pds-blocks'), 'pds_abilities_update_content', 'pds_abilities_edit_can', false, false, true),
			'trash-content'  => array(__('Move content to the trash', 'pds-blocks'), __('Moves a post to the trash. It can be restored from the Trash for 30 days; nothing is deleted for good.', 'pds-blocks'), 'pds_abilities_trash_content', 'pds_abilities_trash_can', false, true, true),
			'get-site'       => array(__('Get site settings', 'pds-blocks'), __('Returns the site title, front page, permalinks, logo, the theme, the menus and menu locations, and the Phenix Navigation blocks in the template parts with the menu each one shows. Read it before finishing a site.', 'pds-blocks'), 'pds_abilities_get_site', 'pds_abilities_can_read', true),
			'update-site-settings' => array(__('Update site settings', 'pds-blocks'), __('Sets the site title and tagline, the home page and posts page, the permalinks (post name for most sites), the logo and the site icon. Only the settings given change.', 'pds-blocks'), 'pds_abilities_update_site', 'pds_abilities_can_manage', false, false, true),
			'set-menu'       => array(__('Set a menu', 'pds-blocks'), __('Creates a menu from pages and links, or replaces the items of the menu with this name, and assigns it to a menu location. Phenix Navigation blocks show the menu of their location, or the menu whose name or slug is their menu_id.', 'pds-blocks'), 'pds_abilities_set_menu', 'pds_abilities_can_theme', false, false, true),
			'list-templates' => array(__('List theme templates', 'pds-blocks'), __('Lists the theme\'s templates and template parts, what each one prints (the parts it uses, a page title), and the templates a page can use; or returns one template\'s markup. Read it so pages do not repeat what the theme already prints.', 'pds-blocks'), 'pds_abilities_list_templates', 'pds_abilities_can_theme', true),
			'update-template' => array(__('Update a theme template', 'pds-blocks'), __('Saves the site\'s own copy of a template or template part (header, footer) after the markup check, as the Site Editor does. The Site Editor can reset it to the theme\'s file.', 'pds-blocks'), 'pds_abilities_update_template', 'pds_abilities_can_theme', false, false, true),
			'upload-media'   => array(__('Upload an image', 'pds-blocks'), __('Adds an image (JPEG, PNG, GIF, WebP or AVIF) to the media library from a public URL or from base64 data, with a title and alt text. Use its id for the logo and featured images, and its url in block markup.', 'pds-blocks'), 'pds_abilities_upload_media', 'pds_abilities_can_upload', false),
		);

		//====> Register Each Ability <====//
		foreach ($abilities as $name => $ability) {
			$args = array(
				'label'               => $ability[0],
				'description'         => $ability[1],
				'category'            => 'phenix-blocks',
				'execute_callback'    => $ability[2],
				'permission_callback' => $ability[3],
				'meta'                => pds_abilities_meta($ability[4], $ability[5] ?? false, $ability[6] ?? $name === 'check-markup'),
			);
			if (isset($schemas[$name])) $args['input_schema'] = $schemas[$name];
			if (function_exists('wp_register_ability')) wp_register_ability('pds-blocks/' . $name, $args);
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
