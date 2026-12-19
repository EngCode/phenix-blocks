/**======> Reference By Comment <======
 * ===> 01 - Settings
 * ===> 02 - Page Reader
 * ===> 03 - Write llms.txt and llms-full.txt
*/

//====> Writes llms.txt (an index of the docs pages) and llms-full.txt (every page's Markdown) into the built docs site, for AI agents (llmstxt.org) <====//
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/*====> Settings <====*/
const root     = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'),
      docs     = path.join(root, 'docs'),
      dist     = path.join(docs, '.vitepress', 'dist'),
      site     = (process.env.DOCS_URL || 'https://engcode.github.io/phenix-blocks').replace(/\/$/, ''),
      sections = [
          ['agents', 'AI agents'],
          ['getting-started', 'Getting started'],
          ['design-system', 'Design system'],
          ['blocks', 'Blocks'],
          ['editor', 'Editor and admin'],
          ['developer', 'Developer'],
          ['migration', 'Migration'],
      ];

if (!fs.existsSync(dist)) {
    console.error('llms: build the docs first (vitepress build docs)');
    process.exit(1);
}

/*====> Page Reader <====*/
const listPages = (folder) => {
    let pages = [];
    fs.readdirSync(folder, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).forEach(entry => {
        let file = path.join(folder, entry.name);
        if (entry.isDirectory()) return pages = pages.concat(listPages(file));
        if (entry.name.endsWith('.md')) pages.push(file);
    });
    //===> The Folder's index.md Comes First <===//
    return pages.sort((a, b) => (path.basename(b) === 'index.md') - (path.basename(a) === 'index.md'));
};

const readPage = (file) => {
    let source = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'),
        body   = source.replace(/^---\n[\s\S]*?\n---\n/, ''),
        title  = (source.match(/^title:\s*"?(.+?)"?\s*$/m) || body.match(/^#\s+(.+)$/m) || [, path.basename(file, '.md')])[1],
        intro  = body.replace(/^#\s+.+$/m, '').split('\n\n').map(part => part.trim()).find(part => part && !/^[#|<:`!>-]/.test(part)) || '',
        slug   = path.relative(docs, file).replace(/\\/g, '/').replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '');

    //====> Plain One-Line Description <====//
    intro = intro.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`]/g, '').replace(/\s+/g, ' ');
    if (intro.length > 200) intro = `${intro.slice(0, 197).replace(/\s\S*$/, '')}…`;

    return { title, intro, url: `${site}/${slug}`, body: body.trim() };
};

/*====> Write llms.txt and llms-full.txt <====*/
let index = ['# Phenix Blocks', '', '> A WordPress plugin: a utility-first CSS framework, a Gutenberg block library, editor controls, a Data Manager for post types, taxonomies and custom fields, and abilities for AI agents. Supports RTL.', '',
             'Agents building with Phenix should read the phenix-blocks skill first: https://github.com/EngCode/phenix-blocks/tree/main/skills/phenix-blocks', ''],
    full  = [...index];

sections.forEach(([folder, label]) => {
    let dir = path.join(docs, folder);
    if (!fs.existsSync(dir)) return;
    index.push(`## ${label}`, '');
    listPages(dir).map(readPage).forEach(page => {
        index.push(`- [${page.title}](${page.url})${page.intro ? `: ${page.intro}` : ''}`);
        full.push(`---`, '', `Source: ${page.url}`, '', page.body, '');
    });
    index.push('');
});

fs.writeFileSync(path.join(dist, 'llms.txt'), index.join('\n'));
fs.writeFileSync(path.join(dist, 'llms-full.txt'), full.join('\n'));
console.log(`llms: wrote llms.txt and llms-full.txt (${full.length} lines)`);
