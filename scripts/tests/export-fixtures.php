<?php
/**
 * Export block fixtures for the validation harness (PB-263).
 * Run with PHP from a local WordPress install:
 *   WP_HOST=example.test php scripts/tests/export-fixtures.php /path/to/wp-load.php <site-id> [post-id | part:<slug>]
 * Writes the saved content of one post to tests/fixtures/blocks/<site>-<name>.html: the site's
 * front page when nothing is given (<site>-home.html), a post (<site>-<post_type>-<ID>.html), or a
 * template part of the active theme, saved or from the theme's files (<site>-part-<slug>.html).
 * The fixtures are committed: export real, rich pages, and only from sites whose content may be published.
 */
if (PHP_SAPI !== 'cli') exit(1);
[$self, $wp_load, $site, $post_id] = array_pad($argv, 4, null);
if (!$wp_load || !$site) { fwrite(STDERR, "usage: php export-fixtures.php /path/to/wp-load.php <site-id> [post-id | part:<slug>]\n"); exit(1); }

//===> Multisite needs the network's host: WP_HOST=example.test php export-fixtures.php ... <===//
$_SERVER['HTTP_HOST'] = getenv('WP_HOST') ?: 'localhost';
$_SERVER['REQUEST_SCHEME'] = $_SERVER['REQUEST_SCHEME'] ?? 'http';
$_SERVER['REQUEST_URI'] = '/';
require $wp_load;
if (is_multisite()) switch_to_blog((int) $site);

//===> The Content: a template part, the given post, or the front page <===//
$front = (int) get_option('page_on_front');
if ($post_id && strpos($post_id, 'part:') === 0) {
    $part = get_block_template(get_stylesheet() . '//' . substr($post_id, 5), 'wp_template_part');
    if (!$part) { fwrite(STDERR, "No template part $post_id in " . get_stylesheet() . "\n"); exit(1); }
    $name = 'part-' . sanitize_title($part->slug);
    $content = $part->content;
} else {
    $post = get_post($post_id ? (int) $post_id : $front);
    if (!$post) { fwrite(STDERR, "No post found (site $site has no static front page; pass a post ID).\n"); exit(1); }
    $name = $post->ID === $front ? 'home' : "{$post->post_type}-{$post->ID}";
    $content = $post->post_content;
}

//===> File Name: the site's path or the blog ID, then the content's name <===//
$slug = trim((string) parse_url(home_url('/'), PHP_URL_PATH), '/');
$slug = sanitize_title($slug !== '' ? $slug : 'site-' . get_current_blog_id());

$dir = dirname(__DIR__, 2) . '/tests/fixtures/blocks';
if (!is_dir($dir)) mkdir($dir, 0777, true);
file_put_contents("$dir/$slug-$name.html", $content);

preg_match_all('/<!-- wp:phenix\/([a-z0-9-]+)/', $content, $m);
echo "$slug-$name.html: " . count($m[1]) . " Phenix blocks (" . implode(', ', array_unique($m[1])) . ")\n";
