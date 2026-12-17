/**======> Reference By Comment <======
 * ===> 01 - Phenix Object
 * ===> 02 - Smooth-Scroll (thin wrapper over native smooth scrolling)
*/

/*====> Phenix Object <====*/
import Phenix, { PhenixElements } from "..";

/*====> Smooth-Scroll <====*/
//===> Adding Method to Elements <===//
//===> Smooth scrolling itself comes from CSS (html { scroll-behavior: smooth } when motion is allowed).
//===> This method only adds the offset/into/delay options for links and keeps the public API.
PhenixElements.prototype.smothScroll = function (options?:{
    target?:string,   //===> Target to Scroll to
    offset?:number,   //===> Decrease Target Position By [number]
    into?:number,     //===> Increase Target Position By [number]
    duration?:number, //===> Kept for compatibility; the browser decides the duration
    delay?:number,    //===> Delay Before Scroll
}) {
    this.on('click', event => {
        //====> Element Data <====//
        const element:HTMLElement = event.currentTarget || event.target,
              link = element.getAttribute('href')?.length > 1 ? element.getAttribute('href') : element.getAttribute('data-target') || options?.target || '',
              isSelector = /^[.\[]/.test(link), //===> data-target can be a CSS selector like ".section"
              url = isSelector ? null : new URL(link, window.location.href),
              samePage = url && url.origin === window.location.origin && url.pathname === window.location.pathname,
              selector = samePage && url.hash.length > 1 ? url.hash : '',
              target:HTMLElement = isSelector ? document.querySelector(link) : selector ? document.getElementById(decodeURIComponent(selector.slice(1))) : null;

        //====> Not an in-page target: let the browser handle the click <====//
        if (!target) return;
        event.preventDefault();

        const into   = parseInt(element.getAttribute('data-into')) || options?.into || 0,
              offset = parseInt(element.getAttribute('data-offset')) || options?.offset || 0,
              delay  = parseInt(element.getAttribute('data-delay')) || options?.delay || 0,
              reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        //====> Scroll, then update the URL hash without jumping <====//
        const scroll = () => {
            const top = target.getBoundingClientRect().top + window.scrollY + into - offset;
            window.scrollTo({top, behavior: reduce ? 'auto' : 'smooth'});
            if (selector) history.pushState(null, '', selector);
        };

        delay > 0 ? setTimeout(scroll, delay) : scroll();
    });

    //====> Return Phenix Elements <====//
    return this;
}
