/**
 * Builds the WordPress.org package: dist/phenix-blocks-<version>-wporg.zip with a phenix-blocks/ root folder.
 * Its folder, main file, text domain, plugin name and author differ from the GitHub build on purpose. WordPress.org
 * matches an installed plugin by its folder, or by its Plugin Name (whatever the author is, when only one published
 * plugin has that name), and releases before 1.5.9 have no "Update URI" header: with the pds-blocks folder or a name
 * an old release had ("Phenix Blocks" up to 1.1.1), WordPress would replace those sites with this package.
 * Everything saved or called by other code keeps its name (blocks, options, REST routes, patterns, script handles).
 * Takes the committed files (git ls-files, with their working-tree content), leaves out the dev files the
 * GitHub release also leaves out, plus the GitHub updater, the "Update URI" header and source maps
 * (WordPress.org updates the plugin itself and does not allow a plugin updater of its own), and the
 * PDS_BLOCKS_FLAGS_URL line, so the WordPress.org package loads no flag images from jsDelivr.
 * Also left out: the Custom Code block (WordPress.org does not allow saving arbitrary code), the old names in
 * inc/pds-legacy.php, the bundled translations (translate.wordpress.org delivers them), the frozen default-options.json
 * (old sites read it from GitHub, not from the plugin) the sample post template of the default options, and Google Fonts as a default (off until chosen).
 * Usage: npm run dist:wporg
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import AdmZip from 'adm-zip';

//===> Names of the WordPress.org package: never the GitHub ones (see above) <===//
const slug = 'phenix-blocks';
const pluginName = 'Phenix Blocks: Design System';
const author = 'Abdullah Ramadan';

//===> Dev-only paths (same list as the release workflow) + the updater <===//
const excluded = [
    '.github/', '.gitignore', '.gitattributes', '.npmrc', '.vscode/', '.distignore', 'dev.code-workspace',
    'docs/', 'scripts/', 'skills/', 'wiki/', 'tests/', 'info-private/', 'node_modules/',
    'package.json', 'package-lock.json', 'webpack.config.js', 'typescript.webpack.js', 'typescript.webpack.ext.js',
    'AGENTS.md', 'README.md', 'src/scripts/', 'src/sass/', 'src/animations/',
    'inc/pds-updater.php', 'inc/pds-legacy.php', 'languages/', 'assets/json/default-options.json',
    'src/blocks/custom-code/', 'assets/js/blocks/custom-code/',
];

//===> Version from the plugin header, and readme.txt must agree <===//
const header = fs.readFileSync('pds-blocks.php', 'utf8');
const version = header.match(/^\s*\*?\s*Version:\s*(\S+)/m)?.[1];
const stable = fs.readFileSync('readme.txt', 'utf8').match(/^Stable tag:\s*(\S+)/m)?.[1];
if (!version) { console.error('No Version in the pds-blocks.php header'); process.exit(1); }
if (stable !== version) { console.error(`readme.txt Stable tag is ${stable}, the plugin header says ${version}`); process.exit(1); }

//===> Committed files that ship <===//
const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
    .split('\0')
    .filter(file => file && fs.existsSync(file))
    .filter(file => !excluded.some(item => item.endsWith('/') ? file.startsWith(item) : file === item))
    .filter(file => !file.endsWith('.map'));

//===> Remove a Part of a File; stop when it is not there, so a renamed line never ships by accident <===//
const strip = (text, pattern, what) => {
    if (!pattern.test(text)) { console.error(`${what} was not found: update scripts/build-wporg.mjs`); process.exit(1); }
    return text.replace(pattern, '');
};

//===> Replace a Part of a File; stop when it is not there <===//
const swap = (text, pattern, replacement, what) => {
    if (!pattern.test(text)) { console.error(`${what} was not found: update scripts/build-wporg.mjs`); process.exit(1); }
    return text.replace(pattern, replacement);
};

//===> Text domain: only the last argument of a call and the block "textdomain" <===//
const textDomain = text => text
    .replace(/(,\s*)(['"])pds-blocks\2(\s*\))/g, `$1$2${slug}$2$3`)
    .replace(/((['"])textdomain\2\s*(?::|=>)\s*)(['"])pds-blocks\3/g, `$1$3${slug}$3`);

//===> Stay off while the GitHub copy is active: both have the same functions and blocks, and loading both is a fatal error <===//
const standDown = `//===> The GitHub copy of Phenix Blocks (pds-blocks.php) is active: this copy stays off <===//
if (defined('PDS_BLOCKS_PATH') || array_filter(
	array_merge((array) get_option('active_plugins', array()), is_multisite() ? array_keys((array) get_site_option('active_sitewide_plugins', array())) : array()),
	function ($file) { return basename($file) === 'pds-blocks.php' && file_exists(WP_PLUGIN_DIR . '/' . $file); }
)) {
	add_action('pre_current_active_plugins', function () {
		echo '<div class="notice notice-warning"><p>' . esc_html__('Phenix Blocks from WordPress.org is off, because the GitHub version of Phenix Blocks is active on this site. Keep one of the two and deactivate the other.', '${slug}') . '</p></div>';
	});
	return;
}

`;

//===> Files that Change for WordPress.org <===//
const changes = {
    'pds-blocks.php': text => {
        text = strip(text, /^[ \t]*\*?[ \t]*Update URI:.*\r?\n/m, 'The Update URI header');
        text = strip(text, /^[ \t]*\*?[ \t]*Domain Path:.*\r?\n/m, 'The Domain Path header');
        text = strip(text, /^if \(!defined\('PDS_BLOCKS_FLAGS_URL'\)\).*\r?\n/m, 'The flags URL line');
        text = swap(text, /^([ \t]*\*?[ \t]*Plugin Name:[ \t]*).*$/m, `$1${pluginName}`, 'The Plugin Name header');
        text = swap(text, /^([ \t]*\*?[ \t]*Author:[ \t]*).*$/m, `$1${author}`, 'The Author header');
        text = swap(text, /^([ \t]*\*?[ \t]*Text Domain:[ \t]*)pds-blocks/m, `$1${slug}`, 'The Text Domain header');
        text = swap(text, /^(?=\/\/====> Define Constants <====\/\/)/m, () => standDown, 'The constants heading');
        //===> PHP declares a top-level function before the check above runs, so it must be conditional <===//
        text = swap(text, /^function pds_blocks_activate\(\) \{[\s\S]*?^\}/m, code => `if (!function_exists('pds_blocks_activate')) {\n${code}\n}`, 'pds_blocks_activate()');
        return text.replace(/\r?\n/g, text.includes('\r\n') ? '\r\n' : '\n');
    },
    'readme.txt': text => swap(text, /^=== .* ===/, `=== ${pluginName} ===`, 'The readme title'),
    'src/blocks/blocks.php': text => strip(text, /^[ \t]*'custom-code'\s*=>.*\r?\n/m, 'The Custom Code block entry'),
    'assets/js/blocks/blocks-manifest.php': text => strip(text, /^\t'custom-code' => array\([\s\S]*?^\t\),?\r?\n/m, 'The Custom Code block metadata'),
    'assets/json/block-schemas.json': text => {
        const schemas = JSON.parse(text);
        if (!schemas.blocks?.['phenix/custom-code']) { console.error('The Custom Code schema was not found: update scripts/build-wporg.mjs'); process.exit(1); }
        delete schemas.blocks['phenix/custom-code'];
        return JSON.stringify(schemas, null, 2) + '\n';
    },
    'assets/json/pds-defaults-existing.json': text => {
        const existing = JSON.parse(text);
        existing.pds_block_patterns = [];
        for (const type of existing.pds_types) delete type.template;
        return JSON.stringify(existing);
    },
    'assets/json/pds-defaults.json': text => {
        const defaults = JSON.parse(text);
        //===> No request to Google before the site owner chooses a Google font <===//
        defaults.pds_gfonts = '';
        Object.assign(defaults.pds_fonts, { style: 'somar-sans', style_rtl: 'somar-sans' });
        return JSON.stringify(defaults);
    },
};

//===> Zip them under the slug, with the main file named after it <===//
const zip = new AdmZip();
for (const file of files) {
    let content = fs.readFileSync(file);
    if (changes[file]) content = Buffer.from(changes[file](content.toString('utf8')));
    if (/\.(php|js|json)$/.test(file)) content = Buffer.from(textDomain(content.toString('utf8')));
    zip.addFile(`${slug}/${file === 'pds-blocks.php' ? `${slug}.php` : file}`, content);
}

const output = path.join('dist', `${slug}-${version}-wporg.zip`);
fs.mkdirSync('dist', { recursive: true });
zip.writeZip(output);
console.log(`${output}: ${files.length} files, ${(fs.statSync(output).size / 1048576).toFixed(1)} MB`);
