/**======> Reference By Comment <======
 * ===> 01 - Short Forms
 * ===> 02 - Ready-Made Patterns
 * ===> 03 - Tabs
 * ===> 04 - Accordion, Timer, Languages and Map
 * ===> 05 - Cards of the Site's Content
 * ===> 06 - Titles of the Example Pages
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

/*====> Accordion, Timer, Languages and Map <====*/
const lines = { 'border-top': 1, 'border-bottom': 1, 'border-start': 1, 'border-end': 1, 'border-style': 'border-solid', 'border-color': color('border-alpha-10') };
const question = (heading, answer, { open = false, icon = 'fas fa-plus', item = {}, trigger = {}, content = {} } = {}) => ['accordion-item', { open, style: { support: ['enable-margin', 'enable-radius', 'enable-border'], mb: 15, radius: 'radius-md', background: color('bg-white'), ...lines, ...item } }, [
    ['accordion-trigger', { open, content: heading, tagName: 'h3', typography: { size: 'fs-17', weight: 'weight-medium' }, style: { hasIcon: true, icon, support: ['enable-padding', 'enable-margin'], pdt: 15, pdb: 15, pds: 20, pde: 20, mb: 0, ...trigger } }],
    ['accordion-content', { open, style: { support: ['enable-padding'], pdb: 20, pds: 20, pde: 20, ...content } }, Array.isArray(answer) ? answer : [muted(answer)]],
]];
const unit = (name, label, { box: boxStyle = {}, number = {}, words = {} } = {}) => ['timer-unit', { typography: { align: 'tx-align-center' }, style: { support: ['enable-padding', 'enable-margin', 'enable-radius'], pdt: 15, pdb: 15, pds: 20, pde: 20, me: 10, mb: 10, radius: 'radius-md', background: color('bg-offwhite-primary'), ...boxStyle } }, [
    ['timer-number', { unit: name, content: '00', typography: { size: 'fs-30', weight: 'weight-bold', ...number }, style: { support: ['enable-margin'], mb: 0 } }],
    ...(label ? [['timer-label', { content: label, typography: { size: 'fs-14', color: 'color-gray', ...words }, style: { support: ['enable-margin'], mb: 0 } }]] : []),
]];
const units = options => [['days', 'Days'], ['hours', 'Hours'], ['minutes', 'Minutes'], ['seconds', 'Seconds']].map(([name, label]) => unit(name, label, options));
const ownLanguages = { source: 'custom', custom: [{ name: 'English', code: 'en', url: '#en' }, { name: 'العربية', code: 'ar', url: '#ar' }, { name: 'Français', code: 'fr', url: '#fr' }] };
const languageButton = (more = {}) => ['language-button', { type: 'btn btn-icon', icon: 'fas fa-angle-down', iconEnd: true, size: 'small', ...more, style: { support: ['enable-radius'], radius: 'radius-md', background: color('bg-primary'), ...more.style } }];
const languageLink = (more = {}) => ['language-link', { size: 'small', ...more, style: { background: color('bg-transparent'), ...more.style } }];
const languageBox = { support: ['enable-padding', 'enable-radius', 'enable-border'], pdt: 5, pdb: 5, radius: 'radius-md', background: color('bg-white'), ...lines };
const branch = (name, address, icon = 'fas fa-location-dot') => ['map-location', { address, style: { support: ['enable-padding', 'enable-margin', 'enable-radius', 'enable-border'], pdt: 15, pdb: 15, pds: 15, pde: 15, mb: 10, radius: 'radius-md', ...lines }, states: { active: { background: 'bg-offwhite-primary' } } }, [title(name, 'h3', { size: 'fs-17' }, { mb: 5, hasIcon: true, icon }), text(address, { size: 'fs-15', color: 'color-gray' })]];
const branches = [['row', {}, [
    ['column', { size: '12', responsive: { 'size-md': '4' } }, [branch('Cairo', 'Tahrir Square, Cairo, Egypt'), branch('Alexandria', 'Bibliotheca Alexandrina, Alexandria, Egypt'), branch('Giza', 'Giza Pyramids, Giza, Egypt')]],
    ['column', { size: '12', responsive: { 'size-md': '8' } }, [['map-view', { address: 'Tahrir Square, Cairo, Egypt', zoom: '14', style: { support: ['enable-radius'], radius: 'radius-md' } }]]],
]]];

/*====> Cards of the Site's Content <====*/
const bound = (block, fields) => { const [name, attributes, inner] = block; return [name, { ...attributes, metadata: { bindings: Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, { source: 'phenix/data', args: { key: field } }])) } }, inner || []]; };
const cardBox = { ...box, pdt: 20, pdb: 20, pds: 20, pde: 20, height_size: 'h-100' };
const cardOf = (style, typography, inner) => ['card', {}, [['column', {}, [['group', { style, typography }, inner]]]]];
const picture = (size, fields, style = {}) => bound(['media-element', { setting: { size }, style: { support: ['enable-radius', 'enable-margin'], radius: 'radius-md', mb: 15, ...style } }], fields);
const primaryButton = (label, more = {}) => ['button', { label, isLink: true, url: '#', ...more, style: { background: color('bg-primary'), support: ['enable-radius', ...(more.style?.support || [])], radius: 'radius-md', ...Object.fromEntries(Object.entries(more.style || {}).filter(([key]) => key !== 'support')) } }];
const postCard = cardOf(cardBox, {}, [
    picture('16x9', { src: 'image', alt: 'image_alt' }),
    bound(text('Post date', { size: 'fs-14', color: 'color-gray' }, { mb: 5 }), { content: 'date' }),
    bound(title('Post title', 'h3', { size: 'fs-18', lineheight: 'lineheight-130' }), { content: 'title' }),
    bound(text('Post excerpt', { size: 'fs-15', color: 'color-gray' }, { mb: 15 }), { content: 'excerpt' }),
    bound(primaryButton('Read more', { size: 'small' }), { url: 'link' }),
]);
const personCard = cardOf(cardBox, { align: 'tx-align-center' }, [
    ['group', { className: 'mgx-auto', style: { max_size: 'w-max-120' } }, [picture('1x1', { src: 'avatar', alt: 'name' }, { radius: 'radius-circle' })]],
    bound(title('Name', 'h3', { size: 'fs-18' }, { mb: 5 }), { content: 'name' }),
    bound(text('Biography', { size: 'fs-15', color: 'color-gray' }), { content: 'description' }),
]);
const columns = (cols, more = {}) => ({ flexbox: { equals: 'on', cols: '1', 'cols-md': cols, gpy: '30', ...more } });
const postsQuery = (query, row, card = postCard) => [['query', { query: { post_type: ['post'], per_page: '3', order: 'DESC', orderby: 'date', ...query } }, [['row', row, [card]]]]];
const colorBox = (words, value, style = {}) => ['group', { style: { support: ['enable-padding', 'enable-radius'], pdt: 25, pdb: 25, pds: 20, pde: 20, radius: 'radius-md', background: color(value), ...style }, typography: { align: 'tx-align-center' } }, [text(words, { weight: 'weight-medium', size: 'fs-16' })]];
const menu = (label, url, inner = [], more = {}) => ['menu-item', { label, url, submenu: inner.length > 0, ...more }, inner];
const menuItems = [menu('Home', '/'), menu('Services', '/services/', [menu('Web design', '/web-design/'), menu('Web shops', '/web-shops/'), menu('Care plans', '/care-plans/')]), menu('Work', '/work/'), menu('Contact', '/contact/')];

/*====> Titles of the Example Pages: Where a Block Prints the Page's Own Title <====*/
export const titles = { 'pattern-page-head': 'About us', 'page-head': 'About us', 'breadcrumb': 'About us' };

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

    'accordion': [['accordion', {}, [
        question('How long does a project take?', 'Most sites take four to eight weeks, from the first call to launch.', { open: true }),
        question('Can my team edit the site?', 'Yes. Every section is made of blocks, so changing a word or a picture takes a minute.'),
        question('Do you build in Arabic?', 'Yes, and in both directions on one site.'),
    ]]],
    'accordion-grid': [['accordion', { layout: 'grid' }, [
        ['Where are you?', 'In Cairo, and we work with clients everywhere.'], ['How do I pay?', 'By card or by bank transfer, in two parts.'], ['Is hosting included?', 'The first year is included.'], ['Can I move my old site?', 'Yes, with its posts, pictures and addresses.'],
    ].map(([ask, answer]) => ['column', { size: '12', responsive: { 'size-md': '6' } }, [question(ask, answer)]])]],
    'accordion-item': [['accordion', {}, [
        question('Boxed, on a soft color', 'Background, radius and spacing are the options of the item.', { open: true, item: { background: color('bg-offwhite-primary'), 'border-color': color('border-alpha-10') } }),
        question('Copy Style to All', 'Style one item, then copy its look to the others from the toolbar.', { item: { background: color('bg-offwhite-primary'), 'border-color': color('border-alpha-10') } }),
    ]]],
    'accordion-trigger': [['accordion', {}, [
        question('An arrow that turns up', 'The down arrow becomes an up arrow while the item is open.', { icon: 'fas fa-chevron-down', open: true }),
        question('A plus that becomes a minus', 'The plus becomes a minus while the item is open.', { icon: 'fas fa-plus' }),
    ]]],
    'accordion-content': [['accordion', {}, [question('What is in the starter plan?', [
        ['row', { flexbox: { align: 'align-center-y', gpy: 20 } }, [
            ['column', { size: '12', responsive: { 'size-md': '4' } }, [['media-element', { setting: { size: '4x3', src: '%img%/service-design.svg' }, style: { support: ['enable-radius'], radius: 'radius-md' } }]]],
            ['column', { size: '12', responsive: { 'size-md': '8' } }, [title('Five pages, ready in three weeks', 'h4', { size: 'fs-18' }), text('Home, about, services, blog and contact, with your logo and colors.', { size: 'fs-16', color: 'color-gray' }, { mb: 15 }), primaryButton('See the plans', { size: 'small' })]],
        ]],
    ], { open: true })]]],

    'timer': [['timer', { date: '2030-01-01', time: '00:00', message: 'We are open!' }, units()]],
    'timer-stopwatch': [['timer', { type: 'stopwatch', time: '05:00', message: 'Five minutes are over.' }, [unit('minutes', 'Minutes'), unit('seconds', 'Seconds')]]],
    'timer-unit': [['timer', { date: '2030-01-01' }, units({ box: { background: color('bg-primary'), radius: 'radius-circle', pds: 25, pde: 25, pdt: 20, pdb: 20 }, number: { color: 'color-white', size: 'fs-26' }, words: { color: 'color-white', size: 'fs-13' } })]],
    'timer-number': [['timer', { date: '2030-01-01' }, units({ box: { background: color('bg-transparent'), pds: 10, pde: 10 }, number: { size: 'h1', weight: 'weight-black', color: 'color-primary' } })]],
    'timer-label': [['timer', { date: '2030-01-01' }, units({ words: { size: 'fs-12', weight: 'weight-bold', color: 'color-primary', 'tx-uppercase': 'tx-uppercase' } })]],

    'languages': [['languages', { layout: 'dropdown', languages: ownLanguages }, [languageButton(), ['language-list', { style: languageBox }, [languageLink()]]]]],
    'languages-list': [['languages', { layout: '', languages: ownLanguages }, [['language-list', { isFlexbox: true }, [languageLink({ states: { active: { color: 'color-primary' } } })]]]]],
    'language-button': [['languages', { layout: 'dropdown', languages: ownLanguages }, [languageButton({ show: 'code', icon: 'fas fa-globe', iconEnd: false, outline: 'outline' }), ['language-list', { style: languageBox }, [languageLink()]]]]],
    'language-list': [['languages', { layout: 'dropdown', languages: ownLanguages }, [languageButton(), ['language-list', { style: { ...languageBox, radius: 'radius-xl', background: color('bg-offwhite-primary'), pdt: 10, pdb: 10, pds: 10, pde: 10 } }, [languageLink()]]]]],
    'language-link': [['languages', { layout: '', languages: ownLanguages }, [['language-list', { isFlexbox: true }, [languageLink({ show: 'code', outline: 'outline', style: { background: color('bg-primary'), support: ['enable-margin', 'enable-radius'], me: 5, radius: 'radius-md' }, states: { active: { background: 'bg-primary', color: 'color-white' } } })]]]]],

    'map': [['map', {}, branches]],
    'map-view': [['map', {}, [['map-view', { address: '29.9792, 31.1342', zoom: '16', mapType: 'satellite', ratio: '21x9', style: { support: ['enable-radius'], radius: 'radius-lg' } }]]]],
    'map-location': [['map', {}, branches]],

    'container': [['container', { size: 'container', isSection: true, style: { support: ['enable-padding'], pdt: 50, pdb: 50, background: color('bg-offwhite-primary') }, typography: { align: 'tx-align-center' } }, [
        title('The background fills the section', 'h2', { size: 'fs-26' }), text('The words stay inside the container size you choose.', { size: 'fs-17', color: 'color-gray' }, { mb: 20 }), primaryButton('Contact us'),
    ]]],
    'grid-row': [['row', columns('3'), [['Plan', 'We agree on the pages and the words.', 'fas fa-pen-ruler'], ['Build', 'We make every section from blocks.', 'fas fa-cubes'], ['Launch', 'We test it, then move it to your domain.', 'fas fa-rocket']].map(([heading, words, icon]) => ['column', {}, [['group', { style: { ...cardBox } }, [title(heading, 'h3', {}, { hasIcon: true, icon }), muted(words)]]]])]],
    'grid-row-slider': [['row', { flexbox: { slider: true, cols: '1', 'cols-md': '2', gpy: '0' }, slider: { type: 'loop', controls: true, pagination: true, autoplay: false, arrow: 'btn primary small square radius-circle' } }, [
        ['The site is easy to change, and we do it ourselves.', 'Shop owner'], ['Visitors find the phone number at once.', 'Clinic manager'], ['The Arabic pages look as good as the English ones.', 'School director'], ['It opens fast, even on an old phone.', 'Restaurant owner'],
    ].map(([words, who]) => ['column', {}, [['group', { style: { ...cardBox, pds: 50, pde: 50, pdb: 45 } }, [text(words, { size: 'fs-18', lineheight: 'lineheight-150' }, { mb: 10 }), text(who, { size: 'fs-15', color: 'color-gray' })]]]])]],
    'grid-column': [['row', { flexbox: { gpy: 20 } }, [
        ['column', { size: '12', responsive: { 'size-md': '8' } }, [colorBox('12 on phones, 8 from tablets up', 'bg-offwhite-primary')]],
        ['column', { size: '12', responsive: { 'size-md': '4' } }, [colorBox('12, then 4', 'bg-offwhite-secondary')]],
        ['column', { size: '6', responsive: { 'size-md': '4' } }, [colorBox('6, then 4', 'bg-offwhite-secondary')]],
        ['column', { size: '6', responsive: { 'size-md': '8' } }, [colorBox('6, then 8', 'bg-offwhite-primary')]],
    ]]],
    'group': [['group', { isFlexbox: true, flexbox: { align: 'align-center-y align-between' }, style: { ...box } }, [
        ['group', {}, [title('Need a hand?', 'h3', {}, { mb: 5 }), text('We answer within one working day.', { size: 'fs-16', color: 'color-gray' })]],
        ['group', { isFlexbox: true }, [primaryButton('Write to us', { style: { support: ['enable-margin'], me: 10 } }), primaryButton('Call us', { outline: 'outline' })]],
    ]]],
    'text': [
        text('OUR STORY', { size: 'fs-14', weight: 'weight-bold', color: 'color-primary' }, { mb: 5 }),
        title('Small team, careful work', 'h2', { size: 'h2', lineheight: 'lineheight-120' }, { mb: 15 }),
        text('We make websites for shops, clinics and schools. <strong>Every page is drawn for the people who read it</strong>, on a phone first.', { size: 'fs-18', lineheight: 'lineheight-160', color: 'color-gray' }, { mb: 15 }),
        text('Replies within one working day', { size: 'fs-17' }, { hasIcon: true, icon: 'fas fa-circle-check' }),
    ],
    'text-list-item': [['text', { type: 'list-custom', typography: { size: 'fs-17' } }, [['A home page and four inner pages', 'fas fa-check'], ['A contact form that reaches your inbox', 'fas fa-check'], ['One hour of training for your team', 'fas fa-check']].map(([content, icon]) => ['text-list-item', { content, style: { hasIcon: true, icon, support: ['enable-margin'], mb: 10 } }])]],
    'button': [['group', { isFlexbox: true, flexbox: { align: 'align-center-y' } }, [
        primaryButton('Get started', { style: { support: ['enable-margin'], me: 10, mb: 10 } }),
        primaryButton('Our work', { outline: 'outline', style: { support: ['enable-margin'], me: 10, mb: 10 } }),
        primaryButton('Call us', { type: 'btn btn-icon', icon: 'fas fa-phone', style: { support: ['enable-margin'], me: 10, mb: 10 } }),
        primaryButton('Search', { type: 'btn square', icon: 'fas fa-magnifying-glass', style: { support: ['enable-margin'], me: 10, mb: 10 } }),
    ]]],
    'button-states': [['group', { isFlexbox: true }, [primaryButton('Point at me', { outline: 'outline', states: { hover: { background: 'bg-secondary', color: 'color-white', border: 'border-secondary' } } })]]],
    'media-element': [['row', { flexbox: { gpy: 20 } }, [
        ['column', { size: '12', responsive: { 'size-md': '7' } }, [['media-element', { setting: { size: '16x9', src: '%img%/hero.svg' }, style: { support: ['enable-radius'], radius: 'radius-lg' } }]]],
        ['column', { size: '6', responsive: { 'size-md': '3' } }, [['media-element', { setting: { size: '4x3', src: '%img%/service-seo.svg' }, style: { support: ['enable-radius'], radius: 'radius-md' } }]]],
        ['column', { size: '6', responsive: { 'size-md': '2' } }, [['media-element', { setting: { size: '1x1', src: '%img%/avatar-2.svg' }, style: { support: ['enable-radius'], radius: 'radius-circle' } }]]],
    ]]],
    'icon-element': [['group', { isFlexbox: true, flexbox: { align: 'align-center-y' } }, [
        ['fas fa-star', 'bg-primary', 'color-white', 'radius-circle'], ['fas fa-heart', 'bg-offwhite-primary', 'color-primary', 'radius-md'], ['fas fa-truck-fast', 'bg-transparent', 'color-primary', 'radius-md'],
    ].map(([icon, background, words, radius]) => ['icon-element', { type: 'font', style: { icon, dimensions: '62', support: ['enable-radius', 'enable-margin'], radius, me: 15, background: color(background) }, typography: { color: words, size: 'fs-26' } }])]],
    'progress': [
        text('Design', { size: 'fs-16', weight: 'weight-medium' }, { mb: 5 }), ['progress', { setting: { type: 'bar', value: 85, color: 'primary', label: 'value' }, style: { support: ['enable-margin'], mb: 25 } }],
        text('Development', { size: 'fs-16', weight: 'weight-medium' }, { mb: 5 }), ['progress', { setting: { type: 'bar', value: 60, color: 'success', label: 'value' } }],
    ],
    'progress-circle': [['row', { flexbox: { gpy: 20 } }, [['circle', 72, 'primary'], ['radial', 45, 'warning']].map(([type, value, name]) => ['column', { size: '6' }, [['progress', { setting: { type, value, color: name, label: 'value' } }]]])]],
    'custom-code': [
        ['custom-code', { type: 'html', code: '<p class="demo-note">This line is plain <b>HTML</b>.</p>' }],
        ['custom-code', { type: 'css', code: '.demo-note { padding: 15px 20px; border-inline-start: 4px solid var(--primary-color); background: #f2f6fe; }' }],
    ],
    'popup': [
        ['button', { label: 'Request a call', data_modal: 'request-call', style: { background: color('bg-primary'), support: ['enable-radius'], radius: 'radius-md' } }],
        ['popup', { id: 'request-call', flexbox: { align: 'align-center-y' }, className: 'bg-alpha-75' }, [['group', { className: 'mgx-auto', style: { max_size: 'w-max-480', support: ['enable-padding', 'enable-position', 'enable-radius'], pdt: 30, pdb: 30, pds: 30, pde: 30, position: 'position-rv', radius: 'radius-lg', background: color('bg-white') } }, [
            ['button', { label: 'Close', type: 'btn square', icon: 'fas fa-xmark', size: 'small', className: 'modal-close', typography: { size: 'fs-20', color: 'color-dark' }, style: { background: color('bg-transparent'), support: ['enable-position'], position: 'position-ab', 'pos-top': 10, 'pos-end': 10 } }],
            title('Request a call', 'h3', { size: 'fs-22' }), text('We call back the same day, from 9 to 5.', { size: 'fs-16', color: 'color-gray' }, { mb: 20 }), primaryButton('+20 2 0000 0000', { url: 'tel:+20200000000', type: 'btn btn-icon', icon: 'fas fa-phone' }),
        ]]]],
    ],

    'logo': [['logo', { site_title: 'Phenix Blocks', logo: '%logo%', size: '48', site_link: '/' }]],
    'navigation': [['navigation', { menu_type: 'custom', direction: 'flexbox', hover: true, typography: { size: 'fs-16', weight: 'weight-medium' }, style: { padding: 15 } }, menuItems]],
    'navigation-header': [['group', { isFlexbox: true, flexbox: { align: 'align-center-y align-between' } }, [
        ['logo', { site_title: 'Phenix Blocks', logo: '%logo%', size: '42', site_link: '/' }],
        ['navigation', { menu_type: 'custom', menu_id: 'main-menu', direction: 'flexbox', hover: true, responsive: true, mobile_mode: 'custom', toggle: { show: true }, typography: { size: 'fs-16' }, style: { padding: 15 } }, menuItems],
    ]]],
    'menu-item': [['navigation', { menu_type: 'custom', direction: 'flexbox', hover: true, typography: { size: 'fs-16' }, style: { padding: 15 } }, [menu('Home', '/', [], { icon: 'fas fa-house' }), menu('Shop', '/shop/', [menu('New in', '/shop/new/'), menu('Offers', '/shop/offers/')], { icon: 'fas fa-bag-shopping' }), menu('Call us', 'tel:+20200000000', [], { icon: 'fas fa-phone' })]]],
    'page-head': [['container', { size: 'container', isSection: true, style: { support: ['enable-padding'], pdt: 40, pdb: 40, background: color('bg-offwhite-primary') } }, [['page-head', { mode: 'title-breadcrumb' }]]]],
    'breadcrumb': [['breadcrumb', { typography: { size: 'fs-15' }, setting: { separator: '›' } }]],
    'logical-block': [['group', { visibility: 'users-only', style: { ...box } }, [title('Welcome back', 'h3'), muted('Only visitors who are logged in see this box.')]]],

    'query': postsQuery({}, columns('3')),
    'query-filter': postsQuery({ filter_taxonomy: 'category' }, columns('3')),
    'query-slider': postsQuery({}, { flexbox: { slider: true, cols: '1', 'cols-md': '2' }, slider: { type: 'loop', controls: true, pagination: false, autoplay: false, arrow: 'btn primary small square radius-circle' } }),
    'card': postsQuery({}, columns('1', { gpy: '15' }), ['card', {}, [['column', {}, [['group', { isFlexbox: true, flexbox: { align: 'align-center-y align-between' }, style: { ...box, pdt: 15, pdb: 15 } }, [
        ['group', {}, [bound(title('Post title', 'h3', { size: 'fs-18' }, { mb: 0 }), { content: 'title' }), bound(text('Post date', { size: 'fs-14', color: 'color-gray' }), { content: 'date' })]],
        bound(primaryButton('Read', { size: 'small', outline: 'outline' }), { url: 'link' }),
    ]]]]]]),
    'taxonomies': [['taxonomies', { query: { taxonomy: 'category', hide_empty: true, orderby: 'name', order: 'ASC', number: '8' } }, [['row', columns('3'), [cardOf(cardBox, { align: 'tx-align-center' }, [
        bound(title('Term name', 'h3', { size: 'fs-18' }, { mb: 5 }), { content: 'name' }), bound(text('Description', { size: 'fs-15', color: 'color-gray' }, { mb: 15 }), { content: 'description' }), bound(primaryButton('Browse', { size: 'small', outline: 'outline' }), { url: 'link' }),
    ])]]]]],
    'users-query': [['users-query', { query: { role: ['author'], number: '3', orderby: 'display_name', order: 'ASC' } }, [['row', columns('3'), [personCard]]]]],
};
