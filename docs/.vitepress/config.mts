import { defineConfig } from 'vitepress';
import { copyPhenixAssets, liveExamples, phenixAssets } from './live.mts';
import { sidebar } from './structure.mts';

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
        //===> Somar Sans, the font the plugin ships: the landing page is set in it <===//
        ['link', { rel: 'stylesheet', href: `${base}phenix/webfonts/somar-sans.css` }],
        ['meta', { name: 'theme-color', content: '#1a69f4' }],
    ],
    cleanUrls: true,
    srcExclude: ['todo.md', 'examples/**'],
    sitemap: site ? { hostname: `${site}/` } : undefined,
    transformHead: ({ pageData }) => site && pageData.relativePath && !pageData.isNotFound ? [['link', { rel: 'canonical', href: `${site}/${pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')}` }]] : [],
    lastUpdated: true,
    //===> Live examples: ```html live fences (live.mts) <===//
    markdown: { config: liveExamples },
    vite: { plugins: [phenixAssets(base)] },
    buildEnd: ({ outDir }) => copyPhenixAssets(outDir),
    themeConfig: {
        logo: '/logo.svg',
        nav: [
            { text: 'Getting started', link: '/getting-started/' },
            { text: 'Design system', link: '/design-system/' },
            { text: 'Blocks', link: '/blocks/' },
            { text: 'Editor & admin', link: '/editor/' },
            { text: 'Developer', link: '/developer/' },
            { text: 'AI agents', link: '/agents/' },
            { text: 'Releases', items: [{ text: 'Changelog', link: '/changelog' }, { text: 'Migration from v1', link: '/migration/' }] },
        ],
        //===> Order and nesting of the pages: structure.json <===//
        sidebar,
        search: { provider: 'local' },
        socialLinks: [{ icon: 'github', link: 'https://github.com/EngCode/phenix-blocks' }],
        editLink: { pattern: 'https://github.com/EngCode/phenix-blocks/edit/v2.0.0-alpha/docs/:path', text: 'Edit this page on GitHub' },
        outline: { level: [2, 3] },
        footer: { message: 'Phenix Blocks, the WordPress plugin of the Phenix Design System.', copyright: 'By <a href="https://phenixthemes.com" target="_blank" rel="noopener">Phenix Themes</a>' },
    },
});
