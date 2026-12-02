<?php
/**
 * Export block fixtures for the validation harness (PB-263).
 * Run with PHP from a local WordPress install:
 *   WP_HOST=example.test php scripts/tests/export-fixtures.php /path/to/wp-load.php <site-id> [max-posts]
 * Picks posts of one site so that every Phenix block appears at least once,
 * and writes their saved content to tests/fixtures/blocks/. Use the demo/docs site only:
 * the fixtures are committed, so they must not hold client text.
 */
if (PHP_SAPI !== 'cli') exit(1);
[$self, $wp_load, $site] = array_pad($argv, 3, null);
$max = (int) ($argv[3] ?? 40);
if (!$wp_load || !$site) { fwrite(STDERR, "usage: php export-fixtures.php /path/to/wp-load.php <site-id> [max-posts]\n"); exit(1); }

//===> Multisite needs the network's host: WP_HOST=example.test php export-fixtures.php ... <===//
$_SERVER['HTTP_HOST'] = getenv('WP_HOST') ?: 'localhost';
$_SERVER['REQUEST_SCHEME'] = $_SERVER['REQUEST_SCHEME'] ?? 'http';
require $wp_load;
if (is_multisite()) switch_to_blog((int) $site);

global $wpdb;
$rows = $wpdb->get_results("SELECT ID, post_type, post_content FROM {$wpdb->posts} WHERE post_status IN ('publish','private') AND post_content LIKE '%wp:phenix/%' ORDER BY ID");

//===> Count the Phenix blocks of each post <===//
$posts = array();
foreach ($rows as $row) {
    preg_match_all('/<!-- wp:phenix\/([a-z0-9-]+)/', $row->post_content, $m);
    $posts[] = array('row' => $row, 'blocks' => array_unique($m[1]));
}

//===> Greedy pick: the post adding the most not-yet-covered blocks, then the largest ones up to $max <===//
$covered = array(); $picked = array();
while (count($picked) < $max && $posts) {
    usort($posts, function ($a, $b) use ($covered) {
        return count(array_diff($b['blocks'], $covered)) <=> count(array_diff($a['blocks'], $covered)) ?: count($b['blocks']) <=> count($a['blocks']);
    });
    $next = array_shift($posts);
    $picked[] = $next['row'];
    $covered = array_unique(array_merge($covered, $next['blocks']));
}

$dir = dirname(__DIR__, 2) . '/tests/fixtures/blocks';
if (!is_dir($dir)) mkdir($dir, 0777, true);
array_map('unlink', glob("$dir/*.html"));
foreach ($picked as $row) {
    file_put_contents("$dir/{$row->post_type}-{$row->ID}.html", $row->post_content);
}

sort($covered);
echo count($picked) . " fixtures, blocks covered: " . implode(', ', $covered) . "\n";
