<script setup lang="ts">
/**======> Reference By Comment <======
 * ===> 01 - Hero with the Builder
 * ===> 02 - Ready-Made Sections
 * ===> 03 - Both Directions
 * ===> 04 - What Is in the Plugin
 * ===> 05 - AI Agents
 * ===> 06 - Install
*/
import { useData, withBase } from 'vitepress';
import { computed, ref } from 'vue';
import PhenixFrame from './PhenixFrame.vue';
import type { Item } from './trail';
import hero from '../../examples/pattern-hero-split.out.html?raw';
import features from '../../examples/pattern-features-grid.out.html?raw';
import pricing from '../../examples/pattern-pricing.out.html?raw';
import testimonials from '../../examples/pattern-testimonials.out.html?raw';
import faq from '../../examples/pattern-faq.out.html?raw';
import english from '../../examples/home-english.out.html?raw';
import arabic from '../../examples/home-arabic.out.html?raw';

const playground = 'https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/EngCode/phenix-blocks/main/docs/public/blueprint.json',
      github     = 'https://github.com/EngCode/phenix-blocks';
const href = (link: string) => link.startsWith('http') ? link : withBase(link);

/*====> Builder: Each Choice Is an Editor Option, the Attribute the Block Saves and the Class on the Page <====*/
const options = [
    { name: 'Columns', attribute: (value: string) => `"cols-md": ${value.slice(-1)}`, choices: [['1', 'row-cols-md-1'], ['2', 'row-cols-md-2'], ['3', 'row-cols-md-3']] },
    { name: 'Gap', attribute: (value: string) => `"gpx": ${value.slice(4)}`, choices: [['10', 'gpx-10'], ['20', 'gpx-20'], ['40', 'gpx-40']] },
    { name: 'Background', attribute: (value: string) => `"background": { "value": "${value}" }`, choices: [['White', 'bg-white'], ['Soft blue', 'bg-offwhite-primary'], ['Blue', 'bg-primary']] },
    { name: 'Corners', attribute: (value: string) => `"radius": "${value}"`, choices: [['Square', 'radius-none'], ['Medium', 'radius-md'], ['Round', 'radius-xxl']] },
    { name: 'Text align', attribute: (value: string) => `"align": "${value}"`, choices: [['Start', 'tx-align-start'], ['Center', 'tx-align-center'], ['End', 'tx-align-end']] },
];
const chosen = ref(['row-cols-md-3', 'gpx-20', 'bg-white', 'radius-xxl', 'tx-align-start']), last = ref(2);
const choose = (index: number, value: string) => { chosen.value[index] = value; last.value = index; };
const cards = [['fas fa-pen-ruler', 'Design', 'Pages drawn around what people need.'], ['fas fa-cubes', 'Build', 'Blocks your team can edit.'], ['fas fa-rocket', 'Launch', 'Fast, on every screen.']];
const built = computed(() => {
    const [columns, gap, background, radius, align] = chosen.value, blue = background === 'bg-primary';
    return `<div class="pd-30 radius-xl" style="background:#eaf0fb"><div class="row ${columns} ${gap} gpy-20 gpy-fix">${cards.map(([icon, name, words]) => `<div class="col"><div class="${background} ${radius} ${align} h-100 pd-25 ${blue ? 'color-white' : ''}"><i class="${icon} fs-24 mb-15 ${blue ? '' : 'color-primary'}"></i><h3 class="fs-20 weight-bold mb-5">${name}</h3><p class="fs-16 mb-0 ${blue ? '' : 'color-gray'}">${words}</p></div></div>`).join('')}</div></div>`;
});

/*====> Ready-Made Sections, as the Plugin Prints Them <====*/
const sections = [['Hero', hero], ['Features', features], ['Pricing', pricing], ['Testimonials', testimonials], ['Questions', faq]];
const section = ref(0);

/*====> The Blocks by Purpose, from the Docs Sidebar <====*/
const { theme } = useData();
const blocks = computed(() => (theme.value.sidebar['/blocks/'][0].items as Item[]).filter(group => !group.link && group.text !== 'Older blocks'));

const rest = [
    { title: 'Data Manager', text: 'Post types, taxonomies, custom fields and menu locations, made on one screen without code.', link: '/editor/data-manager/' },
    { title: 'Dynamic values', text: 'Fill any text, link or picture from a post, a custom field or the site’s settings.', link: '/editor/block-options/dynamic-values' },
    { title: 'Optimization', text: 'Switches that remove the scripts, styles and head tags your site doesn’t use.', link: '/editor/optimization' },
    { title: 'Front-end scripts', text: 'Menus, popups, tabs, sliders and form checks, ready in window.Phenix.', link: '/design-system/javascript/typescript-overview' },
];

const agentLinks = [
    { title: 'The skill', text: 'Block grammar, every class, and 30 checked sections from real sites', link: `${github}/tree/main/skills/phenix-blocks` },
    { title: '18 abilities', text: 'Read, check and create pages through the WordPress Abilities API', link: '/developer/abilities' },
    { title: 'llms.txt', text: 'These docs as plain text, live examples included', link: '/llms.txt' },
];
</script>

<template>
    <div class="px-home">
        <!--====> Hero with the Builder <====-->
        <section class="px-hero">
            <div class="px-wrap">
                <div class="px-hero-text">
                    <h1>Blocks and design system for WordPress</h1>
                    <div>
                        <p>Set a gap, a color or a corner in the editor, and Phenix writes one readable class. The same class works in your theme, in your own HTML and in a page an AI agent writes.</p>
                        <div class="px-actions">
                            <a class="px-btn px-btn-light" :href="href('/getting-started/installation')">Get started</a>
                            <a class="px-btn px-btn-line" :href="playground" target="_blank" rel="noopener">Try it in your browser</a>
                        </div>
                    </div>
                </div>

                <div class="px-builder">
                    <div class="px-builder-options">
                        <fieldset v-for="(option, index) in options" :key="option.name">
                            <legend>{{ option.name }}</legend>
                            <button v-for="[label, value] in option.choices" :key="value" type="button" :aria-pressed="chosen[index] === value" @click="choose(index, value)">{{ label }}</button>
                        </fieldset>
                    </div>
                    <PhenixFrame class="px-builder-page" :html="built" title="Three cards made with Phenix classes" :min-height="250" :padding="0" still />
                    <dl class="px-builder-code" aria-live="polite">
                        <div><dt>The block saves</dt><dd><code>{{ options[last].attribute(chosen[last]) }}</code></dd></div>
                        <div><dt>The page gets</dt><dd><code>class="{{ chosen[last] }}"</code></dd></div>
                    </dl>
                </div>
            </div>
        </section>

        <!--====> Ready-Made Sections <====-->
        <section class="px-band">
            <div class="px-wrap">
                <header class="px-head">
                    <h2>Start from sections that already look finished</h2>
                    <p>Fourteen sections and four full pages come with the plugin. They take your theme’s colors, and every word and picture is a block you can change. These are the real ones, running here. <a :href="href('/editor/patterns')">See them all</a></p>
                </header>
                <div class="px-pick" role="group" aria-label="Section to show">
                    <button v-for="([label], index) in sections" :key="label" type="button" :aria-pressed="section === index" @click="section = index">{{ label }}</button>
                </div>
                <div class="px-sheet"><PhenixFrame :key="section" :html="sections[section][1]" :title="`${sections[section][0]} section`" :width="1240" :fluid-below="640" :min-height="420" :padding="0" calm /></div>
            </div>
        </section>

        <!--====> Both Directions <====-->
        <section class="px-band px-both">
            <div class="px-wrap">
                <header class="px-head">
                    <h2>Right to left is built in, not added later</h2>
                    <p>Spacing, icons, menus and sliders turn around by themselves on Arabic sites. The Somar font covers both scripts, and the plugin itself is translated into Arabic.</p>
                </header>
                <div class="px-pair">
                    <div class="px-sheet"><PhenixFrame :html="english" title="A section in English" :width="620" :fluid-below="560" :padding="30" /></div>
                    <div class="px-sheet"><PhenixFrame :html="arabic" title="The same section in Arabic" :width="620" :fluid-below="560" :padding="30" rtl /></div>
                </div>
            </div>
        </section>

        <!--====> What Is in the Plugin <====-->
        <section class="px-band">
            <div class="px-wrap">
                <header class="px-head">
                    <h2>Every block, and what it is for</h2>
                    <p>All of them share the same options for spacing, sizes, colors, text and motion, and each can be set per screen.</p>
                </header>
                <div class="px-index">
                    <div v-for="group in blocks" :key="group.text">
                        <h3>{{ group.text }}</h3>
                        <ul><li v-for="item in group.items" :key="item.link"><a :href="href(item.link || '')">{{ item.text }}</a></li></ul>
                    </div>
                </div>
                <ul class="px-rest">
                    <li v-for="item in rest" :key="item.title"><a :href="href(item.link)"><h3>{{ item.title }}</h3><p>{{ item.text }}</p></a></li>
                </ul>
            </div>
        </section>

        <!--====> AI Agents <====-->
        <section class="px-band px-agents">
            <div class="px-wrap">
                <div>
                    <h2>Agents write it, the checker reads it, the editor opens it</h2>
                    <p>An agent describes a page as a tree of blocks. The checker saves it with the blocks’ own code, then reports any invalid block or class that has no CSS, before anything reaches your site.</p>
                    <a class="px-btn px-btn-light" :href="href('/agents/')">Guides for agents</a>
                </div>
                <div>
<pre tabindex="0"><span>$ node skills/phenix-blocks/scripts/check.mjs page.json</span>
FAIL page.json
     classes with no CSS: mx-auto

<span>$ node skills/phenix-blocks/scripts/check.mjs page.json</span>
ok   page.json
1 of 1 passed</pre>
                    <ul><li v-for="item in agentLinks" :key="item.title"><a :href="href(item.link)" :target="item.link.endsWith('.txt') ? '_blank' : undefined"><strong>{{ item.title }}</strong> {{ item.text }}</a></li></ul>
                </div>
            </div>
        </section>

        <!--====> Install <====-->
        <section class="px-band px-install">
            <div class="px-wrap">
                <h2>Install it in three steps</h2>
                <ol>
                    <li><h3>Download</h3><p>Get the latest zip from <a :href="`${github}/releases`" target="_blank" rel="noopener">GitHub Releases</a>.</p></li>
                    <li><h3>Upload</h3><p>In WordPress: Plugins, Add New Plugin, Upload Plugin, then activate it.</p></li>
                    <li><h3>Build a page</h3><p>Add a new page, choose Home Page, and change the words. The <a :href="href('/getting-started/first-page')">first-page guide</a> shows each step.</p></li>
                </ol>
                <p class="px-needs">Needs WordPress 6.8 and PHP 8.0 or later. Free, under the GPL. <a :href="github" target="_blank" rel="noopener">Source on GitHub</a></p>
            </div>
        </section>
    </div>
</template>
