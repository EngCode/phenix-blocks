/**
 * Phenix Blocks admin pages (?page=pds-*): page tabs, modals, notices, validation and repeater fixes.
 * Runs next to phenix.js (advanced selects, uploaders, the repeater, notifications) and works without it.
 * Exposed as window.PdsAdmin for admin/data-collection.js and panel scripts.
 */
(() => {
    //===> Tabs: .pds-tabs-nav [data-tab] links switch .pds-tab-panel; the URL hash keeps the open tab <===//
    const tabs = (page) => {
        const links = [...page.querySelectorAll('.pds-tabs-nav [data-tab]')],
              panels = [...page.querySelectorAll('.pds-tab-panel')];
        if (!links.length) return;

        const show = (slug, updateHash) => {
            const link = links.find(item => item.getAttribute('data-tab') === slug) || links[0];
            slug = link.getAttribute('data-tab');
            links.forEach(item => {
                const active = item === link;
                item.classList.toggle('nav-tab-active', active);
                item.setAttribute('aria-selected', active ? 'true' : 'false');
            });
            panels.forEach(panel => panel.hidden = panel.id !== slug);
            if (updateHash) history.replaceState(null, '', `#${slug}`);
            //===> Settings forms return to the open tab after a save (options.php redirects to the referer) <===//
            const referer = page.querySelector('input[name="_wp_http_referer"]');
            if (referer) referer.value = `${referer.value.split('#')[0]}#${slug}`;
        };

        links.forEach(link => link.addEventListener('click', event => {
            event.preventDefault();
            show(link.getAttribute('data-tab'), true);
        }));

        show(window.location.hash.replace('#', ''), false);
    };

    //===> Modals: [data-modal="id"] opens #id (.px-modal); .modal-close, the backdrop or Escape closes it <===//
    const modal = {
        open(element) {
            if (!element) return;
            element.classList.remove('hidden');
            element.classList.add('active');
            document.body.classList.add('pds-modal-open');
            element.querySelector('input:not([type="hidden"]), select, textarea, button')?.focus();
        },
        close(element) {
            const targets = element ? [element] : [...document.querySelectorAll('.px-modal.active')];
            targets.forEach(item => { item.classList.remove('active'); item.classList.add('hidden'); });
            if (!document.querySelector('.px-modal.active')) document.body.classList.remove('pds-modal-open');
        },
    };

    const modals = () => {
        document.addEventListener('click', event => {
            const opener = event.target.closest('[data-modal]');
            if (opener) { event.preventDefault(); modal.open(document.getElementById(opener.getAttribute('data-modal'))); return; }
            const closer = event.target.closest('.px-modal .modal-close');
            if (closer) { event.preventDefault(); modal.close(closer.closest('.px-modal')); return; }
            if (event.target.classList?.contains('px-modal')) modal.close(event.target);
        });
        document.addEventListener('keydown', event => { if (event.key === 'Escape') modal.close(); });
    };

    //===> Notices: Phenix notifications, or a small toast when phenix.js is not loaded <===//
    const notify = (message, type = 'success') => {
        if (window.Phenix) { Phenix(document).notifications({ type, message, position: ['bottom', 'end'] }); return; }
        let area = document.querySelector('.pds-toasts');
        if (!area) {
            area = document.body.appendChild(document.createElement('div'));
            area.className = 'pds-toasts';
            area.setAttribute('role', 'status');
            area.setAttribute('aria-live', 'polite');
        }
        const toast = area.appendChild(document.createElement('div'));
        toast.className = `pds-toast pds-toast-${type}`;
        toast.textContent = message;
        setTimeout(() => toast.remove(), 4000);
    };

    //===> Validation: native constraint checks; marks invalid controls with .error <===//
    const validate = (controls) => {
        let valid = true;
        [...controls].forEach(control => {
            const ok = typeof control.checkValidity !== 'function' || control.checkValidity();
            control.classList.toggle('error', !ok);
            if (!ok && valid) { control.reportValidity(); valid = false; }
        });
        return valid;
    };

    //===> Multi-select value as an array: the Phenix select keeps it in data-value on its wrapper, else the native selection <===//
    const selectValues = (select) => {
        const wrapper = select.parentElement?.closest('.px-select');
        const values = wrapper?.hasAttribute('data-value') ? wrapper.getAttribute('data-value').split(',') : [...select.selectedOptions].map(option => option.value);
        return values.filter(value => value !== '');
    };

    //===> After a script changed a select's options, rebuild the Phenix select from the native one (also for cloned rows) <===//
    const refreshSelect = (select) => {
        if (window.Phenix && select.parentElement?.closest('.px-select')) Phenix(select).rebuildSelect();
    };

    //===> Repeater: .px-form-repeater[data-fields-key] > .px-repeater-items > [data-item-key] rows <===//
    const repeaters = () => document.querySelectorAll('.px-form-repeater').forEach(container => {
        const addButton = container.querySelector('.px-repeater-add'),
              fieldsKey = container.getAttribute('data-fields-key'),
              items = container.querySelector('.px-repeater-items'),
              original = items?.querySelector('[data-item-key]');
        if (!addButton || !original) return;

        //===> Remove buttons for rows added later (also the edit form pre-fill in data-collection.js) <===//
        const addRemoveButton = (row) => {
            if (row.querySelector('.px-repeater-remove')) return;
            const button = row.appendChild(document.createElement('button'));
            button.type = 'button';
            button.className = 'btn tiny square danger px-repeater-remove pxi-line-solid';
            button.setAttribute('aria-label', 'Remove');
        };
        const sync = () => items.querySelectorAll('[data-item-key]:not([data-item-key="0"])').forEach(addRemoveButton);
        new MutationObserver(sync).observe(items, { childList: true });
        items.addEventListener('click', event => {
            const remove = event.target.closest('.px-repeater-remove');
            if (remove) remove.closest('[data-item-key]')?.remove();
        });

        //===> phenix.js runs the repeater itself (Phenix utilities 'form'); the rest is the fallback without it <===//
        if (window.Phenix) return;

        //===> Field names become fields[row][name]; the bare name is kept in data-original-name <===//
        original.setAttribute('data-item-key', original.getAttribute('data-item-key') || '0');
        original.querySelectorAll('[name]').forEach(element => {
            const name = element.getAttribute('name');
            element.setAttribute('data-original-name', name);
            element.setAttribute('name', `${fieldsKey}[${original.getAttribute('data-item-key')}][${name}]`);
        });

        addButton.addEventListener('click', () => {
            const row = items.appendChild(original.cloneNode(true)),
                  index = items.querySelectorAll('[data-item-key]').length - 1;
            row.setAttribute('data-item-key', index);
            row.querySelectorAll('[name]').forEach(element => {
                element.setAttribute('name', `${fieldsKey}[${index}][${element.getAttribute('data-original-name')}]`);
                if (element.tagName === 'SELECT') {
                    element.querySelectorAll('[selected]').forEach(option => option.removeAttribute('selected'));
                    element.selectedIndex = element.multiple ? -1 : 0;
                }
                else if (element.type === 'checkbox' || element.type === 'radio') element.checked = false;
                else element.value = '';
                if (element.tagName === 'TEXTAREA') element.textContent = '';
            });
        });
    });

    //===> Media uploader: a button followed by .uploader-input (and an optional .input-value / .loading-image preview) <===//
    const mediaUploader = (event) => {
        event.preventDefault();
        const button = event.target.closest('button') || event.target,
              wrapper = button.closest('.px-custom-uploader'),
              input = wrapper?.querySelector('.uploader-input') || button.nextElementSibling;
        if (!window.wp?.media || !input) return;

        if (!button.mediaPopup) {
            button.mediaPopup = wp.media({ title: 'Upload Image', multiple: false });
            button.mediaPopup.on('select', () => {
                const file = button.mediaPopup.state().get('selection').first().toJSON();
                input.value = file.url;
                input.dispatchEvent(new Event('change', { bubbles: true }));
                document.querySelector('.loading-preview .loading-image')?.setAttribute('src', file.url);
                const label = wrapper?.querySelector('.input-value');
                if (label) label.textContent = file.name;
            });
        }
        button.mediaPopup.open();
    };

    //===> Same global as phenix.js, so inline onClick="PxWpUploader(event)" keeps working without Phenix <===//
    if (typeof window.PxWpUploader !== 'function') window.PxWpUploader = mediaUploader;

    window.PdsAdmin = { modal, notify, validate, selectValues, refreshSelect };

    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('.pds-admin-page[data-tabs]').forEach(tabs);
        modals();
        repeaters();
        //===> Phenix components: advanced selects (search, multiple) and file uploaders <===//
        if (window.Phenix) {
            Phenix('.pds-admin-page .px-select').select();
            Phenix('.pds-admin-page .px-uploader').uploader();
        }
    });
})();
