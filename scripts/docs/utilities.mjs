/**
 * Utility-class tables for the design-system docs, read from the built CSS (assets/css/phenix.css, phenix-utils.css)
 * and the breakpoints in src/sass/assets/mixin/_breakpoints.scss. Used by generate-reference.mjs (npm run docs:ref).
 * The tables show what the CSS really contains: class patterns, their values, the breakpoints they exist for, and
 * the CSS properties they set (as in the LTR build; start/end swap in RTL).
 */
import fs from 'node:fs';
import path from 'node:path';
import postcss from 'postcss';

const BREAKPOINTS = ['sm', 'md', 'lg', 'xl'];
const code = (value) => `\`${String(value).replace(/`/g, "'")}\``;
const cell = (value) => String(value).replace(/\|/g, '\\|').replace(/</g, '&lt;');

//===> Every rule that starts with a class: class → [{media, decls, child}] (child: the rule styles its children, as .gpy-10 > .col) <===//
const readClasses = (root) => {
    const classes = new Map();
    for (const file of ['phenix.css', 'phenix-utils.css']) {
        postcss.parse(fs.readFileSync(path.join(root, 'assets', 'css', file), 'utf8')).walkRules(rule => {
            if (rule.parent?.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return;
            const media = rule.parent?.type === 'atrule' && rule.parent.name === 'media' ? rule.parent.params.replace(/\s+/g, ' ') : '';
            const decls = rule.nodes.filter(n => n.type === 'decl').map(d => ({ prop: d.prop, value: d.value.replace(/\s*!important/, '') }));
            rule.selectors.forEach(selector => {
                const m = selector.trim().match(/^\.([a-zA-Z][a-zA-Z0-9_-]*)(.*)$/);
                if (!m || (m[2] && !/^(:not\([^)]*\))?\s*>/.test(m[2]))) return;
                if (!classes.has(m[1])) classes.set(m[1], []);
                classes.get(m[1]).push({ media, decls, child: !!m[2] });
            });
        });
    }
    return classes;
};

//===> Split a class into stem / breakpoint / value, keeping where the breakpoint sits: <===//
//===> mt-md-15 → {stem: mt, bp: md, value: 15, shape: mt-{bp}-{value}}; hidden-md-up → {stem: hidden-up, shape: hidden-{bp}-up} <===//
const splitClass = (name) => {
    let bp = '', rest = name, shape = name;
    //===> bx-shadow-tw-sm, tx-shadow-tw-sm and radius-sm … are sizes, not breakpoints <===//
    const b = /^(bx-shadow-tw|tx-shadow-tw|radius-)/.test(name) ? null : name.match(/^(.+?)-(sm|md|lg|xl)(?=-|$)(.*)$/);
    if (b) { rest = b[1] + b[3]; bp = b[2]; shape = `${b[1]}-{bp}${b[3]}`; }
    const v = rest.match(/^(.+?)-(-?\d+(?:vh|vw)?|auto|fix|none|full|n)$/);
    if (v) shape = shape.replace(new RegExp(`-${v[2]}$`), '-{value}');
    return v ? { stem: v[1], bp, value: v[2], shape } : { stem: rest, bp, value: '', shape };
};

//===> "0, 5, 10 … 100 (every 5)" for regular numeric scales, otherwise the list <===//
const formatValues = (values) => {
    const list = [...values];
    const numeric = list.filter(v => /^-?\d+$/.test(v)).map(Number).sort((a, b) => a - b);
    const other = list.filter(v => !/^-?\d+$/.test(v)).sort();
    let text = '';
    if (numeric.length > 4) {
        const step = numeric[1] - numeric[0];
        const regular = numeric.every((n, i) => i === 0 || n - numeric[i - 1] === step);
        text = regular ? `${numeric[0]}–${numeric[numeric.length - 1]} (every ${step})` : numeric.join(', ');
    } else text = numeric.join(', ');
    return [text, ...other].filter(Boolean).join(', ');
};

//===> CSS properties a class sets: its own rules first, else the rules for its children <===//
const propertiesOf = (classes, names) => {
    const rules = names.flatMap(n => classes.get(n) || []);
    const own = rules.filter(r => !r.child), children = rules.filter(r => r.child);
    const props = (list) => [...new Set(list.flatMap(r => r.decls.map(d => d.prop)))];
    const ownProps = props(own.filter(r => !r.media).length ? own.filter(r => !r.media) : own);
    const childProps = props(children);
    return [ownProps.join(', '), childProps.length ? `children: ${childProps.join(', ')}` : ''].filter(Boolean).join('; ');
};

//===> One row per class shape: pattern, values, breakpoints, properties <===//
const stemTable = (classes, stems) => {
    const groups = new Map();
    for (const name of classes.keys()) {
        const { stem, bp, value, shape } = splitClass(name);
        if (!stems(stem)) continue;
        const key = shape.replace('-{bp}', '');
        if (!groups.has(key)) groups.set(key, { values: new Set(), bps: new Set(), names: [], responsive: '' });
        const g = groups.get(key);
        if (value) g.values.add(value);
        if (bp) { g.bps.add(bp); g.responsive = g.responsive || shape; }
        else g.names.push(name);
    }
    const rows = [...groups].sort((a, b) => a[0].localeCompare(b[0])).map(([key, g]) => {
        const breakpoints = BREAKPOINTS.filter(bp => g.bps.has(bp));
        const pattern = g.names.length ? code(`.${key}`) : '—';
        const responsive = breakpoints.length ? `${breakpoints.map(bp => `\`${bp}\``).join(' ')}: ${code('.' + g.responsive)}` : '—';
        const sample = g.names.length ? g.names : [...classes.keys()].filter(n => splitClass(n).shape.replace('-{bp}', '') === key);
        return `| ${pattern} | ${cell(formatValues(g.values)) || '—'} | ${responsive} | ${cell(propertiesOf(classes, sample.slice(0, 3)))} |`;
    });
    return ['| Class | Values | Breakpoints | Sets |', '|---|---|---|---|', ...rows].join('\n');
};

//===> Classes and one property across media queries (containers) <===//
const mediaTable = (classes, names, prop) => {
    const medias = new Set();
    names.forEach(n => (classes.get(n) || []).forEach(r => { if (r.media && r.decls.some(d => d.prop === prop)) medias.add(r.media); }));
    const columns = ['', ...[...medias].sort((a, b) => parseInt(a.match(/\d+/)?.[0] || 0) - parseInt(b.match(/\d+/)?.[0] || 0))];
    const rows = names.filter(n => classes.has(n)).map(n => {
        const values = columns.map(media => {
            const hits = (classes.get(n) || []).filter(r => r.media === media).flatMap(r => r.decls.filter(d => d.prop === prop));
            if (!hits.length) return '';
            const value = hits[hits.length - 1].value;
            const rem = value.match(/^([0-9.]+)rem$/);
            return cell(rem ? `${Math.round(parseFloat(rem[1]) * 16)}px` : value);
        });
        return `| ${code('.' + n)} | ${values.join(' | ')} |`;
    });
    return [`| Class | ${columns.map(c => c ? cell(c.replace(/[()]/g, '')) : 'all screens').join(' | ')} |`, `|---|${columns.map(() => '---').join('|')}|`, ...rows].join('\n');
};

//===> Named classes (colours): one row per prefix, names listed <===//
const nameTable = (classes, prefixes) => {
    const rows = prefixes.map(([prefix, label, test]) => {
        const names = [...classes.keys()].filter(n => n.startsWith(prefix) && (!test || test(n))).map(n => n.slice(prefix.length)).sort();
        return `| ${label} | ${code('.' + prefix + '{name}')} | ${names.map(code).join(' ') || '—'} |`;
    });
    return ['| Group | Class | Names |', '|---|---|---|', ...rows].join('\n');
};

//===> CSS variables set on :root (outside media queries) in the built LTR CSS, in source order <===//
const rootVarTable = (root) => {
    const vars = new Map();
    for (const file of ['phenix.css', 'phenix-utils.css']) {
        postcss.parse(fs.readFileSync(path.join(root, 'assets', 'css', file), 'utf8')).walkRules(rule => {
            if (rule.parent?.type !== 'root' || !rule.selectors.includes(':root')) return;
            rule.walkDecls(/^--/, d => { if (!vars.has(d.prop)) vars.set(d.prop, d.value.trim()); });
        });
    }
    const rows = [...vars].filter(([name]) => name !== '--current-rem').map(([name, value]) => `| ${code(name)} | ${code(cell(value))} |`);
    return ['| Variable | Default |', '|---|---|', ...rows].join('\n');
};

export const utilityPages = (root) => {
    const classes = readClasses(root);
    const bpSource = fs.readFileSync(path.join(root, 'src', 'sass', 'assets', 'mixin', '_breakpoints.scss'), 'utf8');
    const px = (name) => bpSource.match(new RegExp(`\\$${name}\\s*:\\s*([0-9]+px)`))?.[1] || '?';
    const isSpacing = (s) => /^(mg|mt|mb|ms|me|mx|my|mgx|pd|pdt|pdb|pds|pde|pdx|pdy)$/.test(s);
    return [
        {
            page: 'design-system/getting-started/responsive.md', title: 'Responsive',
            generated: [
                'Breakpoints, from `src/sass/assets/mixin/_breakpoints.scss`. Responsive classes add the infix: `.mt-md-20` applies from the **medium** breakpoint up; the class without an infix applies to every screen.', '',
                '| Breakpoint | Infix | From | To | Sass mixin |', '|---|---|---|---|---|',
                `| Extra small | (none) | 0 | ${px('xs-end')} | \`xSmall()\` |`,
                `| Small | \`-sm\` | ${px('sm-start')} | ${px('sm-end')} | \`small()\` |`,
                `| Medium | \`-md\` | ${px('md-start')} | ${px('md-end')} | \`medium()\` |`,
                `| Large | \`-lg\` | ${px('lg-start')} | ${px('lg-end')} | \`large()\` |`,
                `| Extra large | \`-xl\` | ${px('xl-start')} | — | \`xlarge()\` |`,
            ].join('\n'),
        },
        {
            page: 'design-system/grid/containers.md', title: 'Containers',
            generated: ['`max-width` of each container class per screen, as in the build:', '', mediaTable(classes, ['container', 'container-xs', 'container-sm', 'container-md', 'container-lg', 'container-xl', 'container-fluid'], 'max-width')].join('\n'),
        },
        {
            page: 'design-system/grid/flexbox-grid.md', title: 'Flexbox Grid',
            generated: stemTable(classes, s => /^(col|row-cols|order|col-adaptive)$/.test(s)),
        },
        {
            page: 'design-system/grid/columns.md', title: 'Columns',
            generated: stemTable(classes, s => /^(row|flexbox|align-(start|center|end|between|around)(-[xy])?|align-self-(start|center|end)|flow-(wrap|nowrap|reverse|columns|columns-reverse)|flex-(grow|shrink)-(on|off))$/.test(s)),
        },
        {
            page: 'design-system/grid/gutters.md', title: 'Gutters',
            generated: stemTable(classes, s => /^(gp|gpx|gpy)$/.test(s)),
        },
        {
            page: 'design-system/utilities/spacing.md', title: 'Spacing',
            generated: ['Values are pixels converted to `rem` (`mt-20` = 1.25rem). Values outside these scales are written by the spacing collector as extra classes on the front end.', '', stemTable(classes, isSpacing)].join('\n'),
        },
        {
            page: 'design-system/utilities/sizing.md', title: 'Sizing',
            generated: stemTable(classes, s => /^(w|h|w-max|w-min|h-max|h-min|fluid|w-\d+vw|h-\d+vh|h-max-\d+vh|h-min-\d+vh)$/.test(s) || /^(w|h)(-m(ax|in))?$/.test(s)),
        },
        {
            page: 'design-system/utilities/colors.md', title: 'Colors',
            generated: nameTable(classes, [
                ['color-', 'Text colours'],
                ['bg-offwhite-', 'Light backgrounds'],
                ['bg-grade-', 'Gradients', n => !/^bg-grade-\d+n?$/.test(n)],
                ['bg-', 'Backgrounds', n => !/^bg-(grade|offwhite|alpha|revert|animated|hvr|clip|parallax)/.test(n)],
                ['border-', 'Border colours', n => !/^border-(top|bottom|start|end|alpha|revert|reset|solid|dashed|dotted|sm|md|lg|xl|\d)/.test(n) && !/-custom/.test(n)],
            ]),
        },
        {
            page: 'design-system/utilities/display-visibility.md', title: 'Display & Visibility',
            generated: stemTable(classes, s => /^(display-(block|flex|grid|none|inline)|visibility-(visible|hidden|collapse)|inline-block|inline-flex|hidden|hidden-up|hidden-down|visible|flexbox|overflow(-x|-y)?(-hidden)?|opacity)$/.test(s)),
        },
        {
            page: 'design-system/utilities/other-utilities.md', title: 'Other Utilities',
            generated: stemTable(classes, s => /^(ltr|rtl|float-(start|end)|clear-(after|fix)|position-[a-z]+|pos-[a-z-]+|z-index(-[a-z]+)?|overlay-[a-z]+|bx-shadow-[a-z0-9-]+|transition-[a-z]+|tx-icon|mouse-[a-z-]+|px-group(-v)?)$/.test(s)),
        },
        {
            page: 'design-system/utilities/borders.md', title: 'Borders',
            generated: stemTable(classes, s => /^(border(-(top|bottom|start|end))?(-custom)?|border-alpha|border-(solid|dashed|dotted|reset|revert)|radius|radius-[a-z0-9-]+|divider-[a-z]+|no-border)$/.test(s)),
        },
        {
            page: 'design-system/utilities/backgrounds.md', title: 'Backgrounds',
            generated: stemTable(classes, s => /^(bg-alpha|bg-revert|bg-parallax|bg-clip-text|bg-animated-[a-z-]+|bgp-[a-z]+|bgs|bgr(-[a-z])?|bgh|bgw|overlay-[a-z]+|bg-grade(-\d+n)?)$/.test(s)),
        },
        {
            page: 'design-system/getting-started/css-customize.md', title: 'CSS Customize',
            generated: ['Every CSS variable Phenix sets on `:root`, with its default in the LTR build:', '', rootVarTable(root)].join('\n'),
        },
        {
            page: 'design-system/content/typography.md', title: 'Typography',
            generated: stemTable(classes, s => /^(fs|fs-inherit|h[1-6]|display-h[1-6]|(tiny|small|large|xlarge)-text|tx-align-[a-z]+|tx-[a-z-]+|weight-[a-z]+|lineheight|lineheight-inherit|primary-font|secondary-font|style-font)$/.test(s)),
        },
    ];
};
