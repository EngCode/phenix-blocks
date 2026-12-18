<?php
/**
 * Runs the official Plugin Check (plugin_repo category, the checks the WordPress.org upload runs) on a plugin folder.
 * Called by scripts/plugin-check.mjs (npm run check:wporg); needs a local WordPress and a Plugin Check folder.
 * Usage: php scripts/plugin-check.php <wp-load.php> <plugin-check folder> <plugin folder>
 */
list(, $wp_load, $pc_dir, $target) = $argv;
//===> Host and scheme for wp-config.php files that build the site URL from the request <===//
$_SERVER['HTTP_HOST'] = getenv('PDS_WP_HOST') ?: 'localhost';
$_SERVER['REQUEST_SCHEME'] = 'http';

require $wp_load;
require_once ABSPATH . 'wp-admin/includes/plugin.php';
require_once rtrim($pc_dir, '/\\') . '/plugin.php';
$_SERVER['argv'] = array('wp', 'plugin', 'check', $target, '--categories=plugin_repo');
$runner = new WordPress\Plugin_Check\Checker\CLI_Runner();
$runner->set_plugin($target);
$runner->set_categories(array('plugin_repo'));
$result = $runner->run();
$rows = 0;
foreach (array('error' => $result->get_errors(), 'warning' => $result->get_warnings()) as $type => $files) {
    foreach ($files as $file => $lines) foreach ($lines as $line => $cols) foreach ($cols as $col => $msgs) foreach ($msgs as $m) {
        $rows++;
        echo strtoupper($type), "\t", $file, ':', $line, "\t", $m['code'], "\t", html_entity_decode(strip_tags($m['message'])), "\n";
    }
}
fwrite(STDERR, "errors: {$result->get_error_count()}, warnings: {$result->get_warning_count()}\n");
exit($result->get_error_count() > 0 ? 1 : 0);
