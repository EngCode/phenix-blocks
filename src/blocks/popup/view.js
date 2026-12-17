/*
 * ===> Popup on the Interactivity API (PB-112)
 * The saved markup is the same as before: pds_popup_interactive() adds the directives when the popup is printed, so
 * old popups are not changed. One popup is open at a time (state.active). It opens from any [data-modal="ID"] or
 * href="#ID" on the page, on load, from the URL hash, or when a "show on" element comes into view, and closes from
 * .modal-close, the backdrop or Escape. The modal-showed / modal-hidden events still fire on the popup.
 * Lightbox popups (data-type="lightbox") keep the Phenix popup script.
*/
import {store, getContext, getElement} from '@wordpress/interactivity';

const {state, actions} = store('phenix/popup', {
    state: {
        active: '',
        get isOpen() { return state.active === getContext().id; },
    },
    actions: {
        open() {
            const context = getContext();
            state.active = context.id;
            context.shown = true;
        },
        close() {
            if (state.active === getContext().id) state.active = '';
        },
        documentClick(event) {
            const context = getContext();
            const {ref} = getElement();
            const target = event.target;
            if (!target?.closest) return;
            //===> Close: .modal-close or the backdrop inside this popup <===//
            const closer = target.closest('.modal-close');
            if (closer && ref.contains(closer)) {
                if (closer.tagName === 'A') event.preventDefault();
                actions.close();
                return;
            }
            //===> Open: a trigger for this popup anywhere on the page <===//
            const id = CSS.escape(context.id);
            const opener = target.closest(`[data-modal="${id}"], [href="#${id}"]:not([target="_blank"])`);
            if (opener) actions.open();
        },
        keydown(event) {
            if (event.key === 'Escape') actions.close();
        },
    },
    callbacks: {
        //===> On load, from the URL hash, or when an element comes into view <===//
        init() {
            const context = getContext();
            const later = (open) => setTimeout(open, context.timeout || 0);
            const openNow = () => { state.active = context.id; context.shown = true; };
            if (context.hash && window.location.hash === `#${context.id}`) later(openNow);
            if (context.onload) later(openNow);
            if (context.showon && 'IntersectionObserver' in window) {
                let targets = [];
                try { targets = document.querySelectorAll(context.showon); } catch (error) { targets = []; }
                targets.forEach(element => {
                    const observer = new IntersectionObserver(entries => {
                        if (!entries.some(entry => entry.isIntersecting)) return;
                        observer.disconnect();
                        if (!context.shown && !state.active) openNow();
                    });
                    observer.observe(element);
                });
            }
        },
        //===> Page scroll, focus and the old events follow the open state <===//
        sync() {
            const context = getContext();
            const {ref} = getElement();
            const open = state.active === context.id;
            if (open === !!context.wasOpen) return;
            context.wasOpen = open;
            if (!state.active) document.body.classList.remove('overflow-hidden');
            if (open) document.body.classList.add('overflow-hidden');
            ref.dispatchEvent(new Event(open ? 'modal-showed' : 'modal-hidden'));
            if (!open) ref.querySelectorAll('.px-lightbox-media, .lightbox-slider').forEach(element => element.remove());
        },
    },
});
