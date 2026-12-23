/**======> Reference By Comment <======
 * ===> 01 - Page Title
 * ===> 02 - Sidebar from structure.json
*/

//====> The reading order and the parent → child tree of every section, from structure.json: the sidebar, the trail above the
// title, the block family tree and the previous/next links all come from it. npm run docs:check fails when a page is not in it <====//
import fs from 'node:fs';
import path from 'node:path';
import type { DefaultTheme } from 'vitepress';

type Entry = string | { page?: string; text?: string; open?: boolean; items?: Entry[] };
type Section = { text: string; items: Entry[] };

const docsRoot = path.resolve(__dirname, '..');
export const structure: Record<string, Section> = JSON.parse(fs.readFileSync(path.join(__dirname, 'structure.json'), 'utf8'));

/*====> Page Title from Front Matter, Falling Back to the First Heading or the File Name <====*/
const pageTitle = (page: string): string => {
    const file = path.join(docsRoot, page.endsWith('/') ? `${page}index.md` : `${page}.md`);
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
    const front = text.match(/^---\n([\s\S]*?)\n---/)?.[1] || '';
    const title = front.match(/^title:\s*"?(.*?)"?\s*$/m)?.[1] || text.match(/^# (.+)$/m)?.[1] || path.basename(file, '.md');
    return title.replace(/\\"/g, '"');
};

/*====> Sidebar Items: Pages, Pages with Children, and Titled Groups <====*/
const sidebarItems = (folder: string, entries: Entry[]): DefaultTheme.SidebarItem[] => entries.map(entry => {
    if (typeof entry === 'string') return { text: pageTitle(`${folder}/${entry}`), link: `/${folder}/${entry}` };
    const items = sidebarItems(folder, entry.items || []);
    if (entry.page) return { text: pageTitle(`${folder}/${entry.page}`), link: `/${folder}/${entry.page}`, collapsed: true, items };
    return { text: entry.text, collapsed: !entry.open, items };
});

export const sidebar: DefaultTheme.Sidebar = Object.fromEntries(Object.entries(structure).map(([folder, section]) => [
    `/${folder}/`, [{ text: section.text, items: [{ text: 'Overview', link: `/${folder}/` }, ...sidebarItems(folder, section.items)] }],
]));
