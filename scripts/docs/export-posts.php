<?php
/**
 * Exports the maintainer's original docs posts (post types design-docs and blocks-docs) to JSON for
 * scripts/docs/import-posts.mjs. One-time migration helper (PB-127); the imported pages are then edited in docs/.
 *
 * Usage (from the plugin folder):
 *   php scripts/docs/export-posts.php <path-to-wordpress> <output.json>
 *   or: wp eval-file scripts/docs/export-posts.php <output.json>
 */

if (!defined('ABSPATH')) {
    $wordpress = $argv[1] ?? '';
    if ($wordpress === '' || !is_file(rtrim($wordpress, '/\\') . '/wp-load.php')) {
        fwrite(STDERR, "Usage: php scripts/docs/export-posts.php <path-to-wordpress> <output.json>\n");
        exit(1);
    }
    $_SERVER['HTTP_HOST'] = $_SERVER['HTTP_HOST'] ?? 'localhost';
    $_SERVER['REQUEST_SCHEME'] = $_SERVER['REQUEST_SCHEME'] ?? 'https';
    require rtrim($wordpress, '/\\') . '/wp-load.php';
    $output = $argv[2] ?? 'docs-export.json';
} else {
    $output = $args[0] ?? 'docs-export.json';
}

$posts = array();
foreach (array('design-docs' => 'design-docs', 'blocks-docs' => 'blocks-cats') as $type => $taxonomy) {
    foreach (get_posts(array('post_type' => $type, 'post_status' => 'publish', 'numberposts' => -1)) as $post) {
        $GLOBALS['post'] = $post;
        setup_postdata($post);
        $terms = wp_get_post_terms($post->ID, $taxonomy, array('fields' => 'names'));
        $posts[] = array(
            'type'     => $type,
            'category' => html_entity_decode((string) ($terms[0] ?? '')),
            'slug'     => $post->post_name,
            'title'    => html_entity_decode($post->post_title),
            'url'      => get_permalink($post),
            'modified' => $post->post_modified,
            'words'    => str_word_count(wp_strip_all_tags($post->post_content)),
            'html'     => apply_filters('the_content', $post->post_content),
        );
    }
}
wp_reset_postdata();

file_put_contents($output, wp_json_encode($posts, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
echo count($posts) . " posts written to $output\n";
