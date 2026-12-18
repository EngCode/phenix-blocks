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

//====> Create Posts from a Json File <====//
if (!function_exists('pds_import_posts')) :
    function pds_import_posts() {
        //====> Clear output buffer to prevent unexpected output <====//
        ob_clean();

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
        // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- JSON of posts (block markup): each field is handled below (wp_strip_all_tags title, wp_insert_post/update_post_meta sanitize the rest)
        $posts_data = json_decode(wp_unslash($_POST['posts_data']), true);

        //====> Check if JSON decoding was successful <====//
        if (!$posts_data) {
            wp_send_json_error(['message' => 'Invalid JSON data.']);
            return;
        }

        //====> Initialize counter for imported posts <====//
        $imported_posts = 0;

		//====> Check the Post Data Schema <====//
		if (empty($posts_data) || !is_array($posts_data)) {
			wp_send_json_error(['message' => 'posts_data is unexpectedly empty or invalid.']);
			return;
		}

        //====> Import posts into WordPress <====//
        foreach ($posts_data as $post_data) {
            //====> Create Post Data Schema <====//
            $post_args = [
                'post_status'   => 'publish',
                'post_type'     => $post_data['post_type'],
                'post_title'    => wp_strip_all_tags($post_data['post_title']),
				//===> Content Template Pattern <===//
                'post_content'  => $post_data['post_content'] ?? '',
            ];

            //====> Insert the post into WordPress and get the post ID <====//
			//===> wp_insert_post() unslashes its input: slash it so JSON escapes in block attributes survive <===//
			$post_id = wp_insert_post(wp_slash($post_args));

            //====> Add custom meta fields <====//
            if (!is_wp_error($post_id)) {
                $imported_posts++;

				//===> Exported files carry post_meta (each key holds a list of values); older files carry meta (one value per key) <===//
				$has_meta_lists = isset($post_data['post_meta']) && is_array($post_data['post_meta']);
				$post_meta = $has_meta_lists ? $post_data['post_meta'] : (isset($post_data['meta']) && is_array($post_data['meta']) ? $post_data['meta'] : array());

				//===> Add Meta Data, without the edit locks and the attachment IDs of the source site <====//
				foreach ($post_meta as $key => $values) {
					if (in_array($key, array('_edit_lock', '_edit_last', '_thumbnail_id'), true)) { continue; }
					if (!$has_meta_lists) { update_post_meta($post_id, $key, wp_slash($values)); continue; }
					foreach ((array) $values as $value) {
						add_post_meta($post_id, $key, wp_slash(maybe_unserialize($value)));
					}
				}
            }
        }

        //====> Send success response with imported count <====//
        wp_send_json_success(['message' => 'Posts imported successfully.', 'imported' => $imported_posts]);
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
        ob_clean();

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