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
      site     = (process.env.DOCS_URL || 'https://design.phenixthemes.com').replace(/\/$/, ''),
      examples = path.join(docs, 'examples'),
      //===> The Same Order and Tree as the Sidebar <===//
      structure = JSON.parse(fs.readFileSync(path.join(docs, '.vitepress', 'structure.json'), 'utf8')),
      sections = ['agents', ...Object.keys(structure).filter(folder => folder !== 'agents')];

if (!fs.existsSync(dist)) {
    console.error('llms: build the docs first (vitepress build docs)');
    process.exit(1);
}

/*====> Page Reader <====*/
//===> Every Page of a Section, with the Names of the Groups and Pages It Sits in <===//
const listPages = (folder, entries, inside = []) => entries.flatMap(entry => {
    if (typeof entry === 'string') return [{ page: `${folder}/${entry}`, inside }];
    if (!entry.page) return listPages(folder, entry.items || [], [...inside, entry.text]);
    let page = { page: `${folder}/${entry.page}`, inside };
    return [page, ...listPages(folder, entry.items || [], [...inside, readPage(page).title])];
});

//===> Live Examples: the Code of the Example Goes into Its Fence <===//
const fillExamples = (body) => body.replace(/^```js live$/gm, '```js').replace(/^```html live(.*)\n([\s\S]*?)^```$/gm, (fence, options, code) => {
    let name = options.match(/\bexample=([\w-]+)/)?.[1];
    return `\`\`\`html\n${name ? fs.readFileSync(path.join(examples, `${name}.html`), 'utf8').trim() + '\n' : code}\`\`\``;
});

const readPage = ({ page, inside = [] }) => {
    let file   = path.join(docs, page.endsWith('/') ? `${page}index.md` : `${page}.md`),
        source = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'),
        body   = source.replace(/^---\n[\s\S]*?\n---\n/, ''),
        title  = (source.match(/^title:\s*"?(.+?)"?\s*$/m) || body.match(/^#\s+(.+)$/m) || [, path.basename(file, '.md')])[1],
        intro  = body.replace(/^#\s+.+$/m, '').split('\n\n').map(part => part.trim()).find(part => part && !/^[#|<:`!>-]/.test(part)) || '',
        slug   = path.relative(docs, file).replace(/\\/g, '/').replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '');

    //====> Plain One-Line Description <====//
    intro = intro.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`]/g, '').replace(/\s+/g, ' ');
    if (intro.length > 200) intro = `${intro.slice(0, 197).replace(/\s\S*$/, '')}…`;

    return { title, intro, inside, url: `${site}/${slug}`, body: fillExamples(body.replace(/^<!-- .* -->$\n?/gm, '')).trim() };
};

/*====> Write llms.txt and llms-full.txt <====*/
let index = ['# Phenix Blocks', '', '> A WordPress plugin: a utility-first CSS framework, a Gutenberg block library, editor controls, a Data Manager for post types, taxonomies and custom fields, and abilities for AI agents. Supports RTL.', '',
             'Agents building with Phenix should read the phenix-blocks skill first: https://github.com/EngCode/phenix-blocks/tree/main/skills/phenix-blocks', ''],
    full  = [...index];

sections.forEach(folder => {
    index.push(`## ${structure[folder].text}`, '');
    [{ page: `${folder}/` }, ...listPages(folder, structure[folder].items)].map(readPage).forEach(page => {
        index.push(`${'  '.repeat(page.inside.length)}- [${page.title}](${page.url})${page.intro ? `: ${page.intro}` : ''}`);
        full.push(`---`, '', `Source: ${page.url}`, ...(page.inside.length ? [`Inside: ${[structure[folder].text, ...page.inside].join(' > ')}`] : []), '', page.body, '');
    });
    index.push('');
});

fs.writeFileSync(path.join(dist, 'llms.txt'), index.join('\n'));
fs.writeFileSync(path.join(dist, 'llms-full.txt'), full.join('\n'));
console.log(`llms: wrote llms.txt and llms-full.txt (${full.length} lines)`);
