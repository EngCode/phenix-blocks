/**
 * Builds the WordPress.org package: dist/pds-blocks-<version>-wporg.zip with a pds-blocks/ root folder.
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

//===> Dev-only paths (same list as the release workflow) + the updater <===//
const excluded = [
    '.github/', '.gitignore', '.gitattributes', '.npmrc', '.vscode/', '.distignore', 'dev.code-workspace',
    'docs/', 'scripts/', 'skills/', 'wiki/', 'tests/', 'info-private/', 'node_modules/',
    'package.json', 'wrangler.jsonc', 'package-lock.json', 'webpack.config.js', 'typescript.webpack.js', 'typescript.webpack.ext.js',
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

//===> Files that Change for WordPress.org <===//
const changes = {
    'pds-blocks.php': text => {
        text = strip(text, /^[ \t]*\*?[ \t]*Update URI:.*\r?\n/m, 'The Update URI header');
        text = strip(text, /^[ \t]*\*?[ \t]*Domain Path:.*\r?\n/m, 'The Domain Path header');
        return strip(text, /^if \(!defined\('PDS_BLOCKS_FLAGS_URL'\)\).*\r?\n/m, 'The flags URL line');
    },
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

//===> Zip them under pds-blocks/ <===//
const zip = new AdmZip();
for (const file of files) {
    let content = fs.readFileSync(file);
    if (changes[file]) content = Buffer.from(changes[file](content.toString('utf8')));
    zip.addFile(`pds-blocks/${file}`, content);
}

const output = path.join('dist', `pds-blocks-${version}-wporg.zip`);
fs.mkdirSync('dist', { recursive: true });
zip.writeZip(output);
console.log(`${output}: ${files.length} files, ${(fs.statSync(output).size / 1048576).toFixed(1)} MB`);
