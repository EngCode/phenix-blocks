/**======> Reference By Comment <======
 * ===> 01 - Phenix Object
 * ===> 02 - Google Map
 * ===> 03 - Get Options Data
 * ===> 04 - Show a Place
 * ===> 05 - Locations
 * ===> 06 - First Place
*/

/*====> Phenix Object <====*/
import Phenix, { PhenixElements } from "..";

/*====> Google Map: .px-map with a .px-map-view (data-address, data-zoom, data-view) and .px-map-location items (data-address, data-zoom) <====*/
PhenixElements.prototype.googleMap = function (options?:{
    zoom?:number,  //===> Zoom of maps with no data-zoom [1 to 20]
    view?:string,  //===> Map Type of maps with no data-view [map, satellite]
}) {
    //====> Loop Through Phenix Elements <====//
    this.forEach((map:HTMLElement) => {
        //====> if its already mounted <====//
        if (map.classList.contains('px-map-mounted')) return;

        //====> Get Options Data <====//
        const views:HTMLElement[] = Array.from(map.querySelectorAll('.px-map-view')),
              locations:HTMLElement[] = Array.from(map.querySelectorAll('.px-map-location')).filter((item:any) => item.getAttribute('data-address')?.trim()) as HTMLElement[],
              address_of = (element:HTMLElement) => (element.getAttribute('data-address') || '').trim();

        //====> Show a Place: a new iframe, so the browser's Back button does not step through the places <====//
        const show = (view:HTMLElement, address:string, zoom?:string | null) => {
            const iframe = document.createElement('iframe'),
                  type = view.getAttribute('data-view') || options?.view,
                  level = parseInt(zoom || view.getAttribute('data-zoom') || `${options?.zoom || 14}`, 10) || 14;

            iframe.title = address;
            iframe.loading = 'lazy';
            iframe.allowFullscreen = true;
            iframe.style.border = '0';
            iframe.src = `https://www.google.com/maps?q=${encodeURIComponent(address)}&z=${level}&t=${type === 'satellite' ? 'k' : 'm'}&hl=${encodeURIComponent(document.documentElement.lang || 'en')}&output=embed`;

            //====> multimedia() reads data-src: the view has a source, so it gets no placeholder <====//
            view.setAttribute('data-src', iframe.src);
            view.querySelector(':scope > iframe')?.remove();
            view.append(iframe);
        };

        //====> Mark the Current Location <====//
        const activate = (current?:HTMLElement) => locations.forEach(item => {
            item.classList.toggle('px-active', item === current);
            item.setAttribute('aria-current', item === current ? 'true' : 'false');
        });

        //====> Locations <====//
        locations.forEach(location => {
            const select = () => {
                activate(location);
                views.forEach(view => show(view, address_of(location), location.getAttribute('data-zoom')));
                //====> Bring the Map into View (stacked on small screens) <====//
                views[0]?.scrollIntoView({behavior: 'smooth', block: 'nearest'});
            };

            //====> Click, except on links and buttons inside the location <====//
            location.addEventListener('click', event => {
                if (!(event.target as HTMLElement).closest('a, button, input, select, textarea, label')) select();
            });

            //====> Keyboard: Enter or Space on the location itself <====//
            location.setAttribute('tabindex', '0');
            if (!location.querySelector('a, button, input')) location.setAttribute('role', 'button');
            location.addEventListener('keydown', event => {
                if (event.target !== location || !['Enter', ' '].includes(event.key)) return;
                event.preventDefault();
                select();
            });
        });

        //====> First Place: the view's own address, else the first location; a map with neither is hidden <====//
        views.forEach(view => {
            const address = address_of(view),
                  first = address ? locations.find(item => address_of(item) === address) : locations[0];
            if (address) show(view, address);
            else if (first) show(view, address_of(first), first.getAttribute('data-zoom'));
            else view.classList.add('hidden');
            activate(first);
        });

        //====> Mount the Map <====//
        map.classList.add('px-map-mounted');
    });

    //====> Return Phenix Elements <====//
    return this;
}
