/**======> Reference By Comment <======
 * ===> 01 - Phenix Object
 * ===> 02 - Collapse
 * ===> 03 - Loop Through Phenix Query
 * ===> 04 - Get Options
 * ===> 05 - Create Custom Event
 * ===> 06 - Collapse Handler
 * ===> 07 - Return Phenix Elements
*/

/*====> Phenix Object <====*/
import Phenix, { PhenixElements } from "..";

/*====> Collapse <====*/
PhenixElements.prototype.collapse = function (options?:{
    target?:string;   //===> Panel Target Selector
    related?:boolean; //===> Panel Target is related to the button in the DOM Tree
    parent?:string;   //===> Accordion Group Selector
    hover?:boolean;  //===> Trigger on Hover instead of Click
}) {
    //====> Loop Through Phenix Query <====//
    this.forEach(button => {
        //====> if is Done Return no thing <====//
        if(button.classList.contains('pxjs-done')) return;

        //====> Get Options <====//
        let classes = button.classList,
            parent = button.getAttribute('data-parent') || options?.parent,
            related_attr = button.getAttribute('data-related'),
            related = related_attr !== null ? !!Phenix(document).toBoolean(related_attr) : options?.related,
            active_class = 'px-collapse-active',
            target = button.getAttribute('data-target') || options?.target;
        let parentNode = Phenix(button).ancestor(parent);

        //===> Add Icon Class Name <====//
        classes.forEach((className:string) => {
            //===> Get the Icon Name [Font Awesome fa-* or UI Icons fi-*] <===//
            if(/^f[ai]-/.test(className)) button.setAttribute('data-trigger-icon-normal', `${className}`);
        });

        //===> Store the Icon Name <===//
        const normal_icon = button.getAttribute('data-trigger-icon-normal');

        //===> Get the Icon Class for Active: plus => minus, down => up [whole name parts only] <===//
        if (normal_icon && /(^|-)plus(-|$)/.test(normal_icon)) {
            button.setAttribute('data-trigger-icon', normal_icon.replace(/(^|-)plus(-|$)/, '$1minus$2'));
        } else if (normal_icon && /(^|-)down(-|$)/.test(normal_icon)) {
            button.setAttribute('data-trigger-icon', normal_icon.replace(/(^|-)down(-|$)/, '$1up$2'));
        }

        //===> Change Active Item Icon <===//
        const active_icon = button.getAttribute('data-trigger-icon');
        //===> Icon Classes to Add/Remove [none when the button has no icon, so no "null" class] <===//
        const active_icons = [active_icon].filter(Boolean), normal_icons = [normal_icon].filter(Boolean);
        if (button.classList.contains(active_class)) {
            button.classList.add(...active_icons);
            button.classList.remove(...normal_icons);
        }

        //====> Create Custom Event <====//
        const showed = new Event('collapse-showed'),
              hidden = new Event('collapse-hidden');

        //====> Get Target as Element <====//
        if (typeof(target) === 'string') {
            related ? target = Phenix(button).siblings(target)[0] : target = document.querySelector(target);
        }

        //====> Collapse Handler <====//
        let collapse_handler = (event) => {
            //====> Check if the Target is being Processed <====//
            if (parentNode?.classList.contains('pxjs-processing')) return;

            //====> Show if its Hidden <====//
            if (Phenix(target).getCSS('display') === 'none') {
                //====> Hide Other Panels <====//
                if (parent) {
                    //====> Get Other Activated Items <====//
                    let others = Phenix(button).ancestor(parent).querySelectorAll(`.${active_class}`);

                    //====> and for each item <====//
                    others.forEach(element => {
                        //====> Each Button Swaps its Own Icons <====//
                        const own_active = [element.getAttribute('data-trigger-icon')].filter(Boolean),
                              own_normal = [element.getAttribute('data-trigger-icon-normal')].filter(Boolean);
                        //====> Remove Active Class <====//
                        element.classList.remove(active_class, ...own_active);
                        //====> Hide Targets <====//
                        if (element.matches(button.getAttribute('data-target') || options?.target)) {
                            Phenix(element).slideUp();
                        } else {
                            element.classList.add(...own_normal);
                        }
                    });
                }

                //====> Active Button <====//
                button.classList.remove(...normal_icons);
                button.classList.add(active_class, ...active_icons);

                //====> Mark the Target as Processing <====//
                parentNode?.classList.add('pxjs-processing');

                //====> Show Target <====//
                Phenix(target).slideDown().addClass(active_class);
                parentNode?.classList.remove('pxjs-processing');

                //====> Fire Event <====//
                button.dispatchEvent(showed);
                target.dispatchEvent(showed);
            }
            //====> Hide if its Shown <====//
            else {
                //====> Exclude Hiding for Hover Triggers <====//
                if (parentNode.classList.contains('px-accordion-hover')) return;

                //====> Active Button <====//
                button.classList.add(...normal_icons);
                button.classList.remove(active_class, ...active_icons);

                //====> Show Target <====//
                Phenix(target).slideUp().removeClass(active_class);

                //====> Fire Event <====//
                button.dispatchEvent(hidden);
                target.dispatchEvent(hidden);
            }
        };

        //====> Trigger on Click <====//
        button.addEventListener('click', collapse_handler);

        //====> Trigger on Hover <====//
        if (options?.hover || parentNode.classList.contains('px-accordion-hover')) button.addEventListener('mouseenter', collapse_handler);

        //====> Set Accessibility Options <====//
        button.setAttribute('role', 'button');
        button.setAttribute('tabIndex', '0');

        //====> Done <====//
        button.classList.add('pxjs-done');
    });

    //====> Return Phenix Elements <====//
    return this;
}