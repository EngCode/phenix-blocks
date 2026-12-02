<?php
/**
 * Export block fixtures for the validation harness (PB-263).
 * Run with PHP from a local WordPress install:
 *   WP_HOST=example.test php scripts/tests/export-fixtures.php /path/to/wp-load.php <site-id> [post-id]
 * Writes the saved content of one post to tests/fixtures/blocks/<site>-<name>.html: the site's
 * front page when no post ID is given (<site>-home.html), otherwise <site>-<post_type>-<ID>.html.
 * The fixtures are committed: export real, rich pages, and only from sites whose content may be published.
 */
if (PHP_SAPI !== 'cli') exit(1);
[$self, $wp_load, $site, $post_id] = array_pad($argv, 4, null);
if (!$wp_load || !$site) { fwrite(STDERR, "usage: php export-fixtures.php /path/to/wp-load.php <site-id> [post-id]\n"); exit(1); }

//===> Multisite needs the network's host: WP_HOST=example.test php export-fixtures.php ... <===//
$_SERVER['HTTP_HOST'] = getenv('WP_HOST') ?: 'localhost';
$_SERVER['REQUEST_SCHEME'] = $_SERVER['REQUEST_SCHEME'] ?? 'http';
$_SERVER['REQUEST_URI'] = '/';
require $wp_load;
if (is_multisite()) switch_to_blog((int) $site);

//===> The Post: the given one, or the front page <===//
$front = (int) get_option('page_on_front');
$post = get_post($post_id ? (int) $post_id : $front);
if (!$post) { fwrite(STDERR, "No post found (site $site has no static front page; pass a post ID).\n"); exit(1); }

//===> File Name: the site's path or the blog ID, then "home" or the post <===//
$slug = trim((string) parse_url(home_url('/'), PHP_URL_PATH), '/');
$slug = sanitize_title($slug !== '' ? $slug : 'site-' . get_current_blog_id());
$name = $post->ID === $front ? 'home' : "{$post->post_type}-{$post->ID}";

$dir = dirname(__DIR__, 2) . '/tests/fixtures/blocks';
if (!is_dir($dir)) mkdir($dir, 0777, true);
file_put_contents("$dir/$slug-$name.html", $post->post_content);

preg_match_all('/<!-- wp:phenix\/([a-z0-9-]+)/', $post->post_content, $m);
echo "$slug-$name.html: " . count($m[1]) . " Phenix blocks (" . implode(', ', array_unique($m[1])) . ")\n";
