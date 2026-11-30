/**
 * Imports the maintainer's original docs posts (JSON from scripts/docs/export-posts.php) into docs/ as Markdown.
 * One-time migration helper (PB-127). Every page is marked `status: unverified` with its source URL and date;
 * posts without text are listed in docs/todo.md instead of getting a page.
 *
 * Usage: node scripts/docs/import-posts.mjs <export.json> [--uploads <wp-content/uploads path>] [--force]
 *   --uploads  copies images from the local uploads folder into docs/public/images/ and points the pages at them
 *   --force    overwrite pages that already exist (by default existing pages are left alone)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const docs = path.join(root, 'docs');
const args = process.argv.slice(2);
const input = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--uploads');
const uploads = args.includes('--uploads') ? args[args.indexOf('--uploads') + 1] : '';
const force = args.includes('--force');
if (!input) { console.error('Usage: node scripts/docs/import-posts.mjs <export.json> [--uploads <path>] [--force]'); process.exit(1); }

//===> Where each original category goes <===//
const folders = {
    'design-docs': {
        'Getting Start': 'design-system/getting-started', 'Grid Layout': 'design-system/grid', 'Content': 'design-system/content',
        'CSS Components': 'design-system/components', 'JS Components': 'design-system/js-components', 'Forms': 'design-system/forms',
        'Utilities': 'design-system/utilities', 'Helpers': 'design-system/helpers', 'SASS Customize': 'design-system/sass',
        'Typescript': 'design-system/javascript',
    },
    'blocks-docs': {
        'Getting Start': 'getting-started', 'Blocks Options': 'editor/block-options', 'Data Managment': 'editor/data-manager',
        'Developer Tools': 'developer/tools', 'Editor Blocks': 'blocks',
    },
};

//===> Original block posts → shipped block folders (the text goes into the hand-written part of the block page) <===//
const blockPages = {
    'button-block': 'button', 'container-block': 'container', 'custom-code-block': 'custom-code', 'dynamic-query-block': 'query',
    'dynamic-theme-part': 'theme-part', 'grid-column-block': 'grid-column', 'grid-row-block': 'grid-row', 'group-block': 'group',
    'icon-element-block': 'icon-element', 'logical-content-block': 'logical-block', 'logo-block': 'logo', 'media-element-block': 'media-element',
    'popup-modals-block': 'popup', 'responsive-menu-block': 'navigation', 'taxonomies-query-block': 'taxonomies', 'text-elements-block': 'text',
    'users-query-block': 'users-query', 'breadcrumb-block': 'page-head',
};

const turndown = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-', emDelimiter: '*' });
turndown.use(gfm);
turndown.remove(['script', 'style', 'iframe', 'button', 'input', 'select', 'textarea', 'svg']);
turndown.addRule('fencedWithLanguage', {
    filter: node => node.nodeName === 'PRE',
    replacement: (_, node) => {
        const code = node.querySelector ? (node.querySelector('code') || node) : node;
        const language = ((node.getAttribute('class') || '') + ' ' + (code.getAttribute?.('class') || '')).match(/language-([a-z0-9]+)/i)?.[1] || '';
        return `\n\n\`\`\`${language}\n${code.textContent.replace(/\n+$/, '')}\n\`\`\`\n\n`;
    },
});

const images = new Map();
const pageUrl = new Map();
const posts = JSON.parse(fs.readFileSync(input, 'utf8'));
const stubs = [];
let written = 0, skipped = 0;

//===> Target path of every post first, so links between posts can be rewritten <===//
for (const post of posts) {
    const folder = folders[post.type]?.[post.category] || (post.type === 'design-docs' ? 'design-system/other' : 'editor/other');
    const file = folder === 'blocks' ? `blocks/${blockPages[post.slug] || post.slug}` : `${folder}/${post.slug}`;
    post.target = file;
    pageUrl.set(post.url.replace(/^https?:/, '').replace(/\/$/, ''), `/${file}`);
}

const convert = (post) => {
    let html = post.html.replace(/<!--[\s\S]*?-->/g, '');
    let md = turndown.turndown(html);
    //===> First heading = title: dropped, the page title is the H1 <===//
    md = md.replace(/^#{1,3} (.+)\n+/, (line, text) => text.trim().toLowerCase() === post.title.toLowerCase() ? '' : line);
    //===> Local images → docs/public/images, links to other original posts → their new pages <===//
    md = md.replace(/\]\((https?:\/\/[^)\s]+)\)/g, (match, url) => {
        const local = url.match(/\/wp-content\/uploads\/(.+)$/);
        if (local && uploads) {
            const relative = decodeURIComponent(local[1]).replace(/\?.*$/, '');
            images.set(relative, path.join(uploads, relative));
            return `](/images/${relative})`;
        }
        const page = pageUrl.get(url.replace(/^https?:/, '').replace(/[#?].*$/, '').replace(/\/$/, ''));
        return page ? `](${page})` : match;
    });
    return escapeForVue(md).replace(/\n{3,}/g, '\n\n').trim();
};

//===> VitePress compiles pages as Vue templates: outside code, a literal "<body>" opens a tag and {{ }} is an expression. <===//
//===> Escape them in prose; fenced code, inline code and lines that are whole HTML blocks (tables turndown kept) stay as they are. <===//
const escapeForVue = (md) => {
    let inFence = false;
    return md.split('\n').map(line => {
        if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; return line; }
        if (inFence || /^\s*<(table|div|figure|img|p|ul|ol)\b/i.test(line)) return line;
        return line.split(/(`+[^`]*?`+)/).map(part => /^`/.test(part) ? part : part.replace(/</g, '&lt;').replace(/\{\{/g, '&#123;&#123;')).join('');
    }).join('\n');
};

const sourceNote = (post) => `::: warning Unverified\nImported from the original docs post [${post.title}](${post.url}) (last modified ${post.modified.slice(0, 10)}). Check it against the current code before relying on it.\n:::`;

for (const post of posts) {
    if (post.words === 0) { stubs.push(post); continue; }
    const file = path.join(docs, `${post.target}.md`);
    const body = convert(post);
    fs.mkdirSync(path.dirname(file), { recursive: true });

    //===> Block pages: the text goes below the generated part, only while the hand-written part is still empty <===//
    if (post.target.startsWith('blocks/') && blockPages[post.slug]) {
        const placeholder = '<!-- hand-written: usage notes go below this line -->';
        let page = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
        if (!page) {
            page = `---\ntitle: ${post.title.replace(/ Block$/, '')}\nstatus: unverified\nsource: ${post.url}\nsource_modified: ${post.modified.slice(0, 10)}\n---\n\n# ${post.title.replace(/ Block$/, '')}\n\n<!-- generated:start -->\n<!-- generated:end -->\n\n${placeholder}\n`;
        }
        if (!page.includes(placeholder)) page = `${page.trimEnd()}\n\n${placeholder}\n`;
        const handWritten = page.slice(page.indexOf(placeholder) + placeholder.length).trim();
        if (handWritten && !force) { skipped++; continue; }
        const section = `## ${post.slug === 'breadcrumb-block' ? 'Breadcrumb' : 'Usage'}\n\n${sourceNote(post)}\n\n${body}\n`;
        page = `${page.slice(0, page.indexOf(placeholder) + placeholder.length)}\n\n${section}`;
        fs.writeFileSync(file, page);
        written++;
        continue;
    }

    if (fs.existsSync(file) && !force) { skipped++; continue; }
    const front = `---\ntitle: "${post.title.replace(/"/g, '\\"')}"\nstatus: unverified\nsource: ${post.url}\nsource_modified: ${post.modified.slice(0, 10)}\n---`;
    fs.writeFileSync(file, `${front}\n\n# ${post.title}\n\n${sourceNote(post)}\n\n${body}\n`);
    written++;
}

//===> Images <===//
let copied = 0, missing = [];
for (const [relative, source] of images) {
    const target = path.join(docs, 'public', 'images', relative);
    if (!fs.existsSync(source)) { missing.push(relative); continue; }
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(source, target);
    copied++;
}

//===> Empty original posts: listed, no invented content <===//
const todo = ['---', 'title: Pages to write', '---', '', '# Pages to write', '',
    'These original docs posts exist only as titles (no text yet). They are listed here instead of getting an empty page.', '',
    '| Page | Original section | Original post |', '|---|---|---|',
    ...stubs.sort((a, b) => a.type.localeCompare(b.type) || a.title.localeCompare(b.title))
        .map(p => `| ${p.title} | ${p.type} / ${p.category} | [${p.slug}](${p.url}) |`), ''];
fs.writeFileSync(path.join(docs, 'todo.md'), todo.join('\n'));

console.log(`pages written: ${written}, skipped (already there): ${skipped}, stubs listed: ${stubs.length}, images copied: ${copied}${missing.length ? `, images not found: ${missing.length}` : ''}`);
