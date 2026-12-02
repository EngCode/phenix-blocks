/**
 * Block validation harness (PB-263).
 * Opens the block editor of a WordPress site that has the plugin active, and runs WordPress's own
 * block validation (wp.blocks.parse) on saved content: every Phenix block whose saved markup no longer
 * matches what its save() produces is reported, with the reason the editor gives.
 *
 *   node scripts/tests/validate-blocks.mjs [--url http://127.0.0.1:9400] [files or folders ...]
 *
 * Defaults: the URL of `npm run test:server` (WordPress Playground, logged in) and tests/fixtures/blocks/.
 * The browser is the installed Chrome (playwright-core, channel "chrome"); set PX_CHROME to use another binary.
 * Exit code 1 when any block is invalid.
 *
 * --recover rewrites each file with its invalid Phenix blocks rebuilt from their attributes, the same as
 * "Attempt recovery" in the editor, so the fixtures match the current save() output. Read the diff before committing.
 */
import { chromium } from 'playwright-core';
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

//===> Arguments <===//
const args = process.argv.slice(2);
let url = 'http://127.0.0.1:9400', baselineFile = null, writeBaseline = false, recover = false;
const inputs = [];
for (let i = 0; i < args.length; i++) {
    if (args[i] === '--url') url = args[++i];
    else if (args[i] === '--baseline') baselineFile = args[++i];
    else if (args[i] === '--write-baseline') writeBaseline = true;
    else if (args[i] === '--recover') recover = true;
    else inputs.push(args[i]);
}

//===> Baseline: invalid blocks already known per file (old saved content); only new ones fail <===//
const baseline = baselineFile && !writeBaseline && existsSync(baselineFile) ? JSON.parse(readFileSync(baselineFile, 'utf8')) : {};
const counts = {};
if (!inputs.length) inputs.push('tests/fixtures/blocks');

//===> Collect the Files <===//
const files = [];
const collect = path => statSync(path).isDirectory()
    ? readdirSync(path).forEach(name => collect(join(path, name)))
    : /\.html?$/.test(path) && files.push(path);
inputs.forEach(collect);
if (!files.length) { console.error('No .html files to validate.'); process.exit(1); }

//===> Open the Editor <===//
const browser = await chromium.launch(process.env.PX_CHROME ? { executablePath: process.env.PX_CHROME } : { channel: 'chrome' });
const page = await browser.newPage();
await page.goto(`${url.replace(/\/$/, '')}/wp-admin/post-new.php`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => window.wp?.blocks?.getBlockType?.('phenix/group'), null, { timeout: 120000 })
    .catch(async () => { console.error(`The Phenix blocks did not load at ${page.url()} (is the plugin active and the user logged in?)`); await browser.close(); process.exit(1); });

//===> Validate Each File <===//
let invalid = 0, total = 0;
for (const file of files) {
    const content = readFileSync(file, 'utf8');
    const result = await page.evaluate(content => {
        const found = [];
        let count = 0;
        const walk = blocks => blocks.forEach(block => {
            if (block.name?.startsWith('phenix/')) {
                count++;
                if (!block.isValid) found.push({
                    name: block.name,
                    //===> Issues are printf-style ([format, ...values]); skip the generic "Block validation failed" one <===//
                    issues: (block.validationIssues || [])
                        .filter(issue => issue.args && !String(issue.args[0]).startsWith('Block validation failed'))
                        .map(issue => {
                            let i = 1;
                            return String(issue.args[0]).replace(/%[so]/g, () => {
                                const value = issue.args[i++];
                                return typeof value === 'string' ? value : JSON.stringify(value);
                            }).slice(0, 600);
                        }),
                });
            }
            walk(block.innerBlocks || []);
        });
        walk(wp.blocks.parse(content));
        return { found, count };
    }, content);

    total += result.count;
    const name = relative(process.cwd(), file).replaceAll('\\', '/');

    //===> Recover: rebuild the invalid Phenix blocks from their attributes and save the file <===//
    if (recover && result.found.length) {
        const fixed = await page.evaluate(content => {
            const rebuild = blocks => blocks.map(block => {
                const inner = rebuild(block.innerBlocks || []);
                if (block.name?.startsWith('phenix/') && !block.isValid) return wp.blocks.createBlock(block.name, block.attributes, inner);
                block.innerBlocks = inner;
                return block;
            });
            return wp.blocks.serialize(rebuild(wp.blocks.parse(content)));
        }, content);
        writeFileSync(file, fixed);
        console.log(`fixed ${name}: ${result.found.length} Phenix blocks rebuilt`);
        counts[name] = 0;
        continue;
    }
    counts[name] = result.found.length;
    const known = baseline[name] || 0;
    if (!result.found.length) { console.log(`ok    ${name} (${result.count} Phenix blocks)`); continue; }
    if (result.found.length <= known) { console.log(`known ${name}: ${result.found.length} of ${result.count} invalid (baseline ${known})`); continue; }
    invalid += result.found.length - known;
    console.log(`FAIL  ${name}: ${result.found.length} of ${result.count} Phenix blocks invalid${known ? ` (baseline ${known})` : ''}`);
    result.found.slice(0, 5).forEach(block => console.log(`      ${block.name}: ${block.issues.join(' | ') || 'no reason given'}`));
    if (result.found.length > 5) console.log(`      … and ${result.found.length - 5} more`);
}

await browser.close();

//===> Write the Baseline <===//
if (writeBaseline && baselineFile) {
    const known = Object.fromEntries(Object.entries(counts).filter(([, count]) => count > 0));
    writeFileSync(baselineFile, JSON.stringify(known, null, 2) + '\n');
    console.log(`\nBaseline written to ${baselineFile}: ${Object.values(known).reduce((a, b) => a + b, 0)} known invalid blocks`);
    process.exit(0);
}

const knownTotal = Object.entries(counts).reduce((sum, [name, count]) => sum + Math.min(count, baseline[name] || 0), 0);
console.log(`\n${files.length} files, ${total} Phenix blocks, ${invalid} newly invalid${knownTotal ? `, ${knownTotal} known (baseline)` : ''}`);
process.exit(invalid ? 1 : 0);
