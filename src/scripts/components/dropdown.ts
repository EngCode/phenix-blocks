/**======> Reference By Comment <======
 * ===> 01 - Phenix Object
 * ===> 02 - Dropdown
 * ===> 03 - Default Options
 * ===> 04 - Set Trigger Accessibility
 * ===> 05 - When Click on the Trigger
 * ===> 06 - De-Activate Other
 * ===> 07 - Activate Button and List
 * ===> 08 - De-Activate on Blank
 * ===> 09 - Return Phenix Elements
*/

/*====> Phenix Object <====*/
import Phenix, { PhenixElements } from "..";

/*====> Dropdown <====*/
PhenixElements.prototype.dropdown = function (options?:{
    toggle?:string,   //====> Toggle Button Class Name : px-toggle
    target?:string,   //====> Target to Toggle (add/remove) Active Class
    active?:string,   //====> Active Class Name : px-active
    hover?:boolean,   //====> Support on Hover Show/Hide
    exclude?:string,  //====> Exclude from on Blank Click only [CSS :not()... Selector]
    position?:string, //====> the position of the target [top or bottom, start or end]
    //====> Hide/Show Toggle Effect [fade, slide] <====//
    effect?:{
        type?:string,
        duration?:number,
        delay?:number,
        display?:string,
    },
}) {    
    this.forEach(dropdown_wrapper => {
        //====> if its already mounted <====//
        if (dropdown_wrapper.classList.contains('px-mounted')) return;

        //====> Default Options <====//
        let siblings,
            inline = attr => dropdown_wrapper.getAttribute(attr),
            active  = inline('data-active') || options?.active || 'px-active',
            toggle  = inline('data-toggle') || options?.toggle || '.px-toggle',
            target  = inline('data-target') || options?.target || '.px-dropdown-list',
            position  = inline('data-position') || options?.position || 'bottom, start',
            exclude  = inline('data-exclude') || options?.exclude || '.px-toggle',
            activated = `${target}.${active}`,
            //====> Effect Options <====//
            delay  = inline('data-delay') || options?.effect?.delay || 0,
            effect = inline('data-effect') || options?.effect?.type || 'fade',
            display = inline('data-display') || options?.effect?.display || 'block',
            duration = inline('data-duration') || options?.effect?.duration || 300,
            //====> Catch the Target <====//
            dropdown_target = dropdown_wrapper.querySelector(target);

        //====> Skip Wrappers without a Toggle or a Target <====//
        if (!dropdown_target || !dropdown_wrapper.querySelector(toggle)) return;

        //====> Remember the Toggle Selector, so Other Dropdowns can Close this One <====//
        dropdown_wrapper.pxToggle = toggle;

        //===> Dynamic Position <===//
        let change_position = () => {
            if(position[0] === 'top' || position[0] === 'bottom') Phenix(dropdown_target).dynamicPosition();
        };

        //====> identify the effect <====//
        dropdown_wrapper.setAttribute('data-effect', effect);

        //====> Hide Activated Dropdowns <====//
        const hide_others = (activated, own?:boolean) => {
            //==== Hide Others ====//
            Phenix(activated).forEach((dropdown:HTMLElement) => {
                if (own || dropdown_target !== dropdown) {
                    //====> Get the Effect Type <====//
                    let dropdown_wrapper = Phenix(dropdown).ancestor('[data-effect]'),
                        current_effect   = dropdown_wrapper?.getAttribute('data-effect');
    
                    //====> De-Activate Triggers [with that dropdown's own toggle selector] <====//
                    dropdown.classList.remove(active);
                    let dropdown_toggle = dropdown_wrapper?.querySelector(dropdown_wrapper.pxToggle || '.px-toggle');
                    dropdown_toggle?.classList.remove(active);
                    dropdown_toggle?.setAttribute('aria-expanded', 'false');
    
                    Phenix(dropdown).siblings(active)?.forEach((sibling:HTMLElement) => {
                        sibling.classList.remove(active);
                    });
    
                    //====> Hide Opened Dropdowns <====//
                    if (current_effect == 'fade') Phenix(dropdown).fadeOut(duration, delay, display);
                    else if (current_effect == 'slide') Phenix(dropdown).slideUp(duration, delay, display);
                }
            });
        },

        //====> Click to Dropdown <====//
        dropdown_start = event => {
            //====> De-Activate Other <====//
            hide_others(activated);

            //====> Prevent Default <====//
            event.preventDefault();
            
            //====> Get the Target and its Sibling <====//
            let event_trigger = event.target;
            if (!event.target.matches(toggle)) event_trigger = Phenix(event_trigger).ancestor(toggle);

            //===> Get the Targeted Sibling <===//
            siblings = Phenix(event_trigger).siblings(target);

            //===> Activate the Button <===//
            Phenix(event_trigger).toggleClass(active);
            event_trigger.setAttribute('aria-expanded', `${event_trigger.classList.contains(active)}`);

            //====> Active Button and the Target <====//
            if (siblings) {
                //====> Change Position <====//
                change_position();

                //====> Active Target <====//
                Phenix(siblings).toggleClass(active);

                //====> Effect : Fading <====//
                if (effect == 'fade') { Phenix(siblings).fadeToggle(duration, delay, display); }
                //====> Effect : Slide <====//
                else if (effect == 'slide') { Phenix(siblings).slideToggle(duration, delay, display); }
            }
        };

        //====> Click to Dropdown <====//
        let toggle_element = dropdown_wrapper.querySelector(toggle);
        toggle_element.addEventListener('click', clicked => {
            dropdown_start(clicked);
        });

        //====> Set Accessibility Options <====//
        toggle_element.setAttribute('role', 'button');
        toggle_element.setAttribute('tabIndex', '0');
        toggle_element.setAttribute('aria-expanded', 'false');

        //====> De-Activate on Blank <====//
        window.addEventListener('click', (blank) => {
            //====> Clicked Target <====//
            let exclude_final = `${target} *:not([href^="#"]):not(${exclude})`,
                clicked:any = blank.target,
                clicked_wrapper:any = clicked.closest?.('[data-effect]');

            //====> A Click on any Dropdown's Toggle is Handled by that Dropdown <====//
            if (clicked_wrapper?.pxToggle && clicked.closest(clicked_wrapper.pxToggle)) return;

            //====> if the target is not the current element or any of its children <====//
            if (!clicked.matches(target) && !clicked.matches(toggle) && !clicked.matches(`${toggle} *`) && !clicked.matches(exclude_final)) {
                hide_others(activated, true);
            }
        });

        //====> CSS Prepare <====//
        Phenix(dropdown_wrapper).addClass("position-rv");

        //====> Divide Positions <====//
        position = position.replace(' ','').split(',');

        //====> Define Targets <====//
        let the_target = Phenix(dropdown_target),
            scroll_timer = null;

        //====> Style Utilites <====//
        the_target.addClass("position-ab").addClass("z-index-dropdown").addClass("hidden");
        the_target.addClass(`pos-${position[1] !== "center" ? `${position[1]}-0` : `${position[1]}-x`}`);
        position[0] === "top" ? the_target.addClass('pos-before-y') : the_target.addClass('pos-after-y');

        //====> Change Position on Scroll: only while open, at most every 300ms <====//
        window.addEventListener('scroll', () => {
            if (scroll_timer || !dropdown_target.classList.contains(active)) return;
            scroll_timer = setTimeout(() => {
                scroll_timer = null;
                change_position();
            }, 300);
        }, {passive: true});

        //===> Finished Mounting <===//
        dropdown_wrapper.classList.add('px-mounted');
    });

    //====> Return Phenix Elements <====//
    return this;
}