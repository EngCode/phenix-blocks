/**======> Reference By Comment <======
 * ===> 01 - Field Types and Settings
 * ===> 02 - Paths: where a field sits in the tree
 * ===> 03 - Field Row Markup
 * ===> 04 - Field Settings Markup
 * ===> 05 - Builder State: load, read, render
 * ===> 06 - Events: edit, add, move, duplicate, delete, drag
 *
 * Custom Fields builder (PB-545): the fields list of a Data Manager field group.
 * data-collection.js calls window.PdsFieldBuilder.load(form, fields) when the form opens
 * and window.PdsFieldBuilder.read(form) when it saves. The builder controls have no name
 * attribute, so the generic form code skips them.
 * A repeater's sub-fields use the same editor, nested repeaters included (MAX_DEPTH levels).
 * A field is found by its path: its index in each list from the top, joined with dots ("0", "0.2").
*/
(() => {
    //====> Translations and Escaping <====//
    const __  = window.wp?.i18n?.__ || (text => text),
          esc = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[char]),
          asList = (value) => Array.isArray(value) ? value : (value ? [value] : []);

    /*====> 01 - Field Types and Settings <====*/
    const MAX_DEPTH = 3; //===> a repeater inside a repeater inside a repeater at most

    const TYPES = [
        [__('Text', 'pds-blocks'), [['text', __('Text', 'pds-blocks')], ['textarea', __('Textarea', 'pds-blocks')], ['number', __('Number', 'pds-blocks')], ['email', __('Email', 'pds-blocks')], ['url', __('URL', 'pds-blocks')], ['date', __('Date', 'pds-blocks')], ['time', __('Time', 'pds-blocks')], ['color', __('Color', 'pds-blocks')]]],
        [__('Choice', 'pds-blocks'), [['select', __('Select', 'pds-blocks')], ['multi-select', __('Multi-Select', 'pds-blocks')], ['option-radio', __('Radio Buttons', 'pds-blocks')], ['option-checkbox', __('Checkboxes', 'pds-blocks')], ['option-switch', __('Switch', 'pds-blocks')]]],
        [__('Media and Layout', 'pds-blocks'), [['media-file', __('Media File', 'pds-blocks')], ['repeater', __('Repeater', 'pds-blocks')]]],
    ];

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

    /*====> 02 - Paths: where a field sits in the tree <====*/
    const path_parts  = (path) => String(path).split('.').map(part => parseInt(part, 10)),
          path_parent = (path) => String(path).split('.').slice(0, -1).join('.'),
          path_index  = (path) => path_parts(path).pop(),
          path_join   = (parent, index) => parent === '' ? String(index) : `${parent}.${index}`;

    //===> The List a Path Points Into: the top list, or a repeater's sub-fields <===//
    const list_at = (state, parent) => {
        if (parent === '') return state.fields;
        const owner = field_at(state, parent);
        if (!Array.isArray(owner.sub_fields)) owner.sub_fields = asList(owner.sub_fields);
        return owner.sub_fields;
    };
    const field_at = (state, path) => {
        let list = state.fields, field = null;
        path_parts(path).forEach(index => { field = list?.[index]; list = field ? asList(field.sub_fields) : []; });
        return field;
    };

    /*====> 03 - Field Row Markup <====*/
    const list_html = (fields, parent, depth) => `<ol class="pds-fb-list reset-list" data-parent="${parent}">
        ${fields.map((field, index) => field_row(field, path_join(parent, index), index, fields.length, depth)).join('')}
    </ol>`;

    const field_row = (field, path, index, total, depth) => `<li class="pds-fb-field${field._open ? ' is-open' : ''}" data-path="${path}">
        <div class="pds-fb-row" draggable="true">
            <span class="pds-fb-handle pxi-arrows-y" title="${esc(__('Drag to reorder', 'pds-blocks'))}" aria-hidden="true"></span>
            <button type="button" class="pds-fb-toggle" aria-expanded="${Boolean(field._open)}">
                <span class="pds-fb-name">${esc(field.label || __('(no label)', 'pds-blocks'))}</span>
                <code class="pds-fb-key">${esc(field.name)}</code>
            </button>
            <span class="pds-dm-chip">${esc(type_label(field.type))}${field.type === 'repeater' ? ` · ${asList(field.sub_fields).length}` : ''}</span>
            ${field.required ? `<span class="pds-dm-chip is-required">${esc(__('Required', 'pds-blocks'))}</span>` : ''}
            <div class="pds-fb-actions">
                <button type="button" class="pds-fb-move btn tiny square bg-transparent pxi-arrow-up" data-step="-1" ${index === 0 ? 'disabled' : ''} title="${esc(__('Move up', 'pds-blocks'))}" aria-label="${esc(__('Move up', 'pds-blocks'))}"></button>
                <button type="button" class="pds-fb-move btn tiny square bg-transparent pxi-arrow-down" data-step="1" ${index === total - 1 ? 'disabled' : ''} title="${esc(__('Move down', 'pds-blocks'))}" aria-label="${esc(__('Move down', 'pds-blocks'))}"></button>
                <button type="button" class="pds-fb-copy btn tiny square bg-transparent pxi-copy" title="${esc(__('Duplicate', 'pds-blocks'))}" aria-label="${esc(__('Duplicate', 'pds-blocks'))}"></button>
                <button type="button" class="pds-fb-delete btn tiny square bg-transparent color-danger pxi-close" title="${esc(__('Delete', 'pds-blocks'))}" aria-label="${esc(__('Delete', 'pds-blocks'))}"></button>
            </div>
        </div>
        ${field._open ? `<div class="pds-fb-body">${field_settings(field, path, depth)}</div>` : ''}
    </li>`;

    /*====> 04 - Field Settings Markup <====*/
    const text_control = (key, label, value, extra = '') => `<label class="pds-fb-control">
        <span class="pds-dm-label">${esc(label)}</span>
        <input type="text" class="form-control radius-sm fs-13" data-fb="${key}" value="${esc(value)}" ${extra}>
    </label>`;

    const switch_control = (key, label, checked) => `<label class="small option-control" data-type="switch">
        <input type="checkbox" data-fb="${key}" ${checked ? 'checked' : ''}><span class="switch"></span>
        <span class="fs-13">${esc(label)}</span>
    </label>`;

    const field_settings = (field, path, depth) => {
        const type = field.type || 'text',
              has  = (setting) => HAS[setting].includes(type),
              types = TYPES.map(([group, list]) => [group, list.filter(([value]) => value !== 'repeater' || depth < MAX_DEPTH - 1 || type === 'repeater')]);

        //===> Basics: label, key, type, width, help <===//
        let html = `<div class="pds-fb-grid">
            ${text_control('label', __('Label', 'pds-blocks'), field.label, 'required')}
            ${text_control('name', __('Key', 'pds-blocks'), field.name, 'required pattern="[a-z0-9_\\-]+"')}
            <label class="pds-fb-control">
                <span class="pds-dm-label">${esc(__('Type', 'pds-blocks'))}</span>
                <select class="form-control radius-sm fs-13" data-fb="type">${types.map(([group, list]) => `<optgroup label="${esc(group)}">${list.map(([value, text]) => `<option value="${value}" ${value === type ? 'selected' : ''}>${esc(text)}</option>`).join('')}</optgroup>`).join('')}</select>
            </label>
            <label class="pds-fb-control">
                <span class="pds-dm-label">${esc(__('Width', 'pds-blocks'))}</span>
                <select class="form-control radius-sm fs-13" data-fb="width">
                    ${[['full', depth ? __('Auto', 'pds-blocks') : __('Full', 'pds-blocks')], ['half', __('Half', 'pds-blocks')], ['third', __('One third', 'pds-blocks')]].map(([value, text]) => `<option value="${value}" ${(field.width || 'full') === value ? 'selected' : ''}>${esc(text)}</option>`).join('')}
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
        if (has('options')) html += options_editor(field, path);

        //===> Repeater Sub-Fields: the same editor, one level deeper <===//
        if (has('sub_fields')) html += `<fieldset class="pds-fb-options pds-fb-subs">
            <legend class="pds-dm-label">${esc(__('Sub-Fields', 'pds-blocks'))} <span class="pds-dm-chip is-count">${asList(field.sub_fields).length}</span></legend>
            ${asList(field.sub_fields).length ? list_html(asList(field.sub_fields), path, depth + 1) : `<p class="pds-dm-help">${esc(__('No sub-fields yet. Each row of the repeater has these fields.', 'pds-blocks'))}</p>`}
            <button type="button" class="pds-fb-add btn tiny light radius-sm pxi-plus" data-parent="${path}">${esc(__('Add Sub-Field', 'pds-blocks'))}</button>
        </fieldset>`;
        return html;
    };

    const options_editor = (field, path) => {
        const posts = options_posts(field.options),
              rows  = options_rows(field.options),
              types = window.PdsFieldBuilder.postTypes || [],
              group = `pds-fb-source-${path}`;

        return `<fieldset class="pds-fb-options">
            <legend class="pds-dm-label">${esc(__('Options', 'pds-blocks'))}</legend>
            <div class="pds-fb-source" role="radiogroup">
                <label class="pds-choice"><input type="radio" name="${group}" data-fb-source="list" ${posts ? '' : 'checked'}> ${esc(__('A list I write', 'pds-blocks'))}</label>
                <label class="pds-choice"><input type="radio" name="${group}" data-fb-source="posts" ${posts ? 'checked' : ''}> ${esc(__('Published posts of these post types', 'pds-blocks'))}</label>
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

    /*====> 05 - Builder State: load, read, render <====*/
    const STATE = new WeakMap();

    const render = (builder, focus) => {
        const state = STATE.get(builder),
              list  = builder.querySelector('.pds-fb-main');
        list.innerHTML = state.fields.length ? list_html(state.fields, '', 0) : '';
        builder.querySelector('.pds-fb-count').textContent = state.fields.length;
        builder.querySelector('.pds-fb-empty').hidden = state.fields.length > 0;
        if (focus) asList(focus).some(selector => { const element = builder.querySelector(selector); element?.focus(); return element; });
    };

    //===> Copy of the Fields Without UI Flags <===//
    const copy_fields = (fields) => asList(fields).map(field => {
        const copy = {...field};
        delete copy._open;
        if (copy.sub_fields !== undefined) copy.sub_fields = copy_fields(copy.sub_fields);
        return copy;
    });

    //===> Clean Copy of a Field (no empty settings, sub-fields and options in their saved shape) <===//
    const clean_field = (field) => {
        const type  = field.type || 'text',
              clean = {...field, label: field.label || '', name: field.name || '', type};
        delete clean._open;
        ['help', 'placeholder', 'default', 'width'].forEach(key => { if (!clean[key] || (key === 'width' && clean[key] === 'full')) delete clean[key]; });
        if (!(clean.required && HAS.required.includes(type))) delete clean.required;
        if (HAS.options.includes(type) && field.options !== undefined) clean.options = options_posts(field.options) ? field.options : options_rows(field.options).filter(row => row.value !== '');
        else delete clean.options;
        if (HAS.sub_fields.includes(type)) clean.sub_fields = asList(field.sub_fields).filter(sub => sub.name).map(clean_field);
        else delete clean.sub_fields;
        if (!HAS.placeholder.includes(type)) delete clean.placeholder;
        if (!HAS.default.includes(type) && !HAS.switch.includes(type)) delete clean.default;
        return clean;
    };

    //===> Check a List: a label and a key on each field, keys unique in their list; returns the first bad path <===//
    const find_invalid = (fields, parent) => {
        const keys = [];
        for (let index = 0; index < fields.length; index++) {
            const field = fields[index], path = path_join(parent, index);
            if (!field.label || !/^[a-z0-9_-]+$/.test(field.name || '') || keys.includes(field.name)) return {path, duplicate: keys.includes(field.name)};
            keys.push(field.name);
            if (field.type === 'repeater') {
                const inner = find_invalid(asList(field.sub_fields), path);
                if (inner) return inner;
            }
        }
        return null;
    };

    //===> Open a Field and Every Repeater Around It <===//
    const open_path = (state, path) => {
        const parts = String(path).split('.');
        parts.forEach((part, index) => { const field = field_at(state, parts.slice(0, index + 1).join('.')); if (field) field._open = true; });
    };

    window.PdsFieldBuilder = {
        //===> Post types for the "published posts" option source, read from the builder's data-post-types <===//
        postTypes: [],

        //===> Load a Group's Fields into the Form's Builder <===//
        load(form, fields) {
            const builder = form?.querySelector('[data-field-builder]');
            if (!builder) return;
            try { this.postTypes = JSON.parse(builder.getAttribute('data-post-types') || '[]'); } catch (error) { this.postTypes = []; }
            STATE.set(builder, {fields: copy_fields(fields)});
            render(builder);
        },

        //===> Read the Fields for Saving; null when a field is not valid (the builder opens it) <===//
        read(form) {
            const builder = form?.querySelector('[data-field-builder]'),
                  state   = builder && STATE.get(builder);
            if (!state) return [];
            const invalid = find_invalid(state.fields, '');
            if (invalid) {
                open_path(state, invalid.path);
                render(builder, `[data-path="${invalid.path}"] > .pds-fb-body [data-fb="${invalid.duplicate ? 'name' : 'label'}"]`);
                window.PdsAdmin?.notify(invalid.duplicate ? __('Two fields in the same list have the same key.', 'pds-blocks') : __('Each field needs a label and a key (lowercase letters, numbers, - and _).', 'pds-blocks'), 'error');
                return null;
            }
            return state.fields.map(clean_field);
        },
    };

    /*====> 06 - Events: edit, add, move, duplicate, delete, drag <====*/
    const builder_of = (element) => element.closest?.('[data-field-builder]'),
          path_of    = (element) => element.closest('.pds-fb-field')?.getAttribute('data-path') ?? null,
          focus_in   = (path, selector) => `[data-path="${path}"] > ${selector}`;

    //====> Typing and Choosing: update the field, re-render only when the settings change shape <====//
    const on_change = (event) => {
        const target  = event.target,
              builder = builder_of(target);
        if (!builder || !STATE.has(builder)) return;
        const state = STATE.get(builder),
              path  = path_of(target),
              field = path !== null ? field_at(state, path) : null;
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
            if ((key === 'type' || key === 'required') && event.type === 'change') return render(builder, focus_in(path, `.pds-fb-body [data-fb="${key}"]`));
            const row = target.closest('.pds-fb-field');
            row.querySelector(':scope > .pds-fb-row .pds-fb-name').textContent = field.label || __('(no label)', 'pds-blocks');
            row.querySelector(':scope > .pds-fb-row .pds-fb-key').textContent = field.name;
            return;
        }

        //===> Options Source <===//
        const source = target.getAttribute('data-fb-source');
        if (source && event.type === 'change') {
            field.options = source === 'posts' ? 'post_type:' : [];
            return render(builder, focus_in(path, `.pds-fb-body [data-fb-source="${source}"]`));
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
        }
    };

    document.addEventListener('input', on_change);
    document.addEventListener('change', on_change);

    //====> Buttons <====//
    document.addEventListener('click', event => {
        const button  = event.target.closest?.('button'),
              builder = button && builder_of(button);
        if (!builder || !STATE.has(builder)) return;
        const state = STATE.get(builder);

        //===> Add Field: at the top or in a repeater, opened, with its label focused <===//
        if (button.matches('.pds-fb-add')) {
            const parent = button.getAttribute('data-parent') || '',
                  list   = list_at(state, parent);
            list.push({label: '', name: '', type: 'text', _open: true});
            const path = path_join(parent, list.length - 1);
            if (parent !== '') open_path(state, parent);
            return render(builder, focus_in(path, '.pds-fb-body [data-fb="label"]'));
        }

        const path  = path_of(button),
              field = path !== null ? field_at(state, path) : null;
        if (!field) return;
        const parent = path_parent(path),
              index  = path_index(path),
              list   = list_at(state, parent);

        //===> Open or Close a Field <===//
        if (button.matches('.pds-fb-toggle') && button.closest('.pds-fb-field') === button.closest(`[data-path="${path}"]`)) {
            field._open = !field._open;
            return render(builder, focus_in(path, '.pds-fb-row .pds-fb-toggle'));
        }

        //===> Move Up or Down in Its List <===//
        if (button.matches('.pds-fb-move')) {
            const step = parseInt(button.getAttribute('data-step'), 10), target = index + step;
            if (target < 0 || target >= list.length) return;
            list.splice(target, 0, list.splice(index, 1)[0]);
            const moved = path_join(parent, target);
            return render(builder, [focus_in(moved, `.pds-fb-row .pds-fb-move[data-step="${step}"]:not([disabled])`), focus_in(moved, '.pds-fb-row .pds-fb-toggle')]);
        }

        //===> Duplicate: the copy goes under it with a new key <===//
        if (button.matches('.pds-fb-copy')) {
            let name = `${field.name}_copy`, count = 2;
            while (list.some(item => item.name === name)) name = `${field.name}_copy_${count++}`;
            list.splice(index + 1, 0, {...copy_fields([field])[0], name, label: `${field.label} ${__('(copy)', 'pds-blocks')}`, _open: true});
            return render(builder, focus_in(path_join(parent, index + 1), '.pds-fb-body [data-fb="label"]'));
        }

        //===> Delete: after a confirmation (saved values stay in the database) <===//
        if (button.matches('.pds-fb-delete')) {
            if (!window.confirm(`${__('Delete the field', 'pds-blocks')} "${field.label || field.name}"?\n${__('Its saved values stay in the database.', 'pds-blocks')}`)) return;
            list.splice(index, 1);
            return render(builder, parent === '' ? '.pds-fb-head .pds-fb-add' : `.pds-fb-add[data-parent="${parent}"]`);
        }

        //===> Options: add and remove rows <===//
        if (button.matches('.pds-fb-option-add')) {
            field.options = [...options_rows(field.options), {value: '', label: ''}];
            return render(builder, focus_in(path, '.pds-fb-body .pds-fb-option:last-child [data-fb-option="value"]'));
        }
        if (button.matches('.pds-fb-option-remove')) {
            const rows = options_rows(field.options);
            rows.splice(parseInt(button.closest('[data-option]').getAttribute('data-option'), 10), 1);
            field.options = rows;
            return render(builder, focus_in(path, '.pds-fb-body .pds-fb-option-add'));
        }
    });

    //====> Enter in a Builder Input Does Not Submit Anything <====//
    document.addEventListener('keydown', event => {
        if (event.key === 'Enter' && event.target.matches?.('[data-field-builder] input')) event.preventDefault();
    });

    //====> Drag and Drop: rows are dragged by their head, inside their own list <====//
    let dragging = null;
    document.addEventListener('dragstart', event => {
        const row = event.target.closest?.('.pds-fb-row');
        if (!row) return;
        dragging = {builder: builder_of(row), path: path_of(row)};
        row.closest('.pds-fb-field').classList.add('is-dragging');
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', dragging.path);
    });
    const drop_target = (event) => {
        const item = event.target.closest?.('.pds-fb-field');
        if (!dragging || !item || builder_of(item) !== dragging.builder) return null;
        const path = item.getAttribute('data-path');
        return path_parent(path) === path_parent(dragging.path) ? {item, path} : null;
    };
    document.addEventListener('dragover', event => {
        const target = drop_target(event);
        if (!target) return;
        event.preventDefault();
        event.stopPropagation();
        dragging.builder.querySelectorAll('.is-drop-target').forEach(element => element.classList.remove('is-drop-target'));
        target.item.classList.add('is-drop-target');
    });
    document.addEventListener('drop', event => {
        const target = drop_target(event);
        if (!target) return;
        event.preventDefault();
        const state = STATE.get(dragging.builder),
              list  = list_at(state, path_parent(target.path));
        list.splice(path_index(target.path), 0, list.splice(path_index(dragging.path), 1)[0]);
        render(dragging.builder);
    });
    document.addEventListener('dragend', () => {
        if (!dragging) return;
        dragging.builder.querySelectorAll('.is-dragging, .is-drop-target').forEach(element => element.classList.remove('is-dragging', 'is-drop-target'));
        dragging = null;
    });
})();
