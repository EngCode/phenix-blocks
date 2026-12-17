/*
 * ===> Block Migration (PB-111): Design System → Block Migration
 * Converts every old Posts Query, Taxonomies and Breadcrumb block listed on the screen (admin/modules/block-migration.php).
 * Each old block is parsed alone with wp.blocks.parse(), so its deprecation turns it into the current form, exactly as
 * when the page is opened in the editor; only that block's text is replaced, the rest of the content stays byte for byte.
 * The content is then saved through the REST API (a revision is kept).
*/
(function () {
    const {parse, serialize} = window.wp.blocks;
    const apiFetch = window.wp.apiFetch;
    const OLD_BLOCK = /<!--\s+wp:phenix\/(query|taxonomies|breadcrumb)(\s+\{(?:(?!-->)[\s\S])*?\})?\s+\/-->/g;

    //===> Core blocks, for blocks a conversion may create inside a Card <===//
    try { if (window.wp.blockLibrary && !window.wp.blocks.getBlockType('core/paragraph')) window.wp.blockLibrary.registerCoreBlocks(); } catch (error) { /* the Phenix blocks are enough */ }

    //===> One Old Block → Its Current Markup (null when the conversion is not clean) <===//
    const convertBlock = (text) => {
        const blocks = parse(text);
        if (blocks.length !== 1 || !blocks[0].isValid || !blocks[0].name.startsWith('phenix/')) return null;
        const markup = serialize(blocks);
        return markup.trim() !== text.trim() ? markup : null;
    };

    //===> The Whole Content: {content, converted, failed} <===//
    const convertContent = (content) => {
        let converted = 0, failed = 0;
        const result = content.replace(OLD_BLOCK, (text) => {
            const markup = convertBlock(text);
            if (markup === null) { failed++; return text; }
            converted++;
            return markup;
        });
        return {content: result, converted, failed};
    };

    window.wp.domReady(() => {
        const button = document.getElementById('pds-migration-run');
        const data = document.getElementById('pds-migration-items');
        if (!button || !data) return;
        const items = JSON.parse(data.textContent);
        const summary = document.getElementById('pds-migration-summary');
        const themeFiles = document.getElementById('pds-migration-theme-files');
        const status = (index, text) => {
            const cell = document.querySelector(`#pds-migration-list tr[data-index="${index}"] .pds-migration-status`);
            if (cell) cell.textContent = text;
        };

        button.addEventListener('click', async () => {
            button.disabled = true;
            let done = 0, left = 0, blocks = 0;

            for (const [index, item] of items.entries()) {
                if (!item.rest) { left++; continue; }
                if (item.theme_file && !themeFiles.checked) { left++; status(index, 'Skipped: theme file'); continue; }
                status(index, 'Converting…');
                try {
                    const record = await apiFetch({path: `/${item.rest}?context=edit`});
                    const raw = record.content && typeof record.content === 'object' ? record.content.raw : record.content;
                    const result = convertContent(raw || '');
                    if (result.converted) await apiFetch({path: `/${item.rest}`, method: 'POST', data: {content: result.content}});
                    blocks += result.converted;
                    if (result.failed) { left++; status(index, `${result.converted} converted, ${result.failed} left: open it in the editor`); }
                    else { done++; status(index, result.converted ? `Converted (${result.converted})` : 'Nothing to convert'); }
                } catch (error) {
                    left++;
                    status(index, `Failed: ${error.message || error.code || error}`);
                }
            }

            summary.textContent = ` ${blocks} blocks converted in ${done} items; ${left} items left.`;
            button.disabled = false;
        });
    });
})();
