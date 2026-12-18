/**
 * Builds the WordPress.org package: dist/pds-blocks-<version>-wporg.zip with a pds-blocks/ root folder.
 * Takes the committed files (git ls-files, with their working-tree content), leaves out the dev files the
 * GitHub release also leaves out, plus the GitHub updater, the "Update URI" header and source maps
 * (WordPress.org updates the plugin itself and does not allow a plugin updater of its own), and the
 * PDS_BLOCKS_FLAGS_URL line, so the WordPress.org package loads no flag images from jsDelivr.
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
    'package.json', 'package-lock.json', 'webpack.config.js', 'typescript.webpack.js', 'typescript.webpack.ext.js',
    'AGENTS.md', 'README.md', 'src/scripts/', 'src/sass/', 'src/animations/',
    'inc/pds-updater.php',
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

//===> Zip them under pds-blocks/, without the Update URI header line and the flags URL <===//
const zip = new AdmZip();
for (const file of files) {
    let content = fs.readFileSync(file);
    if (file === 'pds-blocks.php') content = Buffer.from(content.toString('utf8').replace(/^[ \t]*\*?[ \t]*Update URI:.*\r?\n/m, '').replace(/^if \(!defined\('PDS_BLOCKS_FLAGS_URL'\)\).*\r?\n/m, ''));
    zip.addFile(`pds-blocks/${file}`, content);
}

const output = path.join('dist', `pds-blocks-${version}-wporg.zip`);
fs.mkdirSync('dist', { recursive: true });
zip.writeZip(output);
console.log(`${output}: ${files.length} files, ${(fs.statSync(output).size / 1048576).toFixed(1)} MB`);
