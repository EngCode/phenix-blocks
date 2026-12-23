<script setup lang="ts">
/**======> Reference By Comment <======
 * ===> 01 - Page Data
 * ===> 02 - Hero
 * ===> 03 - Numbers
 * ===> 04 - Why Phenix
 * ===> 05 - What You Get
 * ===> 06 - AI Agents
 * ===> 07 - Install
*/
import { withBase } from 'vitepress';

/*====> Page Data <====*/
const playground = 'https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/EngCode/phenix-blocks/main/docs/public/blueprint.json',
      github     = 'https://github.com/EngCode/phenix-blocks';

//====> Icon Paths (24px stroke icons) <====//
const icons: Record<string, string> = {
    blocks   : 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    sliders  : 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4',
    link     : 'M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1',
    layout   : 'M3 4h18v16H3zM3 9h18M9 9v11',
    grid     : 'M4 4h16v16H4zM4 12h16M12 4v16M8 4v16M16 4v16',
    code     : 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
    database : 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
    gauge    : 'M12 14l4-4M4 18a9 9 0 1 1 16 0',
    cart     : 'M3 4h2l2.4 11h11L21 8H6.2M9 20h0M18 20h0',
    language : 'M4 5h8M8 3v2M6 5c0 4 3 7 6 8M10 5c0 4-3 7-6 9M13 20l4-9 4 9M14.5 17h5',
    agent    : 'M12 3v3M5 9h14v10H5zM9 13h0M15 13h0M9 16h6M3 13v2M21 13v2',
    check    : 'M5 12l4 4 10-10',
};

//====> Numbers Taken From the Code <====//
const numbers = [
    { value: '6.8+', label: 'WordPress' },
    { value: '0–100', label: 'spacing scale' },
    { value: '12', label: 'grid columns' },
    { value: '4', label: 'breakpoints' },
    { value: '18', label: 'agent abilities' },
    { value: 'LTR + RTL', label: 'every stylesheet' },
];

//====> Reasons <====//
const reasons = [
    { title: 'Learn it once', text: 'The same classes drive the CSS framework, every block option and the front-end runtime. Block attributes map one to one to classes.' },
    { title: 'Right to left from the start', text: 'Every stylesheet has an RTL build that loads on RTL sites, Arabic fonts are bundled, and the plugin is translated into Arabic.' },
    { title: 'Made for agents', text: 'Pages are plain block markup with predictable classes. An agent can write a page, check that the editor accepts it, and only then save it.' },
    { title: 'Built on real sites', text: 'Phenix has run the maintainer\'s client and network sites for years. The agent skill\'s examples come from their pages.' },
];

//====> Features With Their Docs Pages <====//
const features = [
    { icon: 'blocks', title: 'Blocks', text: 'Layout, content, navigation, dynamic and interactive blocks, grouped under "Phenix" in the inserter.', link: '/blocks/' },
    { icon: 'sliders', title: 'Block options', text: 'One set of controls on every block: spacing, sizes, colours, typography, flexbox, position, effects, animations and sliders, per screen size.', link: '/editor/block-options/editor-introduction' },
    { icon: 'link', title: 'Dynamic values', text: 'Bind block text, links and images to post fields, custom fields and site data.', link: '/editor/block-options/dynamic-values' },
    { icon: 'layout', title: 'Patterns', text: 'Ready-made sections and full pages: hero, features, pricing, team, testimonials, FAQ, contact.', link: '/editor/patterns' },
    { icon: 'grid', title: 'CSS framework', text: 'Utility classes on a 0 to 100 spacing scale, a 12-column grid, components and helpers.', link: '/design-system/' },
    { icon: 'code', title: 'Front-end runtime', text: 'window.Phenix in TypeScript: menus, popups, tabs, sliders, sticky elements, counters, animations, form validation.', link: '/design-system/javascript/typescript-overview' },
    { icon: 'database', title: 'Data Manager', text: 'Post types, taxonomies, custom fields, theme parts and menu locations from one screen, with JSON import and export.', link: '/editor/data-manager/' },
    { icon: 'gauge', title: 'Optimization', text: 'Optional clean-up of head tags, scripts, styles and images, a page loader and a spacing collector.', link: '/editor/optimization' },
    { icon: 'cart', title: 'WooCommerce', text: 'Theme support, product query and cart helpers, loaded only when WooCommerce is active.', link: '/getting-started/general-settings' },
    { icon: 'language', title: 'English and Arabic', text: 'Translation-ready under the pds-blocks text domain, with an Arabic translation included.', link: '/getting-started/general-settings' },
];

//====> Agent Pieces <====//
const agentParts = [
    { title: 'The skill', text: 'The block grammar, every Phenix class, the spacing and breakpoint rules and 30 checked sections from real sites.', link: 'https://github.com/EngCode/phenix-blocks/tree/main/skills/phenix-blocks', external: true },
    { title: 'The abilities', text: '18 actions on the WordPress Abilities API: read blocks, patterns and tokens, check markup, create pages and Data Manager items.', link: '/developer/abilities' },
    { title: 'The blueprint', text: 'A WordPress Playground blueprint that installs Phenix Blocks, for Playground and for studio create.', link: '/agents/' },
    { title: 'llms.txt', text: 'These docs as plain text for agents: an index and a full file, built with the site.', link: '/llms.txt', external: true },
];

//====> Install Steps <====//
const steps = [
    { title: 'Download', text: 'Get the latest zip from GitHub Releases. Built CSS and JavaScript are included.', link: 'https://github.com/EngCode/phenix-blocks/releases' },
    { title: 'Upload', text: 'Plugins → Add New Plugin → Upload Plugin, then activate it.' },
    { title: 'Set up', text: 'Open Design System in the admin menu and choose fonts, icons and the features you need.' },
    { title: 'Build', text: 'Add Phenix blocks from the inserter, start from a pattern, or import the demo content.' },
];

//====> Resolve a Docs Link Against the Site Base <====//
const href = (link: string) => link.startsWith('http') ? link : withBase(link);
</script>

<template>
    <div class="px-home">
        <!--====> Hero <====-->
        <section class="px-hero">
            <div class="px-hero-text">
                <p class="px-eyebrow">Phenix Design System · WordPress plugin</p>
                <h1 class="px-hero-title">Build WordPress sites with <span class="px-gradient-text">one class vocabulary</span></h1>
                <p class="px-hero-lead">Phenix Blocks adds layout, content and interactive blocks, a utility-first CSS framework and a front-end runtime to WordPress. Every block speaks the same classes, so a layout reads the same in the editor, on the front end and in the saved markup.</p>
                <div class="px-actions">
                    <a class="px-btn px-btn-brand" :href="href('/getting-started/')">Get started</a>
                    <a class="px-btn px-btn-alt" :href="href('/blocks/')">Browse the blocks</a>
                    <a class="px-btn px-btn-ghost" :href="playground" target="_blank" rel="noopener">Try it in Playground ↗</a>
                </div>
                <p class="px-hero-meta">WordPress 6.8+ · PHP 8.0+ · LTR and RTL · GPLv2 or later · <a :href="github" target="_blank" rel="noopener">GitHub</a></p>
            </div>

            <!--===> Code Window <===-->
            <div class="px-hero-visual" aria-hidden="true">
                <div class="px-window">
                    <div class="px-window-bar"><i></i><i></i><i></i><span>section.html</span></div>
<pre class="px-code"><span class="c">&lt;!-- wp:phenix/column {"size":"12","responsive":{"size-md":"6"}} --&gt;</span>
<span class="t">&lt;div</span> <span class="a">class</span>=<span class="s">"wp-block-phenix-column col-12 col-md-6"</span><span class="t">&gt;</span>
  <span class="c">&lt;!-- wp:phenix/text {"style":{"support":["enable-margin"],"mb":5}} --&gt;</span>
  <span class="t">&lt;p</span> <span class="a">class</span>=<span class="s">"wp-block-phenix-text paragraph mb-5"</span><span class="t">&gt;</span>
    Section label
  <span class="t">&lt;/p&gt;</span>
  <span class="c">&lt;!-- /wp:phenix/text --&gt;</span>
<span class="t">&lt;/div&gt;</span>
<span class="c">&lt;!-- /wp:phenix/column --&gt;</span></pre>
                </div>
                <div class="px-map">
                    <div><code>size-md: 6</code><span>→</span><code class="px-chip">col-md-6</code></div>
                    <div><code>mb: 5</code><span>→</span><code class="px-chip">mb-5</code></div>
                    <div><code>size: 12</code><span>→</span><code class="px-chip">col-12</code></div>
                </div>
            </div>
        </section>

        <!--====> Numbers <====-->
        <section class="px-numbers">
            <div v-for="item in numbers" :key="item.label" class="px-number">
                <strong>{{ item.value }}</strong>
                <span>{{ item.label }}</span>
            </div>
        </section>

        <!--====> Why Phenix <====-->
        <section class="px-section">
            <header class="px-section-head">
                <p class="px-eyebrow">Why Phenix</p>
                <h2>One system for the CSS, the blocks and the scripts</h2>
            </header>
            <div class="px-reasons">
                <div v-for="(item, index) in reasons" :key="item.title" class="px-reason">
                    <span class="px-reason-num">0{{ index + 1 }}</span>
                    <h3>{{ item.title }}</h3>
                    <p>{{ item.text }}</p>
                </div>
            </div>
        </section>

        <!--====> What You Get <====-->
        <section class="px-section">
            <header class="px-section-head">
                <p class="px-eyebrow">What you get</p>
                <h2>Everything a site needs, in one plugin</h2>
                <p>The plugin is the engine, the theme is the paint. Logic, CSS and scripts live in the plugin; a theme supplies theme.json, template parts and colours. Switch the theme and the blocks keep working.</p>
            </header>
            <div class="px-features">
                <a v-for="item in features" :key="item.title" class="px-feature" :href="href(item.link)">
                    <span class="px-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path :d="icons[item.icon]" /></svg></span>
                    <h3>{{ item.title }}</h3>
                    <p>{{ item.text }}</p>
                    <span class="px-more">Read more →</span>
                </a>
            </div>
        </section>

        <!--====> AI Agents <====-->
        <section class="px-agents">
            <div class="px-agents-text">
                <p class="px-eyebrow">Build with AI agents</p>
                <h2>Pages an agent can write, check and save</h2>
                <p>An agent writes a page as a block tree, the skill's checker turns it into markup with the blocks' real <code>save()</code> and reports invalid blocks, unknown attributes and classes no stylesheet defines. The editor opens the result without "invalid content".</p>
                <div class="px-actions">
                    <a class="px-btn px-btn-brand" :href="href('/agents/')">Agent guides</a>
                    <a class="px-btn px-btn-ghost" :href="playground" target="_blank" rel="noopener">Open the blueprint ↗</a>
                </div>
            </div>
            <div class="px-agents-grid">
                <a v-for="item in agentParts" :key="item.title" class="px-agent-card" :href="href(item.link)" :target="item.external ? '_blank' : undefined" rel="noopener">
                    <h3>{{ item.title }}</h3>
                    <p>{{ item.text }}</p>
                </a>
            </div>
        </section>

        <!--====> Install <====-->
        <section class="px-section">
            <header class="px-section-head">
                <p class="px-eyebrow">Install</p>
                <h2>Up and running in four steps</h2>
            </header>
            <ol class="px-steps">
                <li v-for="(item, index) in steps" :key="item.title">
                    <span class="px-step-num">{{ index + 1 }}</span>
                    <h3>{{ item.title }}</h3>
                    <p>{{ item.text }}</p>
                    <a v-if="item.link" class="px-more" :href="item.link" target="_blank" rel="noopener">Releases ↗</a>
                </li>
            </ol>
            <div class="px-cta">
                <div>
                    <h2>Read the docs your way</h2>
                    <p>User guides for content editors, the design system for front-end work, and a developer section for hooks, options, editor controls and the agent abilities.</p>
                </div>
                <div class="px-actions">
                    <a class="px-btn px-btn-brand" :href="href('/getting-started/installation')">Installation guide</a>
                    <a class="px-btn px-btn-alt" :href="href('/design-system/')">Design system</a>
                    <a class="px-btn px-btn-alt" :href="href('/developer/')">Developer</a>
                </div>
            </div>
        </section>
    </div>
</template>
