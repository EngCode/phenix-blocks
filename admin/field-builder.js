/**======> Reference By Comment <======
 * ===> 01 - Field Types and Settings
 * ===> 02 - Field Row Markup
 * ===> 03 - Field Settings Markup
 * ===> 04 - Builder State: load, read, render
 * ===> 05 - Events: edit, add, move, duplicate, delete, drag
 *
 * Custom Fields builder (PB-545): the fields list of a Data Manager field group.
 * data-collection.js calls window.PdsFieldBuilder.load(form, fields) when the form opens
 * and window.PdsFieldBuilder.read(form) when it saves. The builder controls have no name
 * attribute, so the generic form code skips them.
*/
(() => {
    //====> Translations and Escaping <====//
    const __  = window.wp?.i18n?.__ || (text => text),
          esc = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[char]),
          asList = (value) => Array.isArray(value) ? value : (value ? [value] : []);

    /*====> 01 - Field Types and Settings <====*/
    const TYPES = [
        [__('Text', 'pds-blocks'), [['text', __('Text', 'pds-blocks')], ['textarea', __('Textarea', 'pds-blocks')], ['number', __('Number', 'pds-blocks')], ['email', __('Email', 'pds-blocks')], ['url', __('URL', 'pds-blocks')], ['date', __('Date', 'pds-blocks')], ['time', __('Time', 'pds-blocks')], ['color', __('Color', 'pds-blocks')]]],
        [__('Choice', 'pds-blocks'), [['select', __('Select', 'pds-blocks')], ['multi-select', __('Multi-Select', 'pds-blocks')], ['option-radio', __('Radio Buttons', 'pds-blocks')], ['option-checkbox', __('Checkboxes', 'pds-blocks')], ['option-switch', __('Switch', 'pds-blocks')]]],
        [__('Media and Layout', 'pds-blocks'), [['media-file', __('Media File', 'pds-blocks')], ['repeater', __('Repeater', 'pds-blocks')]]],
    ];

    //===> Sub-field types of a repeater (plain inputs) <===//
    const SUB_TYPES = [['text', __('Text', 'pds-blocks')], ['textarea', __('Textarea', 'pds-blocks')], ['number', __('Number', 'pds-blocks')], ['email', __('Email', 'pds-blocks')], ['url', __('URL', 'pds-blocks')], ['date', __('Date', 'pds-blocks')]];

    //===> Which settings each type has <===//
    const HAS = {
        placeholder : ['text', 'textarea', 'number', 'email', 'url'],
        default     : ['text', 'textarea', 'number', 'email', 'url', 'date', 'time', 'color', 'select', 'option-radio'],
        required    : ['text', 'textarea', 'number', 'email', 'url', 'date', 'time', 'select', 'multi-select', 'option-radio'],
        options     : ['select', 'multi-select', 'option-radio', 'option-checkbox'],
        switch      : ['option-switch'],
        sub_fields  : ['repeater'],
    };

    const type_label = (type) => {
        let label = type;
        TYPES.forEach(([, types]) => types.forEach(([value, text]) => { if (value === type) label = text; }));
        return label;
    };

    //===> Field Key: lowercase letters, numbers, - and _ <===//
    const to_key = (text) => String(text || '').toLowerCase().trim().replace(/\s+/g, '_').replace(/[^a-z0-9_-]/g, '');

    //===> Options: an array of {value, label}, an old object value => label, or "post_type:a,b" <===//
    const options_rows = (options) => {
        if (Array.isArray(options)) return options.map(row => ({value: String(row?.value ?? ''), label: String(row?.label ?? '')}));
        if (options && typeof options === 'object') return Object.entries(options).map(([value, label]) => ({value, label: String(label)}));
        return [];
    };
    const options_posts = (options) => typeof options === 'string' && options.startsWith('post_type:') ? options.replace('post_type:', '').split(',').map(item => item.trim()).filter(Boolean) : null;

    /*====> 02 - Field Row Markup <====*/
    const field_row = (field, index, open, total) => `<li class="pds-fb-field${open ? ' is-open' : ''}" data-index="${index}">
        <div class="pds-fb-row" draggable="true">
            <span class="pds-fb-handle pxi-arrows-y" title="${esc(__('Drag to reorder', 'pds-blocks'))}" aria-hidden="true"></span>
            <button type="button" class="pds-fb-toggle" aria-expanded="${open}">
                <span class="pds-fb-name">${esc(field.label || __('(no label)', 'pds-blocks'))}</span>
                <code class="pds-fb-key">${esc(field.name)}</code>
            </button>
            <span class="pds-dm-chip">${esc(type_label(field.type))}</span>
            ${field.required ? `<span class="pds-dm-chip is-required">${esc(__('Required', 'pds-blocks'))}</span>` : ''}
            <div class="pds-fb-actions">
                <button type="button" class="pds-fb-move btn tiny square bg-transparent pxi-arrow-up" data-step="-1" ${index === 0 ? 'disabled' : ''} title="${esc(__('Move up', 'pds-blocks'))}" aria-label="${esc(__('Move up', 'pds-blocks'))}"></button>
                <button type="button" class="pds-fb-move btn tiny square bg-transparent pxi-arrow-down" data-step="1" ${index === total - 1 ? 'disabled' : ''} title="${esc(__('Move down', 'pds-blocks'))}" aria-label="${esc(__('Move down', 'pds-blocks'))}"></button>
                <button type="button" class="pds-fb-copy btn tiny square bg-transparent pxi-copy" title="${esc(__('Duplicate', 'pds-blocks'))}" aria-label="${esc(__('Duplicate', 'pds-blocks'))}"></button>
                <button type="button" class="pds-fb-delete btn tiny square bg-transparent color-danger pxi-close" title="${esc(__('Delete', 'pds-blocks'))}" aria-label="${esc(__('Delete', 'pds-blocks'))}"></button>
            </div>
        </div>
        ${open ? `<div class="pds-fb-body">${field_settings(field)}</div>` : ''}
    </li>`;

    /*====> 03 - Field Settings Markup <====*/
    const text_control = (key, label, value, extra = '') => `<label class="pds-fb-control">
        <span class="pds-dm-label">${esc(label)}</span>
        <input type="text" class="form-control radius-sm fs-13" data-fb="${key}" value="${esc(value)}" ${extra}>
    </label>`;

    const switch_control = (key, label, checked) => `<label class="small option-control" data-type="switch">
        <input type="checkbox" data-fb="${key}" ${checked ? 'checked' : ''}><span class="switch"></span>
        <span class="fs-13">${esc(label)}</span>
    </label>`;

    const field_settings = (field) => {
        const type = field.type || 'text',
              has  = (setting) => HAS[setting].includes(type);

        //===> Basics: label, key, type, width, help <===//
        let html = `<div class="pds-fb-grid">
            ${text_control('label', __('Label', 'pds-blocks'), field.label, 'required')}
            ${text_control('name', __('Key', 'pds-blocks'), field.name, 'required pattern="[a-z0-9_\\-]+"')}
            <label class="pds-fb-control">
                <span class="pds-dm-label">${esc(__('Type', 'pds-blocks'))}</span>
                <select class="form-control radius-sm fs-13" data-fb="type">${TYPES.map(([group, types]) => `<optgroup label="${esc(group)}">${types.map(([value, text]) => `<option value="${value}" ${value === type ? 'selected' : ''}>${esc(text)}</option>`).join('')}</optgroup>`).join('')}</select>
            </label>
            <label class="pds-fb-control">
                <span class="pds-dm-label">${esc(__('Width', 'pds-blocks'))}</span>
                <select class="form-control radius-sm fs-13" data-fb="width">
                    ${[['full', __('Full', 'pds-blocks')], ['half', __('Half', 'pds-blocks')], ['third', __('One third', 'pds-blocks')]].map(([value, text]) => `<option value="${value}" ${(field.width || 'full') === value ? 'selected' : ''}>${esc(text)}</option>`).join('')}
                </select>
            </label>
            <div class="pds-fb-control is-wide">${text_control('help', __('Help Text', 'pds-blocks'), field.help)}</div>
            ${has('placeholder') ? text_control('placeholder', __('Placeholder', 'pds-blocks'), field.placeholder) : ''}
            ${has('default') ? text_control('default', __('Default Value', 'pds-blocks'), field.default, ['select', 'option-radio'].includes(type) ? `placeholder="${esc(__('An option value', 'pds-blocks'))}"` : '') : ''}
        </div>`;

        //===> Switches: required, on by default <===//
        const switches = [];
        if (has('required')) switches.push(switch_control('required', __('Required', 'pds-blocks'), field.required));
        if (has('switch')) switches.push(switch_control('default', __('On by default', 'pds-blocks'), field.default === 'yes'));
        if (switches.length) html += `<div class="pds-dm-switches">${switches.join('')}</div>`;

        //===> Options Editor <===//
        if (has('options')) html += options_editor(field);

        //===> Repeater Sub-Fields <===//
        if (has('sub_fields')) html += sub_fields_editor(field);
        return html;
    };

    const options_editor = (field) => {
        const posts = options_posts(field.options),
              rows  = options_rows(field.options),
              types = window.PdsFieldBuilder.postTypes || [];

        return `<fieldset class="pds-fb-options">
            <legend class="pds-dm-label">${esc(__('Options', 'pds-blocks'))}</legend>
            <div class="pds-fb-source" role="radiogroup">
                <label class="pds-choice"><input type="radio" name="pds-fb-source" data-fb-source="list" ${posts ? '' : 'checked'}> ${esc(__('A list I write', 'pds-blocks'))}</label>
                <label class="pds-choice"><input type="radio" name="pds-fb-source" data-fb-source="posts" ${posts ? 'checked' : ''}> ${esc(__('Published posts of these post types', 'pds-blocks'))}</label>
            </div>
            ${posts ? `<div class="pds-fb-post-types">${types.map(([value, text]) => `<label class="pds-choice"><input type="checkbox" data-fb-post-type="${esc(value)}" ${posts.includes(value) ? 'checked' : ''}> ${esc(text)}</label>`).join('')}</div>`
            : `<ol class="pds-fb-option-rows reset-list">
                ${rows.map((row, index) => `<li class="pds-fb-option" data-option="${index}">
                    <input type="text" class="form-control small radius-sm fs-13" data-fb-option="value" value="${esc(row.value)}" placeholder="${esc(__('Value', 'pds-blocks'))}" aria-label="${esc(__('Value', 'pds-blocks'))}">
                    <input type="text" class="form-control small radius-sm fs-13" data-fb-option="label" value="${esc(row.label)}" placeholder="${esc(__('Label', 'pds-blocks'))}" aria-label="${esc(__('Label', 'pds-blocks'))}">
                    <button type="button" class="pds-fb-option-remove btn tiny square bg-transparent color-danger pxi-close" aria-label="${esc(__('Remove option', 'pds-blocks'))}"></button>
                </li>`).join('')}
            </ol>
            <button type="button" class="pds-fb-option-add btn tiny light radius-sm pxi-plus">${esc(__('Add Option', 'pds-blocks'))}</button>
            <p class="pds-dm-help">${esc(__('The value is saved; the label is what editors see. An empty label uses the value.', 'pds-blocks'))}</p>`}
        </fieldset>`;
    };

    const sub_fields_editor = (field) => `<fieldset class="pds-fb-options">
        <legend class="pds-dm-label">${esc(__('Sub-Fields', 'pds-blocks'))}</legend>
        <ol class="pds-fb-option-rows reset-list">
            ${asList(field.sub_fields).map((sub, index) => `<li class="pds-fb-option is-sub" data-sub="${index}">
                <input type="text" class="form-control small radius-sm fs-13" data-fb-sub="label" value="${esc(sub.label)}" placeholder="${esc(__('Label', 'pds-blocks'))}" aria-label="${esc(__('Label', 'pds-blocks'))}">
                <input type="text" class="form-control small radius-sm fs-13" data-fb-sub="name" value="${esc(sub.name)}" placeholder="${esc(__('Key', 'pds-blocks'))}" aria-label="${esc(__('Key', 'pds-blocks'))}">
                <select class="form-control small radius-sm fs-13" data-fb-sub="type" aria-label="${esc(__('Type', 'pds-blocks'))}">${SUB_TYPES.map(([value, text]) => `<option value="${value}" ${(sub.type || 'text') === value ? 'selected' : ''}>${esc(text)}</option>`).join('')}</select>
                <button type="button" class="pds-fb-sub-remove btn tiny square bg-transparent color-danger pxi-close" aria-label="${esc(__('Remove sub-field', 'pds-blocks'))}"></button>
            </li>`).join('')}
        </ol>
        <button type="button" class="pds-fb-sub-add btn tiny light radius-sm pxi-plus">${esc(__('Add Sub-Field', 'pds-blocks'))}</button>
        <p class="pds-dm-help">${esc(__('Each row of the repeater has these fields.', 'pds-blocks'))}</p>
    </fieldset>`;

    /*====> 04 - Builder State: load, read, render <====*/
    const STATE = new WeakMap();

    const render = (builder, focus) => {
        const state = STATE.get(builder),
              list  = builder.querySelector('.pds-fb-list');
        list.innerHTML = state.fields.map((field, index) => field_row(field, index, index === state.open, state.fields.length)).join('');
        builder.querySelector('.pds-fb-count').textContent = state.fields.length;
        builder.querySelector('.pds-fb-empty').hidden = state.fields.length > 0;
        if (focus) list.querySelector(focus)?.focus();
    };

    //===> Clean Copy of a Field (no empty settings, sub-fields and options in their saved shape) <===//
    const clean_field = (field) => {
        const type  = field.type || 'text',
              clean = {label: field.label || '', name: field.name || '', type};
        ['help', 'placeholder', 'default', 'width'].forEach(key => { if (field[key] && !(key === 'width' && field[key] === 'full')) clean[key] = field[key]; });
        if (field.required && HAS.required.includes(type)) clean.required = true;
        if (HAS.options.includes(type) && field.options !== undefined) clean.options = options_posts(field.options) ? field.options : options_rows(field.options).filter(row => row.value !== '');
        if (HAS.sub_fields.includes(type)) clean.sub_fields = asList(field.sub_fields).filter(sub => sub.name);
        if (!HAS.placeholder.includes(type)) delete clean.placeholder;
        if (!HAS.default.includes(type) && !HAS.switch.includes(type)) delete clean.default;
        return {...field, ...clean};
    };

    window.PdsFieldBuilder = {
        //===> Post types for the "published posts" option source, filled by the page <===//
        postTypes: [],

        //===> Load a Group's Fields into the Form's Builder <===//
        load(form, fields) {
            const builder = form?.querySelector('[data-field-builder]');
            if (!builder) return;
            try { this.postTypes = JSON.parse(builder.getAttribute('data-post-types') || '[]'); } catch (error) { this.postTypes = []; }
            STATE.set(builder, {fields: asList(fields).map(field => ({...field})), open: -1});
            render(builder);
        },

        //===> Read the Fields for Saving; null when a field is not valid (the builder opens it) <===//
        read(form) {
            const builder = form?.querySelector('[data-field-builder]'),
                  state   = builder && STATE.get(builder);
            if (!state) return [];
            const keys = [];
            for (let index = 0; index < state.fields.length; index++) {
                const field = state.fields[index];
                if (!field.label || !/^[a-z0-9_-]+$/.test(field.name || '') || keys.includes(field.name)) {
                    state.open = index;
                    render(builder, '[data-fb="name"]');
                    window.PdsAdmin?.notify(keys.includes(field.name) ? __('Two fields have the same key.', 'pds-blocks') : __('Each field needs a label and a key (lowercase letters, numbers, - and _).', 'pds-blocks'), 'error');
                    return null;
                }
                keys.push(field.name);
            }
            return state.fields.map(clean_field);
        },
    };

    /*====> 05 - Events: edit, add, move, duplicate, delete, drag <====*/
    const builder_of = (element) => element.closest?.('[data-field-builder]'),
          field_of   = (element) => parseInt(element.closest('.pds-fb-field')?.getAttribute('data-index'), 10);

    //====> Typing and Choosing: update the field, re-render only when the row or the settings change shape <====//
    const on_change = (event) => {
        const target  = event.target,
              builder = builder_of(target);
        if (!builder || !STATE.has(builder)) return;
        const state = STATE.get(builder),
              index = field_of(target),
              field = state.fields[index];
        if (!field) return;

        //===> Field Setting <===//
        const key = target.getAttribute('data-fb');
        if (key) {
            let value = target.type === 'checkbox' ? target.checked : target.value;
            if (key === 'default' && target.type === 'checkbox') value = target.checked ? 'yes' : '';
            if (key === 'label' && (!field.name || field.name === to_key(field.label))) {
                field.name = to_key(value);
                const key_input = target.closest('.pds-fb-body')?.querySelector('[data-fb="name"]');
                if (key_input) key_input.value = field.name;
            }
            field[key] = value;
            if (key === 'type' && event.type === 'change') return render(builder, '[data-fb="type"]');
            const row = target.closest('.pds-fb-field');
            row.querySelector('.pds-fb-name').textContent = field.label || __('(no label)', 'pds-blocks');
            row.querySelector('.pds-fb-key').textContent = field.name;
            if (key === 'required' && event.type === 'change') render(builder, '[data-fb="required"]');
            return;
        }

        //===> Options Source <===//
        const source = target.getAttribute('data-fb-source');
        if (source && event.type === 'change') {
            field.options = source === 'posts' ? 'post_type:' : [];
            return render(builder, `[data-fb-source="${source}"]`);
        }

        //===> Post Types of the Options <===//
        if (target.hasAttribute('data-fb-post-type')) {
            const checked = [...target.closest('.pds-fb-post-types').querySelectorAll('[data-fb-post-type]:checked')].map(input => input.getAttribute('data-fb-post-type'));
            field.options = `post_type:${checked.join(',')}`;
            return;
        }

        //===> Option Row <===//
        const option_key = target.getAttribute('data-fb-option');
        if (option_key) {
            const rows = options_rows(field.options),
                  row  = parseInt(target.closest('[data-option]').getAttribute('data-option'), 10);
            rows[row][option_key] = target.value;
            field.options = rows;
            return;
        }

        //===> Sub-Field Row <===//
        const sub_key = target.getAttribute('data-fb-sub');
        if (sub_key) {
            const subs = asList(field.sub_fields).map(sub => ({...sub})),
                  row  = parseInt(target.closest('[data-sub]').getAttribute('data-sub'), 10);
            subs[row][sub_key] = target.value;
            if (sub_key === 'label' && (!subs[row].name || subs[row].name === to_key(asList(field.sub_fields)[row]?.label))) {
                subs[row].name = to_key(target.value);
                const name_input = target.closest('[data-sub]').querySelector('[data-fb-sub="name"]');
                if (name_input) name_input.value = subs[row].name;
            }
            field.sub_fields = subs;
        }
    };

    document.addEventListener('input', on_change);
    document.addEventListener('change', on_change);

    //====> Buttons <====//
    document.addEventListener('click', event => {
        const button  = event.target.closest?.('button'),
              builder = button && builder_of(button);
        if (!builder || !STATE.has(builder)) return;
        const state = STATE.get(builder),
              index = field_of(button),
              field = state.fields[index];

        //===> Add Field: opened, with its label focused <===//
        if (button.matches('.pds-fb-add')) {
            state.fields.push({label: '', name: '', type: 'text'});
            state.open = state.fields.length - 1;
            return render(builder, '.is-open [data-fb="label"]');
        }
        if (!field && !button.matches('.pds-fb-add')) return;

        //===> Open or Close a Field <===//
        if (button.matches('.pds-fb-toggle')) {
            state.open = state.open === index ? -1 : index;
            return render(builder, `[data-index="${index}"] .pds-fb-toggle`);
        }

        //===> Move Up or Down <===//
        if (button.matches('.pds-fb-move')) {
            const target = index + parseInt(button.getAttribute('data-step'), 10);
            if (target < 0 || target >= state.fields.length) return;
            state.fields.splice(target, 0, state.fields.splice(index, 1)[0]);
            if (state.open === index) state.open = target;
            else if (state.open === target) state.open = index;
            return render(builder, `[data-index="${target}"] .pds-fb-move[data-step="${button.getAttribute('data-step')}"]:not([disabled])`);
        }

        //===> Duplicate: the copy goes under it with a new key <===//
        if (button.matches('.pds-fb-copy')) {
            let name = `${field.name}_copy`, count = 2;
            while (state.fields.some(item => item.name === name)) name = `${field.name}_copy_${count++}`;
            state.fields.splice(index + 1, 0, JSON.parse(JSON.stringify({...field, name, label: `${field.label} ${__('(copy)', 'pds-blocks')}`})));
            state.open = index + 1;
            return render(builder, '.is-open [data-fb="label"]');
        }

        //===> Delete: after a confirmation (saved values stay in the database) <===//
        if (button.matches('.pds-fb-delete')) {
            if (!window.confirm(`${__('Delete the field', 'pds-blocks')} "${field.label || field.name}"?\n${__('Its saved values stay in the database.', 'pds-blocks')}`)) return;
            state.fields.splice(index, 1);
            state.open = -1;
            return render(builder, '.pds-fb-add');
        }

        //===> Options: add and remove rows <===//
        if (button.matches('.pds-fb-option-add')) {
            field.options = [...options_rows(field.options), {value: '', label: ''}];
            return render(builder, '.pds-fb-option:last-child [data-fb-option="value"]');
        }
        if (button.matches('.pds-fb-option-remove')) {
            const rows = options_rows(field.options);
            rows.splice(parseInt(button.closest('[data-option]').getAttribute('data-option'), 10), 1);
            field.options = rows;
            return render(builder, '.pds-fb-option-add');
        }

        //===> Sub-Fields: add and remove rows <===//
        if (button.matches('.pds-fb-sub-add')) {
            field.sub_fields = [...asList(field.sub_fields), {label: '', name: '', type: 'text'}];
            return render(builder, '.pds-fb-option:last-child [data-fb-sub="label"]');
        }
        if (button.matches('.pds-fb-sub-remove')) {
            const subs = [...asList(field.sub_fields)];
            subs.splice(parseInt(button.closest('[data-sub]').getAttribute('data-sub'), 10), 1);
            field.sub_fields = subs;
            return render(builder, '.pds-fb-sub-add');
        }
    });

    //====> Enter in a Builder Input Does Not Submit Anything <====//
    document.addEventListener('keydown', event => {
        if (event.key === 'Enter' && event.target.matches?.('[data-field-builder] input')) event.preventDefault();
    });

    //====> Drag and Drop: rows are dragged by their head <====//
    let dragging = null;
    document.addEventListener('dragstart', event => {
        const row = event.target.closest?.('.pds-fb-row');
        if (!row) return;
        dragging = {builder: builder_of(row), index: field_of(row)};
        row.closest('.pds-fb-field').classList.add('is-dragging');
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', String(dragging.index));
    });
    document.addEventListener('dragover', event => {
        const item = event.target.closest?.('.pds-fb-field');
        if (!dragging || !item || builder_of(item) !== dragging.builder) return;
        event.preventDefault();
        dragging.builder.querySelectorAll('.is-drop-target').forEach(element => element.classList.remove('is-drop-target'));
        item.classList.add('is-drop-target');
    });
    document.addEventListener('drop', event => {
        const item = event.target.closest?.('.pds-fb-field');
        if (!dragging || !item || builder_of(item) !== dragging.builder) return;
        event.preventDefault();
        const state = STATE.get(dragging.builder),
              target = field_of(item),
              moved = state.fields[state.open];
        state.fields.splice(target, 0, state.fields.splice(dragging.index, 1)[0]);
        state.open = moved ? state.fields.indexOf(moved) : -1;
        render(dragging.builder);
    });
    document.addEventListener('dragend', () => {
        if (!dragging) return;
        dragging.builder.querySelectorAll('.is-dragging, .is-drop-target').forEach(element => element.classList.remove('is-dragging', 'is-drop-target'));
        dragging = null;
    });
})();
