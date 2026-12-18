/**======> Reference By Comment <======
 * ===> 01 - Phenix Object
 * ===> 02 - Grid Filter
 * ===> 03 - Filter Options
 * ===> 04 - Show and Hide Items
 * ===> 05 - Filter Controls
 * ===> 06 - Default Filter
 * ===> 07 - Return Phenix Elements
*/

/*====> Phenix Object <====*/
import Phenix, { PhenixElements } from "..";

/*====> Grid Filter (PB-124): [data-filter] controls inside a .px-filter wrapper show only the items that match <====*/
PhenixElements.prototype.gridFilter = function (options?:{
    items?:string,     //===> Items Selector [.px-filter-item]
    active?:string,    //===> Active Control CSS Classes [px-item-active]
    normal?:string,    //===> Other Controls CSS Classes []
    duration?:number,  //===> Fade Duration in ms [300]
}) {
    //====> Loop Through Phenix Query <====//
    this.forEach((wrapper:any) => {
        //====> One Filter per Wrapper, however many times it runs <====//
        if (wrapper.pxGridFilter) return;

        //====> Filter Options <====//
        let items_selector = options?.items || wrapper.getAttribute('data-items') || '.px-filter-item',
            active_class   = (options?.active || wrapper.getAttribute('data-active') || 'px-item-active').split(' ').filter(Boolean),
            normal_class   = (options?.normal || wrapper.getAttribute('data-normal') || '').split(' ').filter(Boolean),
            duration       = options?.duration || parseInt(wrapper.getAttribute('data-duration')) || 300,
            controls       = wrapper.querySelectorAll('[data-filter]');

        //====> Check if the Controls are Available <====//
        if (!controls.length) return console.log('Phenix Filter: No [data-filter] controls found');
        wrapper.pxGridFilter = true;

        //====> Show and Hide Items <====//
        const apply = (control:HTMLElement, instant?:boolean) => {
            let selector = control.getAttribute('data-filter') || 'all',
                show_all = selector === 'all' || selector === '*';

            //===> Items: the others hide at once, the matching ones fade in (no fade on the first run) <===//
            wrapper.querySelectorAll(items_selector).forEach((item:HTMLElement) => {
                let matches = show_all;
                if (!matches) try { matches = item.matches(selector); } catch (error) { return console.log(`Phenix Filter: Invalid selector ${selector}`); }

                if (!matches) return item.classList.add('px-filter-hidden');
                if (!item.classList.contains('px-filter-hidden')) return;
                item.classList.remove('px-filter-hidden');
                if (!instant && item.animate) item.animate([{opacity: 0}, {opacity: 1}], {duration: duration, easing: 'ease'});
            });

            //===> Controls State <===//
            controls.forEach((button:HTMLElement) => {
                let active = button === control;
                button.classList.remove(...(active ? normal_class : active_class));
                button.classList.add(...(active ? active_class : normal_class));
                button.setAttribute('aria-pressed', active ? 'true' : 'false');
            });

            //===> Masonry Grids lay out again <===//
            setTimeout(() => {
                let Masonry = (window as any).Masonry;
                if (!Masonry?.data) return;
                wrapper.querySelectorAll('.px-masonry').forEach(grid => Masonry.data(grid)?.layout());
            }, 20);

            //===> Fire Event <===//
            wrapper.dispatchEvent(new CustomEvent('filter-changed', {detail: {filter: selector}}));
        };

        //====> Filter Controls <====//
        controls.forEach((control:HTMLElement) => {
            //===> Set Accessibility Options <===//
            if (control.tagName !== 'BUTTON') {
                control.setAttribute('role', 'button');
                control.setAttribute('tabIndex', '0');
            }

            //===> Click and Keyboard <===//
            control.addEventListener('click', event => { event.preventDefault(); apply(control); });
            control.addEventListener('keydown', (event:KeyboardEvent) => {
                if (control.tagName === 'BUTTON' || (event.key !== 'Enter' && event.key !== ' ')) return;
                event.preventDefault();
                apply(control);
            });
        });

        //====> Default Filter: the control marked active, or the first one, applied without a fade <====//
        let initial = Array.from(controls).find((control:HTMLElement) => active_class.every(name => control.classList.contains(name))) || controls[0];
        apply(initial as HTMLElement, true);
    });

    //====> Return Phenix Elements <====//
    return this;
};
