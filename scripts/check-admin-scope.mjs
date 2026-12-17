/**
 * Checks that an admin stylesheet only styles the plugin's own UI: every selector must start with .pds-ui
 * (or a known plugin root), except variable-only rules on :where(:root) / :root.
 * Usage: node scripts/check-admin-scope.mjs assets/css/pds-phenix-ui.css [more.css …]
 */
import fs from 'node:fs';
import postcss from 'postcss';

//===> Plugin roots (also :where(.pds-ui) for the zero-specificity element reset), plus the plugin's own .pxi-* option icons (not Phenix classes) <===//
const allowed = /^(\.pds-ui|:where\(\.pds-ui\) |\.pxi\b|body\.wp-admin|\.pds-toasts|\.pds-toast|body\.pds-modal-open|\.rtl \.pds-ui|\.rtl \.pds-admin-page|:is\(\.pds-admin-page|\.pds-admin-page|\.pds-fields)/;
let failed = 0;
for (const file of process.argv.slice(2)) {
    const bad = new Map();
    postcss.parse(fs.readFileSync(file, 'utf8')).walkRules(rule => {
        if (rule.parent?.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return;
        const varsOnly = rule.nodes.every(node => node.type !== 'decl' || node.prop.startsWith('--'));
        rule.selectors.forEach(selector => {
            selector = selector.trim();
            if (allowed.test(selector)) return;
            if (varsOnly && /^(:where\(:root\)|:root)$/.test(selector)) return;
            bad.set(selector, (bad.get(selector) || 0) + 1);
        });
    });
    console.log(`${file}: ${bad.size ? bad.size + ' selectors outside the plugin scope' : 'all selectors scoped'}`);
    [...bad.keys()].slice(0, 20).forEach(s => console.log('  ' + s));
    failed += bad.size;
}
process.exit(failed ? 1 : 0);
