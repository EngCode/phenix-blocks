/*
 * ===> 01 - WordPress Modules
 * ===> 02 - Colors Panel
*/

//===> WordPress Modules <===//
import { useState, useRef, useEffect } from '@wordpress/element';

//===> Colors Panel: the open state of a color control <===//
//===> floating (isSmall fields): the panel opens over the fields below, as wide as the row (.is-floating in _phenix-controls.scss), and closes on a click outside or Escape <===//
export default function useColorsPanel(floating) {
    const [isOpen, setOpen] = useState(false);
    const wrapper = useRef(null);

    useEffect(() => {
        if (!isOpen || !floating || !wrapper.current) return;
        const element = wrapper.current,
              root = element.ownerDocument;

        //===> Near the End of the Sidebar: scroll the panel into view <===//
        element.querySelector('.options-list')?.scrollIntoView({block: 'nearest'});

        //===> Click Outside <===//
        const clickOutside = event => !element.contains(event.target) && setOpen(false);
        root.addEventListener('mousedown', clickOutside);
        return () => root.removeEventListener('mousedown', clickOutside);
    }, [isOpen, floating]);

    //===> Escape: close the panel only, and go back to its toggle <===//
    const onKeyDown = event => {
        if (event.key !== 'Escape' || !isOpen || !floating) return;
        event.stopPropagation();
        setOpen(false);
        wrapper.current?.querySelector('.options-toggle')?.focus();
    };

    return {
        isOpen,
        wrapperProps: {ref: wrapper, onKeyDown},
        toggleProps: {onClick: () => setOpen(!isOpen), 'aria-expanded': isOpen},
    };
}
