<?php
/**
 * Phenix WP Optimization Functions
 *
 * @link https://developer.wordpress.org/themes/basics/theme-functions/
 *
 * @package WordPress
 * @subpackage Phenix_WP
 * @since Phenix WP 1.0
 * 
 * ========> Reference by Comments <=======
 ** - Create Posts from a Json File
 ** - Remove Posts
 ** - Extract Posts as JSON
*/

//===> Exit if accessed directly <===//
if (!defined('ABSPATH')) exit;

//====> Clean an Imported Custom Field Value <====//
if (!function_exists('pds_import_clean_value')) :
    /**
     * Clean one imported custom field value: objects are never rebuilt, and text is filtered like post content
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return mixed
    */
    function pds_import_clean_value($value) {
        if (is_string($value) && is_serialized($value)) $value = unserialize(trim($value), array('allowed_classes' => false)); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.serialize_unserialize -- no classes allowed
        //===> Serialized more than once: no reader may rebuild an object from what is left, so it is not imported <===//
        if (is_string($value) && is_serialized($value)) return null;
        //===> A serialized object comes back as __PHP_Incomplete_Class: left out <===//
        if (is_object($value) || is_resource($value)) return null;
        if (is_array($value)) {
            $clean = array();
            foreach ($value as $key => $item) { $clean[is_int($key) ? $key : sanitize_text_field($key)] = pds_import_clean_value($item); }
            return $clean;
        }
        if (!is_string($value)) return $value;
        $value = wp_check_invalid_utf8($value);
        return current_user_can('unfiltered_html') ? $value : wp_kses_post($value);
    }
endif;

//====> Imported Custom Fields <====//
if (!function_exists('pds_import_post_meta')) :
    /**
     * Save the custom fields of an imported post that the user is allowed to edit
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return void
    */
    function pds_import_post_meta($post_id, $post_data) {
        //===> Exported files carry post_meta (each key holds a list of values); older files carry meta (one value per key) <===//
        $has_lists = isset($post_data['post_meta']) && is_array($post_data['post_meta']);
        $post_meta = $has_lists ? $post_data['post_meta'] : (isset($post_data['meta']) && is_array($post_data['meta']) ? $post_data['meta'] : array());

        foreach ($post_meta as $key => $values) {
            //===> Without the edit locks and the attachment IDs of the source site <===//
            $key = sanitize_text_field((string) $key);
            if ($key === '' || in_array($key, array('_edit_lock', '_edit_last', '_thumbnail_id'), true)) continue;

            //===> Protected keys (_name) are for site admins; the others need the right to edit that field <===//
            if (is_protected_meta($key, 'post') ? !current_user_can('manage_options') : !current_user_can('edit_post_meta', $post_id, $key)) continue;

            if (!$has_lists) { update_post_meta($post_id, $key, wp_slash(pds_import_clean_value($values))); continue; }
            foreach ((array) $values as $value) { add_post_meta($post_id, $key, wp_slash(pds_import_clean_value($value))); }
        }
    }
endif;

//====> Create Posts from a Json File <====//
if (!function_exists('pds_import_posts')) :
    function pds_import_posts() {
        //====> Clear output buffer to prevent unexpected output <====//
        if (ob_get_level()) ob_clean();

        //====> Verify capability <====//
        if (!current_user_can('import')) {
            wp_send_json_error(['message' => 'Insufficient permissions.']);
            return;
        }

        //====> Verify nonce <====//
        check_ajax_referer('wp_rest', '_ajax_nonce');

        //====> Check if data exists <====//
        if (!isset($_POST['posts_data'])) {
            wp_send_json_error(['message' => 'No data provided.']);
            return;
        }

        //====> Decode JSON data <====//
        // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- JSON of posts (block markup): each field is cleaned below, one by one
        $posts_data = json_decode(wp_unslash($_POST['posts_data']), true);

        //====> Check if JSON decoding was successful <====//
        if (!$posts_data) {
            wp_send_json_error(['message' => 'Invalid JSON data.']);
            return;
        }

        //====> Check the Post Data Schema <====//
        if (!is_array($posts_data)) {
            wp_send_json_error(['message' => 'posts_data is unexpectedly empty or invalid.']);
            return;
        }

        //====> Counters <====//
        $imported_posts = 0;
        $skipped_posts = 0;

        //====> Import posts into WordPress <====//
        foreach ($posts_data as $post_data) {
            //====> Post Type: it must exist, and the user must be allowed to publish it <====//
            $post_type = is_array($post_data) && isset($post_data['post_type']) && is_string($post_data['post_type']) ? sanitize_key($post_data['post_type']) : '';
            $type = $post_type !== '' ? get_post_type_object($post_type) : null;
            /**
             * Whether site admins may import posts of a type that is not registered (yet)
             * @since Phenix Blocks 2.0.0-alpha.2
            */
            $allowed = $type ? current_user_can($type->cap->create_posts) && current_user_can($type->cap->publish_posts)
                             : $post_type !== '' && current_user_can('manage_options') && apply_filters('pds_import_unregistered_types', false);
            if (!$allowed) { $skipped_posts++; continue; }

            //====> Content: block markup, filtered like a post unless the user may post any HTML <====//
            $content = isset($post_data['post_content']) && is_scalar($post_data['post_content']) ? wp_check_invalid_utf8((string) $post_data['post_content']) : '';
            if (!current_user_can('unfiltered_html')) $content = wp_kses_post($content);

            //====> Insert the post into WordPress and get the post ID <====//
            //===> wp_insert_post() unslashes its input: slash it so JSON escapes in block attributes survive <===//
            $post_id = wp_insert_post(wp_slash([
                'post_status'   => 'publish',
                'post_type'     => $post_type,
                'post_title'    => isset($post_data['post_title']) && is_scalar($post_data['post_title']) ? sanitize_text_field((string) $post_data['post_title']) : '',
                'post_content'  => $content,
            ]), true);
            if (is_wp_error($post_id) || !$post_id) { $skipped_posts++; continue; }

            $imported_posts++;
            pds_import_post_meta($post_id, $post_data);
        }

        //====> Send success response with imported count <====//
        wp_send_json_success(['message' => 'Posts imported successfully.', 'imported' => $imported_posts, 'skipped' => $skipped_posts]);
    }

    add_action('wp_ajax_pds_import_posts', 'pds_import_posts');
endif;

//====> Remove Posts <====//
if (!function_exists('pds_posts_remover')) :
    /**
     * Data Manager: remove every post of one post type (admins only).
     * Posts go to the trash unless the admin asks for permanent deletion.
     * @since Phenix Blocks 1.0 (admins only and trash by default since 2.0.0-alpha.2)
     * @return void
    */
	function pds_posts_remover() {
		//====> Clear output buffer to prevent unexpected output <====//
		if (ob_get_level()) ob_clean();

		//====> Verify nonce and capability: site admins only (authors have delete_posts) <====//
		check_ajax_referer('wp_rest', '_ajax_nonce');
		if (!current_user_can('manage_options')) {
			wp_send_json_error(['message' => 'Insufficient permissions.'], 403);
		}

		//====> Decode and check the request <====//
		// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- JSON object; its post_type is passed through sanitize_key() below
		$response_data = isset($_POST['data']) ? json_decode(wp_unslash($_POST['data']), true) : null;
		$post_type = is_array($response_data) && isset($response_data['post_type']) ? sanitize_key($response_data['post_type']) : '';
		if (!$post_type || !post_type_exists($post_type)) {
			wp_send_json_error(['message' => 'Invalid post type.'], 400);
		}
		$permanent = !empty($response_data['permanent']) && rest_sanitize_boolean($response_data['permanent']);

		//===> Get All Posts <===//
		$query = new WP_Query([
			'post_type'      => $post_type,
			'posts_per_page' => -1, // Retrieve all posts
			'fields'         => 'ids' // Only get post IDs
		]);

		//===> Trash (default) or delete each post <===//
		$removed = 0;
		foreach ($query->posts as $post_id) {
			$done = $permanent ? wp_delete_post($post_id, true) : wp_trash_post($post_id);
			if ($done) $removed++;
		}

		//===> Result <===//
		wp_send_json_success([
			'message' => $permanent
				? sprintf("%d posts of type '%s' were deleted permanently.", $removed, $post_type)
				: sprintf("%d posts of type '%s' were moved to the trash.", $removed, $post_type),
			'removed' => $removed,
		]);
	}

    add_action('wp_ajax_pds_posts_remover', 'pds_posts_remover');
endif;

//====> Extract Posts as JSON <====//
if (!function_exists('pds_posts_exporter')) :
    function pds_posts_exporter($post_type = "post", $metaboxes = array(), $content = false) {
        //====> Clear output buffer to prevent unexpected output <====//
        if (ob_get_level()) ob_clean();

        //====> Verify capability <====//
        if (!current_user_can('export')) {
            wp_send_json_error(['message' => 'Insufficient permissions.']);
            return;
        }

        //====> Verify nonce <====//
        check_ajax_referer('wp_rest', '_ajax_nonce');

        //====> Check if data exists <====//
        if (!isset($_POST['data'])) {
            wp_send_json_error(['message' => 'No data provided.']);
            return;
        }

        //====> Decode JSON data <====//
        // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- JSON object; its post_type is passed through sanitize_key() below
        $response_data = json_decode(wp_unslash($_POST['data']), true);

        //====> Check if JSON decoding was successful <====//
        if (!$response_data) {
            wp_send_json_error(['message' => 'Invalid JSON data.']);
            return;
        }

        //===> Post Type: "all" means every public post type but attachments, as the exporter list shows them <===//
        $post_type = isset($response_data["post_type"]) ? sanitize_key($response_data["post_type"]) : '';
        if ($post_type === 'all') {
            $post_type = array_values(array_diff(get_post_types(array('public' => true)), array('attachment')));
        } elseif (!$post_type || !post_type_exists($post_type)) {
            wp_send_json_error(['message' => 'Invalid post type.']);
            return;
        }

        //===> Get Options <===//
        $options = array(
            'posts_per_page' => -1,
            'post_type' => $post_type,
        );

        //===> Get Posts <===//
        $posts = get_posts($options);

        //===> Create Data Array <===//
        $export_data = array();

        //===> Loop through Posts <===//
        foreach ($posts as $post) {
            //===> Set up Post Data <===//
            $post_data = $post;

            //===> Add Featured Image URL <===//
            $post_data->post_thumbnail = get_the_post_thumbnail_url($post->ID, 'full');
            $post_data->post_excerpt = wp_strip_all_tags(get_the_excerpt($post->ID));
            $post_data->post_meta = get_post_meta($post->ID);

            //===> Add Post the Extractor <===//
            $export_data[] = $post_data;
        }

        //===> Success Message <===//
        wp_send_json_success($export_data);
    }

    //===> Export Posts <===//
    add_action('wp_ajax_pds_posts_exporter', 'pds_posts_exporter');
endif;