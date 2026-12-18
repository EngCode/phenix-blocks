/**======> Reference By Comment <======
 * ===> 01 - Phenix Object
 * ===> 02 - Menu Builder
 * ===> 03 - Get Inline Options
 * ===> 04 - Default Options
 * ===> 05 - Dropdown Submenus
 * ===> 06 - Marking Submenus
 * ===> 07 - Marking Triggers
 * ===> 08 - Get Triggers
 * ===> 09 - Submenus Handler 
 * ===> 10 - Active Submenus
 * ===> 11 - Responsive Toggle
 * ===> 12 - Toggle Button
 * ===> 13 - Close by Escape
 * ===> 14 - Offcanvas Swipe to Close
 * ===> 15 - Phenix Selecting Method
*/

/*====> Phenix Object <====*/
import Phenix, { PhenixElements } from "..";

/*====> Menu Builder <====*/
PhenixElements.prototype.menu = function (options?:{
    menu_id?:string,     //===> Menu CSS ID
    hover?:boolean,      //===> Dropdown on Hover [Desktop only]
    sub_active?:string,  //===> Submenus CSS Active Class [px-submenu-active]
    mobile?:string,      //===> Responsive Mode [dropdown, custom]
    effect?:string,      //===> Dropdown Effect [slide, fade, custom]
    arrow?:string,       //===> Dropdown Arrow icon class names
}) {
    //====> Loop Through Phenix Query <====//
    this.forEach(menu => {
        /*====> Get Inline Options <====*/
        let inline = attr => menu.getAttribute(attr);

        /*====> Default Options <====*/
        let menu_id = inline('data-id') || options?.menu_id || null,
            hover = inline('data-hover') || options?.hover || false,
            sub_active = inline('data-sub-active') || options?.sub_active || 'px-submenu-active',
            effect = inline('data-effect') || options?.effect,
            arrow  = inline('data-arrow') || options?.arrow,
            responsive = inline('data-mobile') || options?.mobile || 'dropdown';

        //====> Dropdown Submenus <====//
        let submenus  = menu.querySelectorAll('li > ul, li > .megamenu'),
            dropdowns = [];

        //====> Dropdown Default Effect <====//
        if (responsive === 'dropdown') {
            !effect ? effect = 'slide' : null;
        }

        menu.setAttribute('data-effect', effect);

        //====> Marking Submenus <====//
        submenus.forEach((submenu_item:any) => {
            submenu_item.classList.add('submenu');
            if (Phenix(submenu_item).getCSS('display') !== 'none') submenu_item.style.display = 'none';
            //===> Mark the Parent <====//
            let submenu_toggle = submenu_item.parentNode;
            submenu_toggle.classList.add('submenu-item');
            //===> set arrow icons <===//
            let arrow_icon = arrow?.split(' ');

            if (arrow_icon) {
                let toggle_btn = submenu_toggle;
                if (toggle_btn.querySelector(':scope > a')) toggle_btn = toggle_btn.querySelector(':scope > a');
                
                //===> Add Classes <===//
                toggle_btn.classList.add('arrow-icon');
                for (let index = 0; index < arrow_icon.length; index++) {
                    let iconName = arrow_icon[index];              
                    toggle_btn.classList.add(iconName);
                }
            }
            //===> Megamenu Fix <===//
            if(submenu_item.classList.contains('megamenu')) {
                submenu_item.parentNode.style.position = 'static';
                submenu_item.querySelectorAll('ul').forEach(element => element.classList.add('megalist'));
            }
        });

        //====> Get Triggers <====//
        submenus.forEach(submenu => dropdowns.push(...Phenix(submenu).siblings('a')));

        //====> Marking Triggers <====//
        Phenix(dropdowns).addClass('submenu-toggle');

        //====> Submenus Handler <====//
        let submenus_handle = (elements:any) => Phenix(Array.from(elements).filter((link:any) => {
            //===> One handler per link, however many times menu() runs <===//
            if (link.pxSubmenuToggle) return false;
            link.pxSubmenuToggle = true;
            return true;
        })).on('click', click => {
            //===> Hover Menus: on wide screens the submenus open on hover, the link works as a link <===//
            if (hover && Phenix(document).viewport('width') >= 1100) return;

            //===> Disable Default Behavior <===//
            click.preventDefault();

            //===> Dropdown Data <===//
            let trigger = click.target,
                parent  = trigger.parentNode,
                siblings = Phenix(parent).siblings(`.${sub_active}`),
                target = parent.querySelector('.submenu');

            //===> Toggle Dropdown <===//
            if (effect === 'slide') Phenix(target).slideToggle();
            else if (effect === 'fade') Phenix(target).fadeToggle();
            parent.classList.toggle(sub_active);
            parent.classList.toggle(sub_active.replace("active", "deactivate"));

            //===> Disable Others <===//
            if (siblings) siblings.forEach(element => {
                if (effect === 'slide') Phenix(element.querySelector('.submenu')).slideUp();
                else if (effect === 'fade') Phenix(element.querySelector('.submenu')).fadeOut();
                element.classList.remove(sub_active);
                element.classList.add(sub_active.replace("active", "deactivate"));
            });
        });

        /*====> Active Submenus (bound once; hover menus use them below 1100px) <====*/
        let submenus_bound = false;
        const bind_submenus = () => {
            if (submenus_bound) return;
            submenus_bound = true;
            submenus_handle(dropdowns);
        };

        if (!hover || Phenix(document).viewport('width') < 1100) bind_submenus();
        else window.addEventListener('resize', () => {
            if (Phenix(document).viewport('width') < 1100) bind_submenus();
        });

        /*====> Responsive Toggle <====*/
        if (menu_id && menu_id !== null) {
            /*====> Set ID to the Menu <====*/
            if (responsive === 'dropdown') !menu.getAttribute('id') ? menu.setAttribute('id', menu_id) : null;

            /*====> Create External Menu <====*/
            else if (responsive === 'custom') {
                if (!document.querySelector(`#${menu_id}`)) {
                    //====> Create the Menu into the Body <====//
                    Phenix(document.body).insert('append', 
                        `<nav id="${menu_id}" ${effect? 'data-effect="'+effect+'"' : ''} class="px-custom-menu">
                            <div class="menu-wrapper">${menu.innerHTML}</div>
                            <a href="#${menu_id}" class="menu-toggle" data-id="${menu_id}" tabindex="0" role="button" aria-pressed="false"></a>
                        </nav>`
                    );
    
                    //====> Clean Markup <====//
                    Phenix(`#${menu_id} [id]`).forEach((element:HTMLElement) => element.removeAttribute('id'));
                    Phenix(`#${menu_id} .menu-wrapper > *`).removeClass('flexbox');
    
                    /*====> Active Submenus <====*/
                    effect = 'slide';
                    submenus_handle(Phenix(`#${menu_id} .submenu-item > a`));
                }
            }
        }
    });
    

    /*====> Toggle Button (one handler per button, however many times menu() runs) <====*/
    const toggles = Array.from(document.querySelectorAll('.menu-toggle')).filter((toggle:any) => {
        if (toggle.pxMenuToggle) return false;
        toggle.pxMenuToggle = true;
        return true;
    });

    if (toggles.length) Phenix(toggles).on('click', click => {
        //===> Disable Default Behavior <===//
        click.preventDefault();
        if (Phenix(click.target).ancestor('.block-editor-block-list__block')) return;

        //===> Dropdown Data <===//
        let trigger = click.target.closest('.menu-toggle') || click.target,
            target  = trigger.getAttribute('data-id');

        //===> Define Target <====//
        if (target) target = `#${target}`;
        else target = trigger.getAttribute('href');
        target = target && target.length > 1 && target.startsWith('#') ? document.querySelector(target) : null;
        if (!target) return;

        //===> Toggle Menu <====//
        toggle_menu(target, !target.classList.contains('px-menu-active'));
    });

    /*====> Close by Escape and Swipe (bound once for the page) <====*/
    if (!(window as any).pxMenuKeys) {
        (window as any).pxMenuKeys = true;
        document.addEventListener('keydown', menu_escape);
        document.addEventListener('touchstart', menu_swipe, {passive: true});
    }

        //====> Return Phenix Query <====//
    return this;
}

/*====> Toggle Menu: opens or closes a responsive menu by its .px-menu-active class <====*/
const toggle_menu = (target:any, opening:boolean) => {
    //===> Effects run while the menu is still shown by its inline style: on open before the active class, on close after it is removed <===//
    let effect = target.getAttribute('data-effect');
    if (!opening) target.classList.remove('px-menu-active');
    if (effect === 'slide') opening ? Phenix(target).slideDown() : Phenix(target).slideUp();
    else if (effect === 'fade') opening ? Phenix(target).fadeIn(500, 0, 'flex') : Phenix(target).fadeOut(500);
    if (opening) target.classList.add('px-menu-active');

    //===> Toggle Buttons State <===//
    let menu_id = target.getAttribute('id');
    if (menu_id) document.querySelectorAll(`.menu-toggle[data-id="${menu_id}"], .menu-toggle[href="#${menu_id}"]`).forEach(toggle => {
        toggle.setAttribute('aria-expanded', opening ? 'true' : 'false');
    });
};

/*====> Focus the Toggle Button of a Closed Menu (the one outside the menu) <====*/
const focus_toggle = (target:any) => {
    let menu_id = target.getAttribute('id');
    if (!menu_id) return;
    let toggles = Array.from(document.querySelectorAll(`.menu-toggle[data-id="${menu_id}"], .menu-toggle[href="#${menu_id}"]`)),
        outside = toggles.find((toggle:any) => !target.contains(toggle) && toggle.offsetParent !== null) as any;
    outside?.focus({preventScroll: true});
};

/*====> Close Submenu: hides an open submenu with its menu's effect <====*/
const close_submenu = (item:any) => {
    let active_class = item.closest('[data-sub-active]')?.getAttribute('data-sub-active') || 'px-submenu-active',
        effect  = item.closest('.px-custom-menu') ? 'slide' : item.closest('[data-effect]')?.getAttribute('data-effect'),
        submenu = item.querySelector(':scope > .submenu, :scope > .megamenu');

    if (effect === 'slide') Phenix(submenu).slideUp();
    else if (effect === 'fade') Phenix(submenu).fadeOut();
    item.classList.remove(active_class);
    item.classList.add(active_class.replace('active', 'deactivate'));
};

/*====> Close by Escape: the submenu that has the focus, then an open responsive menu, then any open submenu <====*/
const menu_escape = (event:KeyboardEvent) => {
    if (event.key !== 'Escape') return;

    //===> Open Submenus <===//
    let focused  = document.activeElement,
        open_items = Array.from(document.querySelectorAll('.submenu-item')).filter((item:any) => {
            let active_class = item.closest('[data-sub-active]')?.getAttribute('data-sub-active') || 'px-submenu-active';
            return item.classList.contains(active_class);
        }) as any[];

    //===> 1. The Submenu that has the Focus <===//
    let focused_item = open_items.filter(item => item.contains(focused)).pop();
    if (focused_item) {
        close_submenu(focused_item);
        focused_item.querySelector(':scope > a')?.focus({preventScroll: true});
        return;
    }

    //===> 2. An Open Responsive Menu <===//
    let open_menus = document.querySelectorAll('.px-menu-active');
    if (open_menus.length) {
        let target = open_menus[open_menus.length - 1];
        toggle_menu(target, false);
        focus_toggle(target);
        return;
    }

    //===> 3. Any Open Submenu <===//
    open_items.forEach(item => close_submenu(item));
};

/*====> Offcanvas Swipe to Close: a sideways swipe on an open .px-custom-menu panel closes it <====*/
const menu_swipe = (start:TouchEvent) => {
    //===> Only Open Offcanvas Panels <===//
    let target  = (start.target as any)?.closest?.('.px-custom-menu.px-menu-active'),
        wrapper = target?.querySelector('.menu-wrapper');
    if (!target || !wrapper || start.touches.length !== 1) return;

    //===> Swipe Data <===//
    let start_x  = start.touches[0].clientX,
        start_y  = start.touches[0].clientY,
        distance = 0,
        sideways = null;

    //===> Follow the Finger <===//
    const move = (event:TouchEvent) => {
        let delta_x = event.touches[0].clientX - start_x,
            delta_y = event.touches[0].clientY - start_y;

        //===> Decide the Direction Once: vertical moves keep scrolling the panel <===//
        if (sideways === null && (Math.abs(delta_x) > 8 || Math.abs(delta_y) > 8)) sideways = Math.abs(delta_x) > Math.abs(delta_y);
        if (!sideways) return;

        distance = delta_x;
        wrapper.style.transition = 'none';
        wrapper.style.transform  = `translateX(${distance}px)`;
        wrapper.style.opacity    = `${Math.max(0.3, 1 - Math.abs(distance) / wrapper.offsetWidth)}`;
    },

    //===> Close or Snap Back <===//
    end = () => {
        document.removeEventListener('touchmove', move);
        document.removeEventListener('touchend', end);
        document.removeEventListener('touchcancel', end);
        if (!sideways) return;

        let passed = Math.abs(distance) > Math.min(80, wrapper.offsetWidth / 3);
        wrapper.style.transition = 'transform 0.2s ease, opacity 0.2s ease';
        wrapper.style.transform  = passed ? `translateX(${distance > 0 ? 100 : -100}%)` : '';
        wrapper.style.opacity    = passed ? '0' : '';

        //===> Reset the Panel after it Closes <===//
        setTimeout(() => {
            if (passed) toggle_menu(target, false);
            ['transition', 'transform', 'opacity'].forEach(property => wrapper.style.removeProperty(property));
        }, 200);
    };

    document.addEventListener('touchmove', move, {passive: true});
    document.addEventListener('touchend', end);
    document.addEventListener('touchcancel', end);
};
