document.addEventListener('DOMContentLoaded', ready => {
    //===> Bind an event to every element matching a selector (window.PdsAdmin comes from admin/scripts.js) <===//
    const onAll = (selector, event, callback) => document.querySelectorAll(selector).forEach(element => element.addEventListener(event, callback));

    //===> Get Options Method <===//
    async function get_options() {
        //===> Connect to the API <===//
        const response = await fetch(`${PDS_WP_KEY.root}options`, {
            method : 'GET', //===> [GET, POST, PUT, DELETE].
            headers: {      //===> WP Cookies Auth
                "Content-Type": "application/json",
                "X-WP-Nonce": PDS_WP_KEY.nonce
            },
            credentials: "same-origin",
        });

        //===> Return Data <===//
        return response.json();
    }

    //===> Update Options Method <===//
    async function update_options(options) {
        //===> Get Data <===//
        let data = {...options};

        //===> Connect to the API <===//
        const response = await fetch(`${PDS_WP_KEY.root}options`, {
            method : 'POST', //===> [GET, POST, PUT, DELETE].
            headers: {       //===> WP Cookies Auth
                "X-WP-Nonce"   : PDS_WP_KEY.nonce,
                "Content-Type" : "application/json",
            },
            credentials: "same-origin",
            body : JSON.stringify(data)
        });

        //===> Return Response <===//
        return await response;
    }

    //====> Translations and Escaping <====//
    const __  = window.wp?.i18n?.__ || (text => text),
          esc = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[char]),
          asList = (value) => Array.isArray(value) ? value : (value ? [value] : []);

    //===> The Item an Edit Form Is Showing (read by update_controls) <===//
    let dataItem = {};

    //====> Chips: the names an item links to <====//
    const chips = (items, empty) => {
        const list = asList(items);
        if (!list.length) return `<span class="pds-dm-chip is-empty">${esc(empty)}</span>`;
        return list.map(item => `<span class="pds-dm-chip">${esc(item)}</span>`).join('');
    };

    //====> Data Lists (PB-542): what each row shows and which quick options it has <====//
    const ROWS = {
        pds_types: {
            icon    : item => `dashicons dashicons-${esc(item.menu_icon || 'admin-post')}`,
            meta    : item => chips(item.taxonomies, __('No taxonomies', 'pds-blocks')),
            quick   : [['label', __('Label', 'pds-blocks')], ['label-singular', __('Singular Label', 'pds-blocks')], ['menu_icon', __('Menu Icon', 'pds-blocks')]],
            toggles : [['hierarchical', __('Hierarchical', 'pds-blocks')]],
            status  : true,
        },
        pds_taxonomies: {
            icon    : () => 'pxi-stack',
            meta    : item => chips(item.post_types, __('No post types', 'pds-blocks')),
            quick   : [['label', __('Label', 'pds-blocks')], ['label-singular', __('Singular Label', 'pds-blocks')]],
            toggles : [['hierarchical', __('Hierarchical', 'pds-blocks')]],
            status  : true,
        },
        pds_metabox: {
            icon    : () => 'pxi-pencil',
            meta    : item => `<span class="pds-dm-chip is-count">${esc(asList(item.fields).length)} ${esc(__('fields', 'pds-blocks'))}</span>` + chips(asList(item.post_types).length ? item.post_types : item.taxonomies, __('No location', 'pds-blocks')),
            quick   : [['label', __('Group Title', 'pds-blocks')]],
            toggles : [],
            status  : false,
        },
    };

    //===> Quick Options: the row's own small form <===//
    const quick_form = (row, item) => `<div class="pds-dm-quick" hidden>
        <div class="pds-dm-quick-fields">
            ${row.quick.map(([key, label]) => `<label class="pds-dm-quick-field">
                <span class="pds-dm-label">${esc(label)}</span>
                <input type="text" class="form-control small radius-sm fs-13" data-quick="${esc(key)}" value="${esc(item[key])}" ${key === 'label' ? 'required' : ''} ${key === 'menu_icon' ? 'data-icon-picker placeholder="category"' : ''} />
            </label>`).join('')}
            ${row.toggles.map(([key, label]) => `<label class="small option-control pds-dm-quick-toggle" data-type="switch">
                <input type="checkbox" data-quick="${esc(key)}" ${item[key] ? 'checked' : ''} /><span class="switch"></span>
                <span class="fs-13">${esc(label)}</span>
            </label>`).join('')}
        </div>
        <div class="pds-dm-quick-actions">
            <button type="button" class="quick-cancel btn tiny light radius-sm">${esc(__('Cancel', 'pds-blocks'))}</button>
            <button type="button" class="quick-save btn tiny primary radius-sm">${esc(__('Save', 'pds-blocks'))}</button>
        </div>
    </div>`;

    //===> Data Row: icon, label and key, links, status, actions and quick options <===//
    const item_row = (type, item) => {
        const row = ROWS[type], label = esc(item.label || item.name);
        return `<li class="pds-dm-row" data-name="${esc(item.name)}">
            <div class="pds-dm-row-main">
                <span class="pds-dm-icon ${row.icon(item)}" aria-hidden="true"></span>
                <div class="pds-dm-title">
                    <strong class="item-label">${label}</strong>
                    <code class="item-name">${esc(item.name)}</code>
                </div>
                <div class="pds-dm-meta">${row.meta(item)}</div>
                ${row.status ? `<label class="small option-control pds-dm-status" data-type="switch" title="${esc(__('Enabled', 'pds-blocks'))}">
                    <input type="checkbox" name="item-status" aria-label="${esc(__('Enabled', 'pds-blocks'))}: ${label}" ${item.enable ? 'checked' : ''} /><span class="switch"></span>
                </label>` : ''}
                <div class="pds-dm-actions">
                    <button type="button" class="quick-item btn tiny light radius-sm" aria-expanded="false">${esc(__('Quick Edit', 'pds-blocks'))}</button>
                    <button type="button" class="edit-item btn tiny light radius-sm">${esc(__('Advanced', 'pds-blocks'))}</button>
                    <button type="button" class="remove-item btn tiny square bg-transparent color-danger pxi-close" title="${esc(__('Delete', 'pds-blocks'))}" aria-label="${esc(__('Delete', 'pds-blocks'))}: ${label}"></button>
                </div>
            </div>
            ${quick_form(row, item)}
        </li>`;
    };

    //===> Menu Location Row <===//
    const location_template = (item) => `<li class="pds-dm-row" data-name="${esc(item.name)}">
        <div class="pds-dm-row-main">
            <span class="pds-dm-icon pxi-list" aria-hidden="true"></span>
            <div class="pds-dm-title">
                <strong class="item-label">${esc(item.title)}</strong>
                <code class="item-name">${esc(item.name)}</code>
            </div>
            ${item.name !== "main-menu" ? `<div class="pds-dm-actions">
                <button type="button" class="remove-item btn tiny square bg-transparent color-danger pxi-close" title="${esc(__('Delete', 'pds-blocks'))}" aria-label="${esc(__('Delete', 'pds-blocks'))}: ${esc(item.title)}"></button>
            </div>` : ''}
        </div>
    </li>`;
    //===> Success Notification <===//
    const data_success = (message) => {
        PdsAdmin.notify(message, "success");
    };

    //===> Create New Item Method <===//
    const createNewItem = (form_Controls) => {
        //===> Define Data <===//
        let new_item = {};

        //===> Get Data from Form <===//
        form_Controls.forEach(control => {
            //===> Define Data <===//
            let control_name = control.getAttribute('name'),
                isFormRepeater = control.parentElement.closest('.px-form-repeater') || false,
                control_value = getControlValue(control);

            //===> Validate Name as ID <===//
            if (control_name === 'name')  control_value = control_value.toLowerCase().replaceAll(' ','-');

            //===> if Repeater Array <===//
            if (isFormRepeater) {
                //===> Convert to Keys <===//
                let control_keys = control_name.split('[').map(key => key.replace(']', ''));

                //===> Create the keys if not exist <===//
                let fields_key = control_keys[0],
                    fields_row = control_keys[1],
                    field_name = control_keys[2];

                //===> Create the fields Array if not Existed <===//
                if (!new_item[fields_key]) new_item[fields_key] = [];
                if (!new_item[fields_key][parseInt(fields_row)]) new_item[fields_key][parseInt(fields_row)] = {};

                //===> Set the new Data <===//
                new_item[fields_key][parseInt(fields_row)][field_name] = control_value;
            } else {
                //===> Set Data <===//
                new_item[control_name] = control_value;
            }
        });

        //===> Return Data <===//
        return new_item;
    },

    //===> Get Control Value Method <===//
    getControlValue = (control) => {
        //===> Define Data <===//
        let control_value = control.value;

        //===> if the Field is Boolean <===//
        if (control.getAttribute('type') === "checkbox") control_value = control.checked;

        //===> if the Field is Multiple Select <===//
        if (control.tagName === "SELECT" && control.getAttribute('multiple') !== null) {
            //===> Get and Filter Data <===//
            let array_val = PdsAdmin.selectValues(control);

            //===> Set Data <===//
            control_value = array_val;
        }

        //===> Return Data <===//
        return control_value;
    },

    //===> Update Controls Method <===//
    update_controls = (FormControls) => FormControls.forEach(control => {
        //===> Define Data <===//
        let isFormRepeater = control.parentElement.closest('.px-form-repeater') || false,
            control_name = control.getAttribute('name'),
            control_tag  = control.tagName,
            control_data = dataItem[control_name],
            control_type = control.getAttribute('type');

        //===> Check if its a Repeater Control <===//
        if (isFormRepeater) {
            //===> Get Data <===//
            let repeaterKey = isFormRepeater.getAttribute('data-fields-key'),
                repeaterRow = control.closest(`.px-form-repeater-fields`).getAttribute('data-item-key'),
                real_name   = control_name.replace(`${repeaterKey}`, '').replace(`[${repeaterRow}]`, '').replace('[', '').replace(']', '');
            //===> Correct Data <===//
            control_data = dataItem[repeaterKey][parseInt(repeaterRow)][real_name];
        }

        //===> Checkboxes Take the Item's Value Even When It Is Off (reset_controls restores the defaults) <===//
        if (control_name && control_type === 'checkbox') return control.checked = control_data === undefined || control_data === '' ? control.defaultChecked : Boolean(control_data);

        //===> Check for Data <===//
        if (control_name && control_data) {
            //===> Select Controls <===//
            if (control_tag === 'SELECT') {
                //===> Define Data <===//
                let data_value = typeof(control_data) === 'string' ? control_data.split(' ') : control_data;

                //===> Select the Options (attribute for the Phenix select, property for the native one) <===//
                control.querySelectorAll('option').forEach(option => {
                    const isSelected = option.value.length > 0 && data_value.includes(option.value);
                    if (isSelected) { option.setAttribute('selected', true); option.selected = true; }
                    else if (!control.multiple) option.removeAttribute('selected');
                });

                //===> Single select: set the value (a multiple select keeps the options selected above) <===//
                if (!control.multiple) control.value = control_data;

                //===> Redraw the Phenix select <===//
                PdsAdmin.refreshSelect(control);
            }
            //===> Textarea Controls <===//
            else if (control_tag === 'TEXTAREA') {
                control.value = control_data;
                control.textContent = control_data;
            }
            //===> Normal Controls <===//
            else {
                //===> Checkbox Controls <===//
                if(control_type === 'checkbox') control.checked = control_data;
                //===> Normal Inputs <===//
                else {control.value = control_data;}
            }
        }
    }),

    //===> Reset Controls Method <===//
    reset_controls = (FormControls, FormElement) => {
        //===> Repeater Reset <====//
        FormElement.querySelectorAll('[data-item-key]').forEach(repeater => {
            if (parseInt(repeater.getAttribute('data-item-key')) > 0) repeater.remove(); //===> keep only the first row (> 1 left a stale row when a second item was edited) <===//
        });

        //===> Reset Controls <====//
        FormControls.forEach(control => {
            //===> Define Data <===//
            let control_tag = control.tagName;
    
            //===> Reset Value <===//
            if (control_tag === 'SELECT') {
                //===> Unselect the Options <===//
                //===> Options Marked data-default Are Selected Again <===//
                control.querySelectorAll('option').forEach(option => {
                    const isDefault = option.hasAttribute('data-default');
                    isDefault ? option.setAttribute('selected', true) : option.removeAttribute('selected');
                    option.selected = isDefault;
                });
                if (!control.multiple && !control.querySelector('option[data-default]')) control.value = "";
                PdsAdmin.refreshSelect(control);
            }
    
            //===> Textarea Controls <===//
            else if (control_tag === 'TEXTAREA') {
                control.value = "";
                control.textContent = "";
            }
    
            //===> Other Controls <===//
            else control.getAttribute('type') === 'checkbox' ? control.checked = control.defaultChecked : control.value = "";
        });
    }

    //====> Menu Icon Picker (PB-543): a Dashicons panel on any input[data-icon-picker]; the input stays editable <====//
    const DASHICONS = (() => { try { return JSON.parse(document.getElementById('pds-dashicons')?.textContent || '[]'); } catch (error) { return []; } })();

    //===> Preview: the input's icon next to it <===//
    const icon_preview = (input) => {
        const preview = input.closest('.pds-icon-picker')?.querySelector('.pds-icon-picker-preview');
        if (preview) preview.className = `pds-icon-picker-preview dashicons dashicons-${(input.value || input.placeholder || 'category').replace(/^dashicons-/, '').replace(/[^a-z0-9-]/g, '')}`;
    };
    const refresh_icon_pickers = (scope) => scope.querySelectorAll('input[data-icon-picker]').forEach(icon_preview);

    //===> Panel: drawn on the first open, filtered by its search <===//
    const icon_panel_open = (picker, open) => {
        const panel  = picker.querySelector('.pds-icon-picker-panel'),
              toggle = picker.querySelector('.pds-icon-picker-toggle'),
              input  = picker.querySelector('input[data-icon-picker]');
        document.querySelectorAll('.pds-icon-picker.is-open').forEach(other => other !== picker && icon_panel_open(other, false));
        if (open && !panel.dataset.ready) {
            panel.querySelector('.pds-icon-picker-grid').innerHTML = DASHICONS.map(name => `<button type="button" class="pds-icon-picker-item dashicons dashicons-${esc(name)}" data-icon="${esc(name)}" title="${esc(name)}" aria-label="${esc(name)}"></button>`).join('');
            panel.dataset.ready = '1';
        }
        panel.hidden = !open;
        picker.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) {
            panel.querySelectorAll('.pds-icon-picker-item').forEach(item => item.classList.toggle('is-active', item.dataset.icon === input.value));
            panel.querySelector('.pds-icon-picker-search').focus();
        }
    };

    //===> Enhance the Inputs: preview, toggle and panel around each one <===//
    const icon_pickers = (scope) => scope.querySelectorAll('input[data-icon-picker]:not([data-icon-ready])').forEach(input => {
        input.setAttribute('data-icon-ready', '1');
        const picker = document.createElement('div');
        picker.className = 'pds-icon-picker';
        input.parentNode.insertBefore(picker, input);
        picker.insertAdjacentHTML('afterbegin', '<span class="pds-icon-picker-preview" aria-hidden="true"></span>');
        picker.appendChild(input);
        picker.insertAdjacentHTML('beforeend', `<button type="button" class="pds-icon-picker-toggle btn small light radius-sm" aria-expanded="false" aria-label="${esc(__('Choose an icon', 'pds-blocks'))}">${esc(__('Choose', 'pds-blocks'))}</button>
            <div class="pds-icon-picker-panel" hidden>
                <input type="search" class="pds-icon-picker-search form-control small radius-sm fs-13" placeholder="${esc(__('Search icons', 'pds-blocks'))}" aria-label="${esc(__('Search icons', 'pds-blocks'))}" />
                <div class="pds-icon-picker-grid" role="listbox" aria-label="${esc(__('Dashicons', 'pds-blocks'))}"></div>
            </div>`);
        input.addEventListener('input', () => icon_preview(input));
        icon_preview(input);
    });

    //===> Picker Events: toggle, pick, search, outside click and Escape <===//
    document.addEventListener('click', event => {
        const picker = event.target.closest('.pds-icon-picker');
        if (!picker) return document.querySelectorAll('.pds-icon-picker.is-open').forEach(open => icon_panel_open(open, false));
        if (event.target.closest('.pds-icon-picker-toggle')) return icon_panel_open(picker, !picker.classList.contains('is-open'));
        const item = event.target.closest('.pds-icon-picker-item');
        if (!item) return;
        const input = picker.querySelector('input[data-icon-picker]');
        input.value = item.dataset.icon;
        input.dispatchEvent(new Event('input', {bubbles: true}));
        icon_panel_open(picker, false);
        input.focus();
    });

    document.addEventListener('input', event => {
        if (!event.target.matches('.pds-icon-picker-search')) return;
        const query = event.target.value.trim().toLowerCase();
        event.target.nextElementSibling.querySelectorAll('.pds-icon-picker-item').forEach(item => item.hidden = query !== '' && !item.dataset.icon.includes(query));
    });

    document.addEventListener('keydown', event => {
        const picker = event.target.closest?.('.pds-icon-picker.is-open');
        if (!picker || event.key !== 'Escape') return;
        event.stopImmediatePropagation();
        icon_panel_open(picker, false);
        picker.querySelector('.pds-icon-picker-toggle').focus();
    }, true);

    //====> Lists State: the items of each list, its page and search (PB-542) <====//
    const PER_PAGE = 10,
          LISTS    = {};

    //===> Render a List: the search, the current page, the empty state and the pages <===//
    const render_list = (type) => {
        const list = document.querySelector(`.${type}_list`);
        if (!list || !LISTS[type]) return;

        //===> Filter by the Search <===//
        const state = LISTS[type],
              query = state.query.trim().toLowerCase(),
              items = state.items.filter(item => !query || `${item.label || item.title || ''} ${item.name || ''}`.toLowerCase().includes(query)),
              pages = Math.max(1, Math.ceil(items.length / PER_PAGE)),
              panel = list.closest('.pds-tab-panel') || list.parentNode;

        //===> Draw the Page <===//
        state.page = Math.min(state.page, pages);
        const template = type === 'menu_locations' ? location_template : (item) => item_row(type, item);
        list.innerHTML = items.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE).map(template).join('');
        icon_pickers(list);

        //===> Empty State: no items, or none found <===//
        const empty = panel.querySelector('.pds-dm-empty');
        if (empty) {
            if (!empty.dataset.text) empty.dataset.text = empty.textContent;
            empty.textContent = query ? __('Nothing matches the search.', 'pds-blocks') : empty.dataset.text;
            empty.hidden = items.length > 0;
        }

        //===> Pages <===//
        panel.querySelector('.data-pagination')?.classList.toggle('hidden', pages < 2);
        const info = panel.querySelector('.pagination-info');
        if (info) info.textContent = `${state.page}/${pages}`;
    };

    //===> Load the Lists from the Options <===//
    const load_lists = () => get_options().then(options => {
        ['pds_types', 'pds_taxonomies', 'pds_metabox', 'menu_locations'].forEach(type => {
            LISTS[type] = {items: asList(options[type]).filter(item => item && typeof item === 'object'), page: LISTS[type]?.page || 1, query: LISTS[type]?.query || ''};
            render_list(type);
        });
    }).catch(error => console.error('PDS Data Manager:', error));

    //===> Save a List: change it with a function, save the options, then reload (registrations change on the next request) <===//
    const save_items = (type, change, message, busy) => {
        busy?.classList.add('px-loading-inline');
        return get_options().then(options => {
            options[type] = change(asList(options[type]));
            return update_options(options);
        }).then(response => {
            if (!response.ok) throw new Error(`${response.status}`);
            data_success(message);
            setTimeout(() => window.location.reload(), 400);
        }).catch(error => {
            busy?.classList.remove('px-loading-inline');
            PdsAdmin.notify(`${__('The data was not saved.', 'pds-blocks')} (${error.message})`, 'error');
        });
    };

    //===> Row Data: its list type, name and item <===//
    const row_data = (trigger) => {
        const row  = trigger.closest('li[data-name]'),
              type = row?.closest('ul[data-type]')?.getAttribute('data-type'),
              name = row?.getAttribute('data-name');
        return {row, type, name, item: LISTS[type]?.items.find(item => item.name === name)};
    };

    //===> Add Items Method <===//
    const add_item = (trigger) => {
        //===> Define Elements and Data <===//
        const data_form     = trigger.closest(".collection-form"),
              data_type     = data_form.getAttribute('data-type'),
              form_Controls = data_form.querySelectorAll("input:not(.pds-icon-picker-search), select, textarea");

        //===> Validate Form (native constraint checks, invalid controls get .error) <===//
        if (!PdsAdmin.validate(form_Controls)) return;
        const new_item = createNewItem(form_Controls);
        if (!new_item.name) return PdsAdmin.notify(__('The name (key) is required.', 'pds-blocks'), 'error');

        //===> Replace the Item With the Same Name, or Add It <===//
        save_items(data_type, items => [...items.filter(item => item.name !== new_item.name), new_item], __('Saved.', 'pds-blocks'), trigger);
    };

    //===> Remove Item Method: after a confirmation <===//
    const remove_item = (trigger) => {
        const {row, type, name, item} = row_data(trigger);
        if (!type || !name) return;
        const label = item?.label || item?.title || name;
        if (!window.confirm(`${__('Delete', 'pds-blocks')} "${label}"?\n${__('Its posts, terms and saved values stay in the database.', 'pds-blocks')}`)) return;
        save_items(type, items => items.filter(entry => entry.name !== name), __('Deleted.', 'pds-blocks'), row);
    };

    //===> Toggle Item Method: the Enabled switch <===//
    const toggle_item = (trigger) => {
        const {row, type, name} = row_data(trigger);
        if (!type || !name) return;
        save_items(type, items => items.map(item => item.name === name ? {...item, enable: trigger.checked} : item), trigger.checked ? __('Enabled.', 'pds-blocks') : __('Disabled.', 'pds-blocks'), row);
    };

    //===> Quick Options: open, cancel and save the row's form <===//
    const quick_item = (trigger, open) => {
        const {row} = row_data(trigger),
              form  = row?.querySelector('.pds-dm-quick'),
              opener = row?.querySelector('.quick-item');
        if (!form) return;
        form.hidden = !open;
        opener?.setAttribute('aria-expanded', open ? 'true' : 'false');
        row.classList.toggle('is-open', open);
        if (open) form.querySelector('input')?.focus();
        else opener?.focus();
    };

    const quick_save = (trigger) => {
        const {row, type, name} = row_data(trigger),
              controls = row.querySelectorAll('[data-quick]');
        if (!PdsAdmin.validate(controls)) return;
        const changes = {};
        controls.forEach(control => changes[control.getAttribute('data-quick')] = control.type === 'checkbox' ? control.checked : control.value.trim());
        save_items(type, items => items.map(item => item.name === name ? {...item, ...changes} : item), __('Saved.', 'pds-blocks'), row);
    };

    //===> Form Title and Key: "Add" with an editable key, "Edit" with the key locked (a new key would add a second item) <===//
    const form_mode = (data_form, editing) => {
        const title = data_form.querySelector('[data-add]');
        if (title) title.textContent = title.getAttribute(editing ? 'data-edit' : 'data-add');
        data_form.querySelectorAll('.pds-dm-key').forEach(input => input.readOnly = editing);
    };

    //===> New Item: an empty form <===//
    const new_item_form = (type) => {
        const data_form = document.getElementById(`${type}_form`);
        if (!data_form) return;
        dataItem = {};
        reset_controls(data_form.querySelectorAll('input:not(.pds-icon-picker-search), select, textarea'), data_form);
        refresh_icon_pickers(data_form);
        form_mode(data_form, false);
    };

    //===> Edit Item Method (Advanced): the full form with the item's values <===//
    const edit_item = (trigger) => {
        //===> Define Elements <===//
        const {type, item} = row_data(trigger),
              data_form = document.getElementById(`${type}_form`);
        if (!item || !data_form) return;

        //===> Reset Controls <===//
        reset_controls(data_form.querySelectorAll('input:not(.pds-icon-picker-search), select, textarea'), data_form);
        dataItem = item;

        //===> Custom Fields: one repeater row for each field <===//
        if (type === "pds_metabox") {
            const fields_row = data_form.querySelector('[data-fields-key="fields"] [data-item-key="0"]');
            asList(item.fields).forEach((field, index) => {
                //===> Skip the First Row <===//
                if (index === 0 || !fields_row) return;

                //===> Create New Row <===//
                const newRow = fields_row.parentNode.appendChild(fields_row.cloneNode(true));
                newRow.setAttribute("data-item-key", index);

                //===> Set the Row Number in the Fields Name <===//
                newRow.querySelectorAll("[name]").forEach(element => {
                    const originalName = element.getAttribute('data-original-name');
                    element.value = field[originalName] ?? '';
                    element.setAttribute("name", `fields[${index}][${originalName}]`);
                });
            });
        }

        //===> Fill the Controls and Show the Form <===//
        update_controls(data_form.querySelectorAll('input:not(.pds-icon-picker-search), select, textarea'));
        refresh_icon_pickers(data_form);
        form_mode(data_form, true);
        PdsAdmin.modal.open(data_form);
    };

    //===> Reset Item Method <===//
    const reset_item = (trigger) => {
        //===> Define Elements <===//
        const data_target = trigger.getAttribute('data-reset');

        //===> Set Loading Mode <===//
        trigger.classList.add('px-loading-inline');

        //===> Get Data from Rest-API <===//
        get_options().then(options => {
            options.pds_reset = data_target;
            return update_options(options);
        }).then(() => {
            data_success(__('The data has been reset.', 'pds-blocks'));
            location.reload();
        }).catch(error => console.error('PDS Data Manager:', error));
    };

    //====> List Events: one listener for every row, so redrawn pages need no rebinding <====//
    document.addEventListener('click', event => {
        const target = event.target.closest('button');
        if (!target) return;
        if (target.matches('.pds-dm-add')) return new_item_form(target.getAttribute('data-modal').replace(/_form$/, ''));
        if (!target.closest('.pds-dm-list, .menu_locations_list, .data-pagination')) return;
        if (target.matches('.remove-item')) return remove_item(target);
        if (target.matches('.edit-item')) return edit_item(target);
        if (target.matches('.quick-item')) return quick_item(target, target.getAttribute('aria-expanded') !== 'true');
        if (target.matches('.quick-cancel')) return quick_item(target, false);
        if (target.matches('.quick-save')) return quick_save(target);

        //===> Pages <===//
        if (target.matches('[data-page]')) {
            const type = target.closest('.pds-tab-panel')?.querySelector('ul[data-type]')?.getAttribute('data-type');
            if (!LISTS[type]) return;
            LISTS[type].page += target.getAttribute('data-page') === 'next' ? 1 : -1;
            LISTS[type].page = Math.max(1, LISTS[type].page);
            render_list(type);
        }
    });

    //===> Enabled Switches <===//
    document.addEventListener('change', event => {
        if (event.target.matches('.pds-dm-list input[name="item-status"]')) toggle_item(event.target);
    });

    //===> Quick Options: Enter saves, Escape closes <===//
    document.addEventListener('keydown', event => {
        const field = event.target.closest?.('.pds-dm-quick');
        if (!field || event.target.matches('.pds-icon-picker-search')) return;
        if (event.key === 'Enter' && event.target.tagName === 'INPUT') { event.preventDefault(); quick_save(event.target); }
        if (event.key === 'Escape') { event.stopPropagation(); quick_item(event.target, false); }
    }, true);

    //===> Search <===//
    onAll('.pds-dm-search', 'input', event => {
        const type = event.target.getAttribute('data-target');
        if (!LISTS[type]) return;
        LISTS[type].query = event.target.value;
        LISTS[type].page  = 1;
        render_list(type);
    });
    //===> Initial Data <===//
    icon_pickers(document);
    load_lists();

    //===> Add Item Trigger <===//
    onAll('.collection-form .add-item', 'click', event => add_item(event.target));

    //===> Reset Data Trigger <===//
    onAll('.pds-reset-data', 'click', event => reset_item(event.target));

    //===> Data Exporter <===//
    onAll('.pds-data-exporter', 'click', event => {
        //===> ...Default... <===//
        event.preventDefault();
        let dataTarget = event.target.getAttribute('data-target');

        //===> Get Data from Rest-API <===//
        get_options().then(options => {
            //===> Define Data <===//
            let current = options,
                data = JSON.stringify(current[dataTarget]);

            //===> Create the Element <===//
            let element = document.createElement('a');
            element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(data));
            element.setAttribute('download', `${dataTarget}.json`);
            element.style.display = 'none';
            document.body.appendChild(element);
            element.click();
            document.body.removeChild(element);
        }).catch(error => {error.message});
    });

    //===> Data Importer <===//
    onAll('.pds-data-importer', 'change', event => {
        //===> Get the File <===//
        let file = event.target.files[0],
            dataTarget = event.target.getAttribute('data-target');

        //===> Check for File <===//
        if (file) {
            //===> Define Data <===//
            let reader = new FileReader();

            //===> Read the File <===//
            reader.readAsText(file, "UTF-8");

            //===> On Load <===//
            reader.onload = (event) => {
                //===> Get Data from Rest-API <===//
                get_options().then(options => {
                    //===> Define Data <===//
                    let current = options;

                    //===> Replace Data <====//
                    current[dataTarget] = JSON.parse(event.target.result);

                    //===> Update Options <===//
                    update_options(current).then(response => {
                        //===> Show Notification <===//
                        data_success("the Data has been Imported.");
                        //===> Reload Page <===//
                        location.reload();
                    }).catch(error => {error.message});
                }).catch(error => {error.message});
            }
        }
    });

    //===> Export PDS Options <===//
    onAll('#export-pds-data-btn', 'click', event => {
        //===> ...Default... <===//
        event.preventDefault();

        //===> Get Data from Rest-API <===//
        get_options().then(options => {
            //===> Define Data <===//
            let current = options,
                data = JSON.stringify(current);

            //===> Create the Element <===//
            let element = document.createElement('a');
            element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(data));
            element.setAttribute('download', 'pds-options.json');
            element.style.display = 'none';
            document.body.appendChild(element);
            element.click();
            document.body.removeChild(element);
        }).catch(error => {error.message});
    });

    //===> Import PDS Options <===//
    onAll('#import-pds-data-uploader', 'change', event => {
        //===> Get the File <===//
        let file = event.target.files[0];

        //===> Check for File <===//
        if (file) {
            //===> Define Data <===//
            let reader = new FileReader();

            //===> Read the File <===//
            reader.readAsText(file, "UTF-8");

            //===> On Load <===//
            reader.onload = (event) => {
                //===> Define Data <===//
                let data = JSON.parse(event.target.result);

                //===> Update Options <===//
                update_options(data).then(response => {
                    //===> Show Notification <===//
                    data_success("the Data has been Imported.");
                    //===> Reload Page <===//
                    location.reload();
                }).catch(error => {error.message});
            }
        }
    });

    //===> Import Posts <===//
    async function import_posts(data) {
        //===> Create a FormData <===//
        const formData = new FormData();

        //===> WordPress AJAX action <===//
        formData.append('action', 'pds_import_posts');

        // Convert JSON data to string <===//
        formData.append('posts_data', JSON.stringify(data));

        //===> Nonce for security <===//
        formData.append('_ajax_nonce', PDS_WP_KEY.nonce);

        //===> Connect to the API <===//
        const response = await fetch(`${PDS_WP_KEY.site}/wp-admin/admin-ajax.php`, {
            method: 'POST',
            body: formData,
            credentials: "same-origin",
        });

        //===> Check for Error <===//
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        //===> Define Data <===//
        const result = await response.json();
        
        //===> Success Notification <===//
        if (result.success) {
            data_success("Posts have been imported successfully.");
        } 
        //===> Error Notification <===//
        else {
            console.error("Error importing posts:", result.message);
        }

        //===> Return Data <===//
        return result;
    }
    
    //===> Posts Uploader <===//
    onAll('#import-posts-uploader', 'change', event => {
        //===> Get the File <===//
        let file = event.target.files[0];

        //===> Check for File <===//
        if (file) {
            //===> Define Data <===//
            let reader = new FileReader();

            //===> Read the File <===//
            reader.readAsText(file, "UTF-8");

            //===> Send AJAX request to WordPress to import posts <===//
            reader.onload = (event) => import_posts(JSON.parse(event.target.result)).catch(error => console.error('Error:', error));
        }
    });

    //===> Remove Posts <===//
    async function remove_posts(data) {
        //===> Create a FormData <===//
        const formData = new FormData();

        //===> WordPress AJAX action <===//
        formData.append('action', 'pds_posts_remover');

        // Convert JSON data to string <===//
        formData.append('data', JSON.stringify(data));

        //===> Nonce for security <===//
        formData.append('_ajax_nonce', PDS_WP_KEY.nonce);

        //===> Connect to the API <===//
        const response = await fetch(`${PDS_WP_KEY.site}/wp-admin/admin-ajax.php`, {
            method: 'POST',
            body: formData,
            credentials: "same-origin",
        });

        //===> Check for Error <===//
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        //===> Define Data <===//
        const result = await response.json();
        
        //===> Success Notification <===//
        if (result.success) {
            data_success("Posts have been removed successfully.");
        } 
        //===> Error Notification <===//
        else {
            console.error("Error importing posts:", result.message);
        }

        //===> Return Data <===//
        return result;
    }

    //===> Posts Uploader <===//
    onAll('#pds-posts-remover', 'click', event => {
        //===> Get the Post Type and the Mode <===//
        const wrapper = event.target.parentElement.closest(".posts-remover-wrapper"),
              post_type = wrapper.querySelector("[name='post_type']").value,
              permanent = !!wrapper.querySelector("[name='pds_remove_permanently']")?.checked;
        if (!post_type) return;
        //===> Ask First: this removes every post of the type <===//
        const question = permanent
            ? `Delete ALL "${post_type}" posts permanently? This cannot be undone.`
            : `Move ALL "${post_type}" posts to the trash?`;
        if (!window.confirm(question)) return;
        //===> Send AJAX request to WordPress to remove the posts <===//
        remove_posts({"post_type": post_type, "permanent": permanent}).catch(error => console.error('Error:', error));
    });

    //===> Posts Exporter <===//
    async function export_posts(data) {
        //===> Create a FormData <===//
        const formData = new FormData();

        //===> WordPress AJAX action <===//
        formData.append('action', 'pds_posts_exporter');

        // Convert JSON data to string <===//
        formData.append('data', JSON.stringify(data));

        //===> Nonce for security <===//
        formData.append('_ajax_nonce', PDS_WP_KEY.nonce);

        //===> Connect to the API <===//
        const response = await fetch(`${PDS_WP_KEY.site}/wp-admin/admin-ajax.php`, {
            method: 'POST',
            body: formData,
            credentials: "same-origin",
        });

        //===> Check for Error <===//
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        //===> Define Data <===//
        const result = await response.json();
        
        //===> Success Notification <===//
        if (result.success) {
            data_success("Posts have been removed successfully.");
        } 
        //===> Error Notification <===//
        else {
            console.error("Error importing posts:", result.message);
        }

        //===> Return Data <===//
        return result;
    }

    onAll('#pds-posts-exporter', 'click', event => {
        //===> Get the Post Type <===//
        const exporter_wrapper = event.target.parentElement.closest(".posts-exporter-wrapper");
        const post_type = exporter_wrapper.querySelector("[name='post_type']").value;
        const metaboxes = exporter_wrapper.querySelector("[name='metaboxes']")?.value;
        
        //===> Send AJAX request to WordPress to import posts <===//
        export_posts({"post_type": post_type, "metaboxes": metaboxes || []}).then(options => {
            //===> Define Data <===//
            let current = options['data'],
                data = JSON.stringify(current);

            //===> Create the Element <===//
            let element = document.createElement('a');
            element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(data));
            element.setAttribute('download', 'posts-list.json');
            element.style.display = 'none';
            document.body.appendChild(element);
            element.click();
            document.body.removeChild(element);
        }).catch(error => {error.message});
    });
});