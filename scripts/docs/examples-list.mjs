/**======> Reference By Comment <======
 * ===> 01 - Short Forms
 * ===> 02 - Ready-Made Patterns
 * ===> 03 - Tabs
*/
import fs from 'node:fs';

//====> The live examples of the block pages, as block trees: [block, attributes, inner blocks]. npm run docs:examples saves them <====//

/*====> Short Forms <====*/
const color = value => ({ type: 'color', value });
const text = (content, typography = {}, style = {}) => ['text', { content, typography, style: { support: ['enable-margin'], mb: 0, ...style } }];
const title = (content, tagName = 'h3', typography = {}, style = {}) => ['text', { type: 'headline', tagName, content, typography: { size: 'fs-20', weight: 'weight-bold', ...typography }, style: { support: ['enable-margin'], mb: 10, ...style } }];
const muted = content => text(content, { size: 'fs-16', lineheight: 'lineheight-160', color: 'color-gray' });
const box = { support: ['enable-padding', 'enable-radius', 'enable-border'], pdt: 25, pdb: 25, pds: 25, pde: 25, radius: 'radius-md', background: color('bg-white'), 'border-top': 1, 'border-bottom': 1, 'border-start': 1, 'border-end': 1, 'border-style': 'border-solid', 'border-color': color('border-alpha-10') };

/*====> Ready-Made Patterns: the Trees the Plugin's Own Patterns Are Built from <====*/
const treesDir = new URL('../patterns/trees/', import.meta.url);
const short = ({ name, attributes = {}, innerBlocks = [] }) => [name.replace('phenix/', ''), attributes, innerBlocks.map(short)];
const patterns = Object.fromEntries(fs.readdirSync(treesDir).filter(name => name.endsWith('.json')).map(name => [
    `pattern-${name.replace('.json', '')}`,
    [short(JSON.parse(fs.readFileSync(new URL(name, treesDir), 'utf8').replaceAll('https://pds-pattern-images.invalid/', '%img%/').replaceAll('https://pds-pattern-home.invalid/', '/')))],
]));

//===> The Same Section in Both Directions, for the Landing Page <===//
const twoWays = (heading, words, list, label, arrow) => [
    title(heading, 'h2', { size: 'fs-28', lineheight: 'lineheight-130' }, { mb: 15 }),
    text(words, { size: 'fs-17', lineheight: 'lineheight-160', color: 'color-gray' }, { mb: 20 }),
    ...list.map((item, index) => text(item, { size: 'fs-17' }, { mb: index === list.length - 1 ? 25 : 10, hasIcon: true, icon: 'fas fa-circle-check' })),
    ['button', { label, type: 'btn btn-icon', icon: `fas ${arrow}`, iconEnd: true, isLink: true, url: '/contact/', style: { background: color('bg-primary'), support: ['enable-radius'], radius: 'radius-md' } }],
];

/*====> Tabs <====*/
const tabButton = (label, id, more = {}) => ['tab-button', {
    label, url: `#${id}`, size: 'small', outline: 'outline',
    ...more,
    style: { background: color('bg-primary'), support: ['enable-margin', 'enable-radius'], me: 10, mb: 10, radius: 'radius-md', ...more.style },
}];
const tabPanel = (id, first, ...inner) => ['tab-panel', { id, ...(first ? { isActive: true } : {}) }, inner];
const tabs = (attributes, navigation, buttons, panels, content) => [['tabs', attributes, [['tabs-navigation', { isFlexbox: true, ...navigation }, buttons], ['tabs-panels', panels, content]]]];
const navSpace = { style: { support: ['enable-margin'], mb: 15 } };

export const examples = {
    ...patterns,
    'home-english': twoWays('We build sites that are easy to run', 'A short talk about your work is enough to start. We take care of the rest.', ['Pages your team can edit', 'Good on every phone', 'Help when you need it'], 'Contact us', 'fa-arrow-right'),
    'home-arabic': twoWays('نبني مواقع سهلة الإدارة', 'يكفي حديث قصير عن عملك لنبدأ، ونحن نتولى الباقي.', ['صفحات يستطيع فريقك تعديلها', 'تظهر جيدًا على كل هاتف', 'مساعدة عندما تحتاجها'], 'تواصل معنا', 'fa-arrow-left'),

    'tabs': tabs({}, navSpace,
        [tabButton('Design', 'tab-design'), tabButton('Build', 'tab-build'), tabButton('Launch', 'tab-launch')], { style: box },
        [
            tabPanel('tab-design', true, title('Start with the pages people need'), muted('We draw the home page, a service page and the contact page first, then share them for your comments.')),
            tabPanel('tab-build', false, title('Built in the block editor'), muted('Every section is made of blocks, so your team can change the words and pictures without a developer.')),
            tabPanel('tab-launch', false, title('Ready to go live'), muted('We check speed, phones and right-to-left pages, then move the site to your domain.')),
        ]),
    'tabs-side': tabs({ layout: 'side' }, { size: '12', responsive: { 'size-md': '3' }, flexbox: { stacked: 'flow-columns' } },
        [tabButton('Shipping', 'side-shipping', { style: { me: 0 } }), tabButton('Returns', 'side-returns', { style: { me: 0 } }), tabButton('Payment', 'side-payment', { style: { me: 0 } })], { size: '12', responsive: { 'size-md': '9' }, style: box },
        [
            tabPanel('side-shipping', true, title('Shipping'), muted('Orders leave our store within two working days. You get a message with the tracking number.')),
            tabPanel('side-returns', false, title('Returns'), muted('Send anything back within 14 days, unused and in its box, and we return the price.')),
            tabPanel('side-payment', false, title('Payment'), muted('Pay by card, by bank transfer, or in cash when the order arrives.')),
        ]),
    'tabs-navigation': tabs({}, { flexbox: { align: 'align-center-x' }, style: { support: ['enable-margin', 'enable-padding', 'enable-radius'], mb: 20, pdt: 10, pds: 10, radius: 'radius-md', background: color('bg-offwhite-primary') } },
        [tabButton('Monthly', 'nav-monthly', { outline: '' }), tabButton('Yearly', 'nav-yearly', { outline: '' })], {},
        [
            tabPanel('nav-monthly', true, title('$19 a month', 'h3', { align: 'tx-align-center' }), text('Cancel at any time.', { align: 'tx-align-center', color: 'color-gray' })),
            tabPanel('nav-yearly', false, title('$190 a year', 'h3', { align: 'tx-align-center' }), text('Two months free.', { align: 'tx-align-center', color: 'color-gray' })),
        ]),
    'tab-button': tabs({}, navSpace,
        [
            tabButton('Photos', 'btn-photos', { type: 'btn btn-icon', icon: 'fas fa-camera' }),
            tabButton('Videos', 'btn-videos', { type: 'btn btn-icon', icon: 'fas fa-video' }),
            tabButton('Files', 'btn-files', { type: 'btn btn-icon', icon: 'fas fa-folder' }),
        ], { style: box },
        [
            tabPanel('btn-photos', true, muted('24 photos from the opening day.')),
            tabPanel('btn-videos', false, muted('Three short videos, about two minutes each.')),
            tabPanel('btn-files', false, muted('The price list and the brochure, as PDF files.')),
        ]),
    'tabs-panels': tabs({}, navSpace, [tabButton('Mission', 'panels-mission'), tabButton('Vision', 'panels-vision')],
        { style: { ...box, background: color('bg-offwhite-primary'), pdt: 40, pdb: 40, pds: 30, pde: 30, radius: 'radius-xl' } },
        [
            tabPanel('panels-mission', true, title('Our mission'), muted('Make good websites something every small business can have.')),
            tabPanel('panels-vision', false, title('Our vision'), muted('A web that reads well in every language and in both directions.')),
        ]),
    'tab-panel': tabs({}, navSpace, [tabButton('Branding', 'panel-branding'), tabButton('Development', 'panel-development')], { style: box },
        [['branding', 'Branding', 'A name, a logo and colors that stay the same on every screen and every page.', true], ['development', 'Development', 'Fast pages, clean markup, and an editor your team enjoys using.', false]]
            .map(([key, heading, words, first]) => tabPanel(`panel-${key}`, first, ['row', { flexbox: { align: 'align-center-y', gpy: 20 } }, [
                ['column', { size: '12', responsive: { 'size-md': '5' } }, [['media-element', { setting: { size: '4x3', src: `%img%/service-${key}.svg` }, style: { support: ['enable-radius'], radius: 'radius-md' } }]]],
                ['column', { size: '12', responsive: { 'size-md': '7' } }, [title(heading), muted(words)]],
            ]]))),
};
