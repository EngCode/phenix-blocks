import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type DefaultTheme } from 'vitepress';

//===> Docs root (this file lives in docs/.vitepress) <===//
const docsRoot = path.resolve(__dirname, '..');

//===> Page title from front matter, falling back to the first heading or the file name <===//
const pageTitle = (file: string): string => {
    const text = fs.readFileSync(file, 'utf8');
    const front = text.match(/^---\n([\s\S]*?)\n---/)?.[1] || '';
    const title = front.match(/^title:\s*"?(.*?)"?\s*$/m)?.[1] || text.match(/^# (.+)$/m)?.[1] || path.basename(file, '.md');
    return title.replace(/\\"/g, '"');
};

//===> Sidebar items for a folder: its index first, then pages A–Z, then sub-folders as groups <===//
const folderItems = (folder: string, labels: Record<string, string> = {}): DefaultTheme.SidebarItem[] => {
    const dir = path.join(docsRoot, folder);
    if (!fs.existsSync(dir)) return [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const pages = entries.filter(e => e.isFile() && e.name.endsWith('.md') && e.name !== 'index.md')
        .map(e => ({ text: pageTitle(path.join(dir, e.name)), link: `/${folder}/${e.name.replace(/\.md$/, '')}` }))
        .sort((a, b) => a.text.localeCompare(b.text));
    const groups = entries.filter(e => e.isDirectory())
        .map(e => ({ text: labels[e.name] || e.name, collapsed: true, items: folderItems(`${folder}/${e.name}`) }))
        .filter(g => g.items.length)
        .sort((a, b) => a.text.localeCompare(b.text));
    const index = fs.existsSync(path.join(dir, 'index.md')) ? [{ text: 'Overview', link: `/${folder}/` }] : [];
    return [...index, ...pages, ...groups];
};

const designLabels = {
    'getting-started': 'Getting started', grid: 'Grid layout', content: 'Content', components: 'CSS components',
    'js-components': 'JS components', forms: 'Forms', utilities: 'Utilities', helpers: 'Helpers', sass: 'Sass', javascript: 'JavaScript API',
};

//===> Site base, also used for the favicon link <===//
const base = process.env.DOCS_BASE || '/phenix-blocks/';

//===> Public address: both builds (Cloudflare and GitHub Pages) name design.phenixthemes.com: adds the sitemap and the canonical links <===//
const site = (process.env.DOCS_URL || '').replace(/\/$/, '');

export default defineConfig({
    title: 'Phenix Blocks',
    description: 'Phenix Design System and the Phenix Blocks WordPress plugin',
    lang: 'en-US',
    //===> GitHub Pages serves the repo at /phenix-blocks/; DOCS_BASE overrides it ("/" on design.phenixthemes.com and locally) <===//
    base,
    head: [
        ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}logo.svg` }],
        ['meta', { name: 'theme-color', content: '#1a69f4' }],
    ],
    cleanUrls: true,
    srcExclude: ['todo.md'],
    sitemap: site ? { hostname: `${site}/` } : undefined,
    transformHead: ({ pageData }) => site && pageData.relativePath && !pageData.isNotFound ? [['link', { rel: 'canonical', href: `${site}/${pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')}` }]] : [],
    lastUpdated: true,
    themeConfig: {
        logo: '/logo.svg',
        nav: [
            { text: 'Getting started', link: '/getting-started/' },
            { text: 'Design system', link: '/design-system/' },
            { text: 'Blocks', link: '/blocks/' },
            { text: 'Editor & admin', link: '/editor/' },
            { text: 'Developer', link: '/developer/' },
            { text: 'AI agents', link: '/agents/' },
            { text: 'Migration', link: '/migration/' },
            { text: 'Changelog', link: '/changelog' },
        ],
        sidebar: {
            '/getting-started/': [{ text: 'Getting started', items: [
                { text: 'Overview', link: '/getting-started/' },
                { text: 'Installation', link: '/getting-started/installation' },
                { text: 'Build Your First Page', link: '/getting-started/first-page' },
                { text: 'General Settings', link: '/getting-started/general-settings' },
                { text: 'Theme Customizing', link: '/getting-started/theme-customizing' },
            ] }],
            '/design-system/': [{ text: 'Design system', items: folderItems('design-system', designLabels) }],
            '/blocks/': [{ text: 'Blocks', items: folderItems('blocks') }],
            '/editor/': [{ text: 'Editor & admin', items: folderItems('editor', { 'block-options': 'Block options', 'data-manager': 'Data Manager' }) }],
            '/developer/': [{ text: 'Developer', items: folderItems('developer', { tools: 'Developer tools' }) }],
            '/agents/': [{ text: 'AI agents', items: folderItems('agents') }],
            '/migration/': [{ text: 'Migration', items: folderItems('migration') }],
        },
        search: { provider: 'local' },
        socialLinks: [{ icon: 'github', link: 'https://github.com/EngCode/phenix-blocks' }],
        editLink: { pattern: 'https://github.com/EngCode/phenix-blocks/edit/v2.0.0-alpha/docs/:path', text: 'Edit this page on GitHub' },
        outline: { level: [2, 3] },
        footer: { message: 'Phenix Blocks, the WordPress plugin of the Phenix Design System.', copyright: 'By <a href="https://phenixthemes.com" target="_blank" rel="noopener">Phenix Themes</a>' },
    },
});
