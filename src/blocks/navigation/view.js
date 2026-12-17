/*
 * ===> Dynamic Menu on the Interactivity API (PB-534)
 * The markup is the same as before: px_navigation_render() adds the directives when it prints the menu (old saved
 * menus are not changed). Submenus open by context (one open item per level), the mobile menu and its offcanvas copy
 * open by the menu's ID in state.open, so a Toggle Button, a Button with "Menu (ID)" or any .menu-toggle with
 * data-id or href="#ID" opens it. With "Open on Hover", wide screens (1100px+) open submenus on hover (CSS) and the
 * parent link works as a link.
*/
import {store, getContext, getElement} from '@wordpress/interactivity';

const {state} = store('phenix/menu', {
    state: {
        open: {},
        //===> The menu (or its offcanvas copy) is open <===//
        get isOpen() { return !!state.open[getContext().id]; },
        //===> This submenu item is the open one of its level <===//
        get itemOpen() { const context = getContext(); return context.opened?.[context.level] === context.key; },
    },
    actions: {
        //===> Parent link: open or close its submenu; the other items of the level close <===//
        toggleItem(event) {
            const context = getContext();
            if (context.hover && window.innerWidth >= 1100) return;
            event.preventDefault();
            const opened = {...(context.opened || {})};
            if (opened[context.level] === context.key) delete opened[context.level];
            else opened[context.level] = context.key;
            Object.keys(opened).forEach(level => { if (Number(level) > context.level) delete opened[level]; });
            context.opened = opened;
        },
        //===> Toggles anywhere on the page: .menu-toggle with data-id="ID" or href="#ID" <===//
        documentClick(event) {
            const {id} = getContext();
            const toggle = id && event.target.closest?.('.menu-toggle');
            if (!toggle || toggle.closest('.block-editor-block-list__block')) return;
            if (toggle.getAttribute('data-id') !== id && toggle.getAttribute('href') !== `#${id}`) return;
            event.preventDefault();
            state.open = {...state.open, [id]: !state.open[id]};
        },
        //===> Escape closes the menu <===//
        keydown(event) {
            const {id} = getContext();
            if (event.key === 'Escape' && state.open[id]) state.open = {...state.open, [id]: false};
        },
    },
    callbacks: {
        //===> aria-expanded on the toggles of this menu <===//
        syncToggles() {
            const {id} = getContext();
            const expanded = state.open[id] ? 'true' : 'false';
            document.querySelectorAll(`.menu-toggle[data-id="${CSS.escape(id)}"], .menu-toggle[href="#${CSS.escape(id)}"]`).forEach(toggle => toggle.setAttribute('aria-expanded', expanded));
        },
    },
});
