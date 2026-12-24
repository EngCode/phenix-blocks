/**
 * Runs the official Plugin Check on the WordPress.org package, so the local check matches the upload check.
 * Builds the package (npm run dist:wporg), unzips it to a temp folder and runs scripts/plugin-check.php with PHP.
 * Needs: a local WordPress (PDS_WP_LOAD, its wp-load.php; PDS_WP_HOST, its host name when wp-config.php reads it)
 * and the Plugin Check plugin folder (PDS_PLUGIN_CHECK_DIR, from wordpress.org/plugins/plugin-check, it need not be active).
 * PHP is PDS_PHP or php on the PATH. Fails on any error; warnings are listed.
 * Usage: npm run check:wporg
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import AdmZip from 'adm-zip';

const wpLoad = process.env.PDS_WP_LOAD;
const pluginCheck = process.env.PDS_PLUGIN_CHECK_DIR;
if (!wpLoad || !pluginCheck) {
    console.error('Set PDS_WP_LOAD (path of a local wp-load.php) and PDS_PLUGIN_CHECK_DIR (Plugin Check plugin folder).');
    process.exit(1);
}

//===> Build and unzip the WordPress.org package <===//
execFileSync(process.execPath, ['scripts/build-wporg.mjs'], { stdio: 'inherit' });
const version = fs.readFileSync('pds-blocks.php', 'utf8').match(/^\s*\*?\s*Version:\s*(\S+)/m)[1];
const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'pds-plugin-check-'));
new AdmZip(path.join('dist', `phenix-blocks-${version}-wporg.zip`)).extractAllTo(folder, true);

//===> Run Plugin Check, then remove the temp folder <===//
let code = 0;
try {
    execFileSync(process.env.PDS_PHP || 'php', ['-d', 'memory_limit=2G', 'scripts/plugin-check.php', wpLoad, pluginCheck, path.join(folder, 'phenix-blocks')], { stdio: 'inherit' });
} catch (error) {
    code = error.status || 1;
} finally {
    fs.rmSync(folder, { recursive: true, force: true });
}
process.exit(code);
