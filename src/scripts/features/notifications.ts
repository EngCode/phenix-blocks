/**======> Reference By Comment <======
 * ===> 01 - Phenix Object
 * ===> 02 - Notifications
*/

/*====> Phenix Object <====*/
import Phenix, { PhenixElements } from "..";

//=====> Notifications <=====//
PhenixElements.prototype.notifications = function (options?:{
    type?:string,     //=== Message Type [normal, error, success, warning]
    message?:string,  //=== Message Content
    duration?:number, //=== Message Timeout
    position?:any,     //=== Message Position {y, x} [top,center,bottom] [start,center,end]
}) {
    //====> Element & Data <====//
    let current,
        type = options?.type || 'normal',
        message = options?.message || 'No Message Defined.',
        duration = options?.duration || 3000,
        background = 'bg-primary color-white',
        css_classes = 'px-item pdy-10 pdx-15 fs-14 mb-10 radius-sm';

    //====> Figure Position: "Y, X" (default bottom, start) <=====//
    let position = options?.position || [];
    if (typeof(position) == "string") position = position.split(',');
    const flex_align = {top: 'flex-start', start: 'flex-start', center: 'center', bottom: 'flex-end', end: 'flex-end'},
          y_pos = flex_align[`${position[0] || ''}`.trim()] ? `${position[0]}`.trim() : 'bottom',
          x_pos = flex_align[`${position[1] || ''}`.trim()] ? `${position[1]}`.trim() : 'start';

    //====> One Notifications Area per Position <====//
    let notifications:any = document.querySelector(`.px-notifications[data-position="${y_pos}-${x_pos}"]`);
    if (!notifications) {
        notifications = document.createElement('div');
        notifications.className = 'px-notifications z-index-modal';
        notifications.setAttribute('data-position', `${y_pos}-${x_pos}`);
        notifications.setAttribute('style', `position: fixed; inset: 0; z-index: var(--modal-index, 9999); display: flex; flex-direction: column; justify-content: ${flex_align[y_pos]}; align-items: ${flex_align[x_pos]}; width: 100%; max-width: 100%; height: 100%; padding: 15px; pointer-events: none;`);
        document.body.appendChild(notifications);
    }

    //====> Change Background <====//
    if (type === 'error') background = 'bg-danger color-white';
    else if (type === 'success') background = 'bg-success color-white';
    else if (type === 'warning') background = 'bg-warning color-dark';

    //=== Set Notifications ===//
    if (type === 'custom') {
        current = Phenix(notifications).insert('append', `${message}`);
    } else {
        current = Phenix(notifications).insert('append', `<div class="w-max-320 z-index-modal position-rv ${css_classes} ${background} hidden" style="pointer-events: all">${message}</div>`);
    }

    //====> Show Notifications <====//
    Phenix(current).removeClass('hidden').fadeIn();

    //====> Hide Notifications <====//
    setTimeout(()=> {
        Phenix(current).fadeOut();
        setTimeout(() => current ? current.remove() : '', 500);
    }, duration);

    Phenix(current).on('click', isClicked => {
        Phenix(current).fadeOut();
        setTimeout(() => current ? current.remove() : '', 500);
    });

    //====> Return Phenix <====//
    return this;
};