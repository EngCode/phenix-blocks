/**
 * Builds the plugin's translation files in languages/ from the code and the .po files.
 *
 *   npm run i18n            rewrites pds-blocks.pot, brings every pds-blocks-<locale>.po up to date, then writes its .mo, .l10n.php and .json
 *   npm run i18n -- --check fails when a .po is behind the code (lists the texts that have no translation)
 *
 * - Texts: __(), _e(), _x(), _n(), _nx(), esc_html__() and the like with the pds-blocks domain in PHP, the same calls in the
 *   JavaScript that ships (run it after npm run build), and the title, description, keywords and variations of each block.json.
 * - The .json holds the JavaScript texts of all scripts in one file: pds_script_translations() (inc/pds-assets.php) prints it once,
 *   since a file for each block would repeat the texts of the shared controls about forty times.
 * - A term that stays in English (design and development terms, option labels, block names) has itself as its translation, so --check
 *   still finds the texts nobody has looked at.
 * - Edit the .po only (Poedit or any editor); the other files are generated from it. Texts that left the code leave the .po too.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const { parse } = createRequire(import.meta.url)('@babel/parser');
const domain = 'pds-blocks', folder = 'languages', GLUE = '\u0004';
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\0')
    .filter(file => file && fs.existsSync(file) && !/^(docs|scripts|skills|tests|wiki|languages|info-private|dist)\//.test(file));

//===> One Entry for Each Context + Text <===//
const entries = new Map();
const add = (file, { id, plural = null, context = null, js = false }) => {
    if (!id) return;
    const key = (context === null ? '' : context + GLUE) + id;
    const entry = entries.get(key) || { id, plural, context, js: false, refs: new Set() };
    entry.plural ??= plural;
    entry.js ||= js;
    entry.refs.add(file);
    entries.set(key, entry);
};
//===> Which Argument is Which, by Function <===//
const calls = { __: ['id'], __trans: ['id'], _e: ['id'], esc_html__: ['id'], esc_html_e: ['id'], esc_attr__: ['id'], esc_attr_e: ['id'], _x: ['id', 'context'], _ex: ['id', 'context'], esc_html_x: ['id', 'context'], esc_attr_x: ['id', 'context'], _n: ['id', 'plural', ''], _nx: ['id', 'plural', '', 'context'], _n_noop: ['id', 'plural'] };
const read = (name, values) => {
    const names = calls[name];
    if (!names || values[names.length] !== domain || typeof values[0] !== 'string') return null;
    return Object.fromEntries(names.map((part, index) => [part, values[index]]).filter(([part]) => part));
};

//===> PHP: the Calls, Read with a Small Tokenizer for Quoted Strings <===//
const string = String.raw`'(?:[^'\\]|\\[\s\S])*'|"(?:[^"\\$]|\\[\s\S])*"`;
const phpCall = new RegExp(String.raw`\b(${Object.keys(calls).join('|')})\(\s*((?:${string}|[^'"();]|\([^()]*\))*?)\s*\)`, 'g');
const unquote = text => text[0] === "'" ? text.slice(1, -1).replace(/\\(['\\])/g, '$1') : text.slice(1, -1).replace(/\\n/g, '\n').replace(/\\(["\\$])/g, '$1');
for (const file of files.filter(name => name.endsWith('.php') && !name.endsWith('blocks-manifest.php'))) {
    for (const [, name, args] of fs.readFileSync(file, 'utf8').matchAll(phpCall)) {
        const values = (args.match(new RegExp(String.raw`(?:${string}|\([^()]*\)|[^,'"()])+`, 'g')) || []).map(value => value.trim()).map(value => new RegExp(`^(?:${string})$`).test(value) ? unquote(value) : null);
        const entry = read(name, values);
        if (entry) add(file, entry);
    }
}

//===> JavaScript that Ships: the Built Scripts, the Admin Scripts and the Editor Helpers in src/blocks <===//
const literal = node => {
    if (node?.type === 'StringLiteral') return node.value;
    if (node?.type === 'TemplateLiteral' && !node.expressions.length) return node.quasis[0].value.cooked;
    if (node?.type !== 'BinaryExpression' || node.operator !== '+') return null;
    const sides = [literal(node.left), literal(node.right)];
    return sides.includes(null) ? null : sides.join('');
};
const walk = (node, file) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(item => walk(item, file)); return; }
    if (node.type === 'CallExpression') {
        const callee = node.callee.type === 'SequenceExpression' ? node.callee.expressions.at(-1) : node.callee;
        const entry = read(callee.name || callee.property?.name, node.arguments.map(literal));
        if (entry) add(file, { ...entry, js: true });
    }
    for (const key in node) if (!['loc', 'tokens', 'errors', 'comments'].includes(key)) walk(node[key], file);
};
for (const file of files.filter(name => /^((assets\/js|admin)\/.*|src\/blocks\/pds-[^/]+)\.js$/.test(name))) {
    walk(parse(fs.readFileSync(file, 'utf8'), { sourceType: 'unambiguous', errorRecovery: true }).program, file);
}

//===> block.json, with the Contexts WordPress Uses <===//
for (const file of files.filter(name => /^src\/blocks\/[^/]+\/block\.json$/.test(name))) {
    const block = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (block.textdomain !== domain) { console.error(`i18n: ${file} has no "textdomain": "${domain}"`); process.exit(1); }
    add(file, { id: block.title, context: 'block title' });
    add(file, { id: block.description, context: 'block description' });
    (block.keywords || []).forEach(id => add(file, { id, context: 'block keyword' }));
    (block.styles || []).forEach(style => add(file, { id: style.label, context: 'block style label' }));
    for (const variation of Array.isArray(block.variations) ? block.variations : []) {
        add(file, { id: variation.title, context: 'block variation title' });
        add(file, { id: variation.description, context: 'block variation description' });
        (variation.keywords || []).forEach(id => add(file, { id, context: 'block variation keyword' }));
    }
}

//===> .po Reading and Writing <===//
const quote = text => JSON.stringify(text).replace(/\\u([0-9a-f]{4})/g, (all, code) => String.fromCharCode(parseInt(code, 16)));
const parsePo = text => {
    const list = [];
    for (const chunk of text.replace(/\r/g, '').split(/\n{2,}/)) {
        const item = {};
        let field = null;
        for (const line of chunk.split('\n')) {
            const start = line.match(/^(msgctxt|msgid_plural|msgid|msgstr(?:\[\d\])?)\s+(".*")$/);
            if (start) { field = start[1]; item[field] = JSON.parse(start[2]); }
            else if (/^".*"$/.test(line) && field) item[field] += JSON.parse(line);
            else if (line.startsWith('#,') && line.includes('fuzzy')) item.fuzzy = true;
        }
        if ('msgid' in item) list.push(item);
    }
    return list;
};
const sorted = [...entries.values()].sort((a, b) => Number(a.js) - Number(b.js) || [...a.refs][0].localeCompare([...b.refs][0]) || 0);
const writePo = (head, translate, forms) => `msgid ""\nmsgstr ""\n${head.trimEnd().split('\n').map(line => quote(line + '\n')).join('\n')}\n\n` + sorted.map(entry => {
    const refs = [...entry.refs], texts = translate(entry);
    return [
        `#: ${refs.slice(0, 3).join(' ')}${refs.length > 3 ? ` (+${refs.length - 3})` : ''}`,
        /%(\d\$)?[sd]/.test(entry.id) ? '#, php-format' : null,
        entry.context === null ? null : `msgctxt ${quote(entry.context)}`,
        `msgid ${quote(entry.id)}`,
        ...(entry.plural === null ? [`msgstr ${quote(texts[0] || '')}`] : [`msgid_plural ${quote(entry.plural)}`, ...Array.from({ length: forms }, (_, index) => `msgstr[${index}] ${quote(texts[index] || '')}`)]),
    ].filter(Boolean).join('\n');
}).join('\n\n') + '\n';

//===> .mo: Sorted Originals and Translations <===//
const writeMo = pairs => {
    const rows = pairs.map(pair => pair.map(text => Buffer.from(text))).sort((a, b) => Buffer.compare(a[0], b[0]));
    const head = Buffer.alloc(28 + rows.length * 16), body = [];
    [0x950412de, 0, rows.length, 28, 28 + rows.length * 8, 0, 28 + rows.length * 16].forEach((value, index) => head.writeUInt32LE(value, index * 4));
    let offset = head.length;
    [0, 1].forEach(side => rows.forEach((row, index) => {
        const at = 28 + side * rows.length * 8 + index * 8;
        head.writeUInt32LE(row[side].length, at);
        head.writeUInt32LE(offset, at + 4);
        body.push(row[side], Buffer.from([0]));
        offset += row[side].length + 1;
    }));
    return Buffer.concat([head, ...body]);
};
const php = text => `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replaceAll('\0', `' . "\\0" . '`)}'`;

const check = process.argv.includes('--check');
const pot = writePo(`Project-Id-Version: Phenix Blocks\nMIME-Version: 1.0\nContent-Type: text/plain; charset=UTF-8\nContent-Transfer-Encoding: 8bit\nX-Domain: ${domain}\n`, () => [], 2);
if (!check) fs.writeFileSync(path.join(folder, `${domain}.pot`), pot);

let behind = 0;
for (const name of fs.readdirSync(folder).filter(item => item.startsWith(`${domain}-`) && item.endsWith('.po'))) {
    const locale = name.slice(domain.length + 1, -3), base = path.join(folder, name.slice(0, -3));
    const list = parsePo(fs.readFileSync(`${base}.po`, 'utf8')), head = list.find(item => item.msgid === '').msgstr;
    const forms = Number(head.match(/nplurals\s*=\s*(\d)/)?.[1] || 2), plural = head.match(/^Plural-Forms:\s*(.+)$/m)?.[1] || 'nplurals=2; plural=n != 1;';
    const known = new Map(list.filter(item => item.msgid && !item.fuzzy).map(item => [(item.msgctxt === undefined ? '' : item.msgctxt + GLUE) + item.msgid, 'msgid_plural' in item ? Array.from({ length: forms }, (_, index) => item[`msgstr[${index}]`] || '') : [item.msgstr]]));
    const texts = entry => known.get((entry.context === null ? '' : entry.context + GLUE) + entry.id) || [];
    const done = sorted.filter(entry => texts(entry)[0] && (entry.plural === null || texts(entry).filter(Boolean).length === forms));
    const missing = sorted.filter(entry => !done.includes(entry));
    //===> A text that stays in English on purpose has itself as its translation <===//
    const same = done.filter(entry => texts(entry)[0] === entry.id).length;
    console.log(`i18n: ${locale}: ${done.length} of ${sorted.length} texts done, ${same} of them kept in English`);
    if (check) { behind += missing.length; missing.forEach(entry => console.log(`  ${entry.context ? `[${entry.context}] ` : ''}${entry.id}`)); continue; }

    fs.writeFileSync(`${base}.po`, writePo(head, texts, forms));
    const key = entry => (entry.context === null ? '' : entry.context + GLUE) + entry.id;
    const pairs = done.map(entry => [key(entry) + (entry.plural === null ? '' : `\0${entry.plural}`), texts(entry).join('\0')]);
    fs.writeFileSync(`${base}.mo`, writeMo([['', head], ...pairs]));
    //===> WordPress looks plurals up by the singular in .l10n.php files <===//
    fs.writeFileSync(`${base}.l10n.php`, `<?php\nreturn array(\n\t'domain' => '${domain}',\n\t'language' => '${locale}',\n\t'plural-forms' => ${php(plural)},\n\t'messages' => array(\n${pairs.map(([from, to]) => `\t\t${php(from.split('\0')[0])} => ${php(to)},`).join('\n')}\n\t),\n);\n`);
    const script = { '': { domain, lang: locale, 'plural-forms': plural } };
    done.filter(entry => entry.js).forEach(entry => { script[key(entry)] = texts(entry); });
    fs.writeFileSync(`${base}.json`, JSON.stringify(script) + '\n');
}
if (behind) process.exit(1);
