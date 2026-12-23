/**======> Reference By Comment <======
 * ===> 01 - Data and Helpers
 * ===> 02 - Parts List
 * ===> 03 - Part Options Form
 * ===> 04 - Save
 * ===> 05 - Events
 *
 * Data Manager → Theme Parts (PB-545): the options of Theme Part and Card blocks.
 * The theme's options (its template-parts JSON files) are shown read-only; options added here are saved in
 * pds_parts_meta and complete the theme's (admin/pds-default.php merges them into pds_templates_meta).
*/
document.addEventListener('DOMContentLoaded', () => {
    /*====> 01 - Data and Helpers <====*/
    const source = document.getElementById('pds-parts-data'),
          list   = document.querySelector('.pds-parts-list'),
          form   = document.getElementById('pds_parts_form');
    if (!source || !list || !form) return;

    const __    = window.wp?.i18n?.__ || (text => text),
          esc   = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[char]),
          TYPES = [['text', __('Text', 'pds-blocks')], ['number', __('Number', 'pds-blocks')], ['select', __('Select', 'pds-blocks')], ['switch', __('Switch', 'pds-blocks')]];

    let PARTS   = {},
        editing = null; //===> the part the form shows: {name, rows}

    try { PARTS = JSON.parse(source.textContent || '{}'); } catch (error) { return console.log('Phenix Theme Parts: bad data'); }

    //===> Choices: "value : label" per line <===//
    const choices_text  = (choices) => (choices || []).map(choice => choice.label && choice.label !== choice.value ? `${choice.value} : ${choice.label}` : choice.value).join('\n'),
          choices_parse = (text) => String(text || '').split('\n').map(line => line.trim()).filter(Boolean).map(line => {
              const [value, ...label] = line.split(':');
              return {value: value.trim(), label: (label.join(':').trim() || value.trim())};
          }).filter(choice => choice.value);

    /*====> 02 - Parts List <====*/
    const render_list = (query = '') => {
        const names = Object.keys(PARTS).filter(name => name.toLowerCase().includes(query.toLowerCase()));
        list.innerHTML = names.map(name => {
            const part = PARTS[name], theme = Object.keys(part.theme || {}).length, site = Object.keys(part.site || {}).length;
            return `<li class="pds-dm-row" data-part="${esc(name)}">
                <div class="pds-dm-row-main">
                    <span class="pds-dm-icon pxi-box" aria-hidden="true"></span>
                    <div class="pds-dm-title">
                        <strong class="item-label"><bdi>${esc(name)}</bdi></strong>
                        <code class="item-name" dir="ltr">template-parts/${esc(name)}.php</code>
                    </div>
                    <div class="pds-dm-meta">
                        ${theme ? `<span class="pds-dm-chip">${esc(theme)} ${esc(__('from the theme', 'pds-blocks'))}</span>` : ''}
                        ${site ? `<span class="pds-dm-chip is-count">${esc(site)} ${esc(__('added here', 'pds-blocks'))}</span>` : ''}
                        ${!theme && !site ? `<span class="pds-dm-chip is-empty">${esc(__('No options', 'pds-blocks'))}</span>` : ''}
                        ${(part.features || []).map(feature => `<span class="pds-dm-chip">${esc(feature)}</span>`).join('')}
                    </div>
                    <div class="pds-dm-actions">
                        <button type="button" class="pds-parts-edit btn tiny light radius-sm" aria-label="${esc(__('Options', 'pds-blocks'))}: ${esc(name)}">${esc(__('Options', 'pds-blocks'))}</button>
                    </div>
                </div>
            </li>`;
        }).join('') || `<li class="pds-dm-empty">${esc(__('No parts match.', 'pds-blocks'))}</li>`;
    };

    /*====> 03 - Part Options Form <====*/
    const option_row = (row, index) => `<li class="pds-parts-option" data-row="${index}">
        <div class="pds-parts-option-grid">
            <label><span class="pds-dm-label">${esc(__('Key', 'pds-blocks'))}</span><input type="text" class="form-control small radius-sm fs-13" data-key="key" value="${esc(row.key)}" pattern="[a-z0-9_\\-]+" required></label>
            <label><span class="pds-dm-label">${esc(__('Label', 'pds-blocks'))}</span><input type="text" class="form-control small radius-sm fs-13" data-key="label" value="${esc(row.label)}"></label>
            <label><span class="pds-dm-label">${esc(__('Type', 'pds-blocks'))}</span><select class="form-control small radius-sm fs-13" data-key="type">${TYPES.map(([value, text]) => `<option value="${value}" ${row.type === value ? 'selected' : ''}>${esc(text)}</option>`).join('')}</select></label>
            ${row.type === 'switch'
                ? `<label class="small option-control pds-parts-switch" data-type="switch"><input type="checkbox" data-key="value" ${row.value ? 'checked' : ''}><span class="switch"></span><span class="fs-13">${esc(__('On by default', 'pds-blocks'))}</span></label>`
                : `<label><span class="pds-dm-label">${esc(__('Default', 'pds-blocks'))}</span><input type="${row.type === 'number' ? 'number' : 'text'}" class="form-control small radius-sm fs-13" data-key="value" value="${esc(row.value)}"></label>`}
            <button type="button" class="pds-parts-remove btn tiny square bg-transparent color-danger pxi-close" title="${esc(__('Remove', 'pds-blocks'))}" aria-label="${esc(__('Remove', 'pds-blocks'))}"></button>
        </div>
        ${row.type === 'select' ? `<label class="pds-parts-choices"><span class="pds-dm-label">${esc(__('Choices', 'pds-blocks'))}</span>
            <textarea class="form-control small radius-sm fs-13" data-key="choices" rows="3" placeholder="small : Small">${esc(choices_text(row.choices))}</textarea>
            <span class="pds-dm-help">${esc(__('One per line: value, or value : label.', 'pds-blocks'))}</span></label>` : ''}
    </li>`;

    const render_form = (focus) => {
        const part  = PARTS[editing.name],
              theme = Object.entries(part.theme || {});
        form.querySelector('#pds_parts_form_title').innerHTML = `<bdi>${esc(editing.name)}</bdi>`;
        form.querySelector('.pds-parts-form-body').innerHTML = `
            <fieldset class="pds-dm-section">
                <legend>${esc(__('From the Theme', 'pds-blocks'))}</legend>
                ${theme.length ? `<table class="pds-parts-options">
                    <thead><tr><th scope="col">${esc(__('Option', 'pds-blocks'))}</th><th scope="col">${esc(__('Type', 'pds-blocks'))}</th><th scope="col">${esc(__('Default', 'pds-blocks'))}</th></tr></thead>
                    <tbody>${theme.map(([key, option]) => `<tr><td><code>${esc(key)}</code></td><td>${esc(option?.type || 'text')}</td><td class="pds-parts-value">${esc(typeof option?.value === 'object' ? JSON.stringify(option.value) : option?.value)}</td></tr>`).join('')}</tbody>
                </table><p class="pds-dm-help">${esc(__('Edit these in the part\'s JSON file in the theme.', 'pds-blocks'))}</p>`
                : `<p class="pds-dm-help">${esc(__('The theme declares no options for this part.', 'pds-blocks'))}</p>`}
            </fieldset>
            <fieldset class="pds-dm-section">
                <legend>${esc(__('Added Here', 'pds-blocks'))}</legend>
                <ol class="reset-list pds-parts-rows">${editing.rows.map(option_row).join('')}</ol>
                ${editing.rows.length ? '' : `<p class="pds-dm-help">${esc(__('No options added yet. The part reads them from its $args[\'part_options\'].', 'pds-blocks'))}</p>`}
                <button type="button" class="pds-parts-add btn tiny light radius-sm pxi-plus">${esc(__('Add Option', 'pds-blocks'))}</button>
            </fieldset>`;
        if (focus) form.querySelector(focus)?.focus();
    };

    const open_form = (name) => {
        const site = PARTS[name]?.site || {};
        editing = {name, rows: Object.entries(site).map(([key, option]) => ({key, label: option.label || '', type: option.type || 'text', value: option.value ?? '', choices: option.choices || []}))};
        render_form();
        PdsAdmin.modal.open(form);
    };

    /*====> 04 - Save <====*/
    const save = (button) => {
        const theme_keys = Object.keys(PARTS[editing.name].theme || {}), keys = [];
        for (const row of editing.rows) {
            const problem = !/^[a-z0-9_-]+$/.test(row.key) ? __('Each option needs a key (lowercase letters, numbers, - and _).', 'pds-blocks')
                          : theme_keys.includes(row.key) ? __('The theme already has an option with this key.', 'pds-blocks')
                          : keys.includes(row.key) ? __('Two options have the same key.', 'pds-blocks') : '';
            if (problem) return PdsAdmin.notify(`${problem} (${row.key || '—'})`, 'error');
            keys.push(row.key);
        }

        //===> The Part's Options, Saved With the Other Parts (an empty part is removed) <===//
        const options = {};
        editing.rows.forEach(row => {
            options[row.key] = {type: row.type, value: row.type === 'switch' ? Boolean(row.value) : String(row.value ?? '')};
            if (row.label) options[row.key].label = row.label;
            if (row.type === 'select') options[row.key].choices = row.choices;
        });

        button.classList.add('px-loading-inline');
        const headers = {'Content-Type': 'application/json', 'X-WP-Nonce': PDS_WP_KEY.nonce};
        fetch(`${PDS_WP_KEY.root}options`, {headers, credentials: 'same-origin'}).then(response => response.json()).then(data => {
            const meta = data.pds_parts_meta && typeof data.pds_parts_meta === 'object' && !Array.isArray(data.pds_parts_meta) ? {...data.pds_parts_meta} : {};
            if (keys.length) meta[editing.name] = {options};
            else delete meta[editing.name];
            return fetch(`${PDS_WP_KEY.root}options`, {method: 'POST', headers, credentials: 'same-origin', body: JSON.stringify({...data, pds_parts_meta: meta})});
        }).then(response => {
            if (!response.ok) throw new Error(`${response.status}`);
            PARTS[editing.name].site = options;
            render_list(document.querySelector('.pds-parts-search')?.value || '');
            PdsAdmin.modal.close(form);
            PdsAdmin.notify(__('Saved.', 'pds-blocks'), 'success');
        }).catch(error => PdsAdmin.notify(`${__('Not saved.', 'pds-blocks')} ${error.message}`, 'error'))
          .finally(() => button.classList.remove('px-loading-inline'));
    };

    /*====> 05 - Events <====*/
    document.addEventListener('click', event => {
        const button = event.target.closest?.('button');
        if (!button) return;
        if (button.matches('.pds-parts-edit')) return open_form(button.closest('[data-part]').getAttribute('data-part'));
        if (!editing || !form.contains(button)) return;
        if (button.matches('.pds-parts-add')) {
            editing.rows.push({key: '', label: '', type: 'text', value: '', choices: []});
            return render_form('.pds-parts-option:last-child [data-key="key"]');
        }
        if (button.matches('.pds-parts-remove')) {
            editing.rows.splice(parseInt(button.closest('[data-row]').getAttribute('data-row'), 10), 1);
            return render_form('.pds-parts-add');
        }
        if (button.matches('.pds-parts-save')) save(button);
    });

    //===> Typing: update the row; a new type changes the row's controls <===//
    const on_input = (event) => {
        const control = event.target;
        if (!editing || !form.contains(control) || !control.hasAttribute('data-key')) return;
        const row = editing.rows[parseInt(control.closest('[data-row]').getAttribute('data-row'), 10)],
              key = control.getAttribute('data-key');
        if (key === 'choices') row.choices = choices_parse(control.value);
        else row[key] = control.type === 'checkbox' ? control.checked : control.value;
        if (key === 'key') control.value = row.key = control.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9_-]/g, '');
        if (key === 'type' && event.type === 'change') {
            if (row.type === 'switch') row.value = false;
            else if (typeof row.value === 'boolean') row.value = '';
            render_form(`[data-row="${control.closest('[data-row]').getAttribute('data-row')}"] [data-key="type"]`);
        }
    };
    form.addEventListener('input', on_input);
    form.addEventListener('change', on_input);

    //===> Search <===//
    document.querySelector('.pds-parts-search')?.addEventListener('input', event => render_list(event.target.value));

    render_list();
});
