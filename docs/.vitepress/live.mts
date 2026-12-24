/**======> Reference By Comment <======
 * ===> 01 - Live Code Fences
 * ===> 02 - Block Family Tree
 * ===> 03 - Phenix Assets for the Examples
*/

//====> Live examples: a fence written as ```html live shows its code running on Phenix, above the code itself.
//   ```html live                      the fence's own HTML
//   ```html live example=tabs         docs/examples/tabs.html (block code to copy) shown as docs/examples/tabs.out.html
//   ```js live                        right after it: a script the example runs, once Phenix is ready
//   options: show=grid|tall|container (tint the columns or the container, so an empty grid can be seen), view=phone|tablet|desktop|full (starting width), height=400 (lowest height), title="…", animate (keep the entrance animations of a block example)
// Each example is an iframe with only Phenix inside, so the styles of the docs and of Phenix never meet <====//
import fs from 'node:fs';
import path from 'node:path';
import type { MarkdownRenderer } from 'vitepress';
import type { Plugin } from 'vite';

const docsRoot = path.resolve(__dirname, '..'), assetsRoot = path.resolve(docsRoot, '../assets');
const examplesRoot = path.join(docsRoot, 'examples');

const readExample = (name: string): { code: string; output: string } => {
    const code = path.join(examplesRoot, `${name}.html`), output = path.join(examplesRoot, `${name}.out.html`);
    if (!fs.existsSync(code)) throw new Error(`docs: the example "${name}" does not exist (docs/examples/${name}.html)`);
    const text = fs.readFileSync(code, 'utf8').trim();
    return { code: text, output: fs.existsSync(output) ? fs.readFileSync(output, 'utf8').trim() : text };
};

//===> Tints for Examples of Empty Columns and Containers: in the Preview Only, Not in the Code <===//
const tints: Record<string, string> = {
    grid: '.row{margin-bottom:12px}.row>[class*=col]{padding-top:10px;padding-bottom:10px;font-size:14px}.row>[class*=col]:not(:has(div)){background:#e3edff;outline:1px solid #a9c4fb}.row>[class*=col]>div:not([class*=row]){padding:12px;background:#e3edff;outline:1px solid #a9c4fb}',
    container: '[class^=container]{margin-bottom:10px;padding-top:14px;padding-bottom:14px;background:#e3edff;outline:1px solid #a9c4fb;font-size:14px}',
};
tints.tall = `${tints.grid}.row{height:130px;border:1px dashed #a9c4fb}`;

export const liveExamples = (md: MarkdownRenderer): void => {
    /*====> Live Code Fences <====*/
    //===> Each One Knows Its Heading (Its Title) and the Script That Follows It <===//
    md.core.ruler.push('live-examples', state => {
        let heading = '', example: (typeof state.tokens)[number] | undefined;
        state.tokens.forEach((token, index) => {
            if (token.type === 'heading_open') { heading = state.tokens[index + 1].children?.filter(child => ['text', 'code_inline'].includes(child.type)).map(child => child.content).join('').replace(/[\s:]+$/, '') || ''; example = undefined; }
            if (token.type !== 'fence') return;
            const [lang, ...rest] = token.info.trim().split(/\s+/);
            if (!rest.includes('live')) return;
            if (lang === 'js') { if (!example) throw new Error(`docs: a "js live" fence needs an "html live" one before it (${state.env.relativePath})`); example.meta.script += token.content; token.info = 'js'; }
            else { example = token; token.meta = { heading, script: '' }; }
        });
    });

    const fence = md.renderer.rules.fence!;
    md.renderer.rules.fence = (tokens, index, options, env, self) => {
        const token = tokens[index], [lang, ...rest] = token.info.trim().split(/\s+/);
        if (!rest.includes('live')) return fence(tokens, index, options, env, self);

        const option = (name: string): string => token.info.match(new RegExp(`\\b${name}=(?:"([^"]*)"|(\\S+))`))?.slice(1).find(Boolean) || '';
        const example = option('example') ? readExample(option('example')) : { code: token.content.trim(), output: `${option('show') ? `<style>${tints[option('show')]}</style>` : ''}${token.content.replaceAll('https://design.phenixthemes.com/phenix/', '%phenix%/')}` };
        token.content = `${example.code}\n`;

        const props = [`code="${Buffer.from(example.output).toString('base64')}"`, `:blocks="${example.code.includes('<!-- wp:')}"`, `:calm="${Boolean(option('example')) && !rest.includes('animate')}"`];
        if (option('view')) props.push(`view="${option('view')}"`);
        if (option('height')) props.push(`:height="${Number(option('height'))}"`);
        if (token.meta?.script) props.push(`script="${Buffer.from(token.meta.script).toString('base64')}"`);
        const title = option('title') || token.meta?.heading;
        if (title) props.push(`title="${md.utils.escapeHtml(title)}"`);
        token.info = lang;
        return `<LiveExample ${props.join(' ')}>${fence(tokens, index, options, env, self)}</LiveExample>`;
    };

    /*====> Block Family Tree: under the Title of Every Page in blocks/ (it shows only where a block has parts) <====*/
    md.core.ruler.push('block-family', state => {
        if (!/^blocks\/(?!index)/.test(state.env.relativePath || '')) return;
        const title = state.tokens.findIndex(token => token.type === 'heading_close' && token.tag === 'h1');
        if (title < 0) return;
        const tree = new state.Token('html_block', '', 0);
        tree.content = '<BlockFamily />\n';
        state.tokens.splice(title + 1, 0, tree);
    });
};

/*====> The Phenix CSS, Scripts, Fonts and Pictures the Examples Load, from assets/, Served as /phenix/ <====*/
const served = [/^css\/phenix(-utils)?(-rtl)?\.css$/, /^css\/animations\//, /^js\/phenix\.js$/, /^lib\//, /^webfonts\/(fontawesome-6-free\.css|font-awesome-6-free\/|somar-sans)/, /^img\/(patterns\/|px-logo\/|placeholder)/];
const mime: Record<string, string> = { '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.png': 'image/png' };

//===> The Colors a Site Gets when Its Theme Sets None: pds_theme_json_palette() <===//
const palette = (): string => {
    const colors = [...fs.readFileSync(path.resolve(docsRoot, '../inc/pds-theme-json.php'), 'utf8').matchAll(/'([\w-]+)'\s*=> array\('(#\w+)'/g)];
    if (!colors.length) throw new Error('docs: no colors found in inc/pds-theme-json.php');
    return `:root{${colors.map(([, slug, value]) => `--wp--preset--color--${slug}:${value}`).join(';')}}`;
};

export const phenixAssets = (base: string): Plugin => ({
    name: 'phenix-docs-assets',
    configureServer(server) {
        server.middlewares.use((request, response, next) => {
            const url = decodeURIComponent((request.url || '').split('?')[0]), prefix = `${base}phenix/`;
            const name = url.startsWith(prefix) ? url.slice(prefix.length) : url.startsWith('/phenix/') ? url.slice(8) : '';
            if (name === 'css/palette.css') { response.setHeader('Content-Type', 'text/css'); return response.end(palette()); }
            const file = path.join(assetsRoot, name);
            if (!name || name.includes('..') || !served.some(rule => rule.test(name)) || !fs.existsSync(file)) return next();
            response.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
            response.end(fs.readFileSync(file));
        });
    },
});

export const copyPhenixAssets = (outDir: string): void => {
    (fs.readdirSync(assetsRoot, { recursive: true }) as string[]).map(name => name.replace(/\\/g, '/'))
        .filter(name => !name.endsWith('.map') && served.some(rule => rule.test(name)) && fs.statSync(path.join(assetsRoot, name)).isFile())
        .forEach(name => {
            const target = path.join(outDir, 'phenix', name);
            fs.mkdirSync(path.dirname(target), { recursive: true });
            fs.copyFileSync(path.join(assetsRoot, name), target);
        });
    fs.writeFileSync(path.join(outDir, 'phenix', 'css', 'palette.css'), palette());
};
