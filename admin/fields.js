/**
 * Custom fields on post and term screens (PB-545): repeater rows.
 * A repeater is .pds-repeater[data-token][data-next] with .pds-repeater-rows, a <template> row and an add button.
 * A new row is the template's markup with its token (__row0__, __row1__ … one per nesting level) replaced by
 * the next row number, so nested repeaters inside the new row get the right input names too.
*/
(() => {
    //====> Add and Remove Rows <====//
    document.addEventListener('click', event => {
        const add    = event.target.closest?.('.pds-repeater-add'),
              remove = event.target.closest?.('.pds-repeater-remove');

        //===> Add a Row: the repeater's own template (not a nested one), numbered, then focus its first control <===//
        if (add) {
            const repeater = add.closest('.pds-repeater'),
                  template = [...repeater.children].find(child => child.matches('template.pds-repeater-template')),
                  rows     = [...repeater.children].find(child => child.matches('.pds-repeater-rows'));
            if (!template || !rows) return console.log('Phenix Fields: repeater template not found');
            const index = parseInt(repeater.getAttribute('data-next') || '0', 10),
                  html  = template.innerHTML.replaceAll(repeater.getAttribute('data-token'), String(index));
            repeater.setAttribute('data-next', String(index + 1));
            rows.insertAdjacentHTML('beforeend', html);
            rows.lastElementChild?.querySelector('input:not([type="hidden"]), select, textarea, button')?.focus();
            return;
        }

        //===> Remove a Row: only its own row (the button sits right in it) <===//
        if (remove) {
            const row = remove.closest('.pds-repeater-row'),
                  add_button = row?.closest('.pds-repeater')?.querySelector(':scope > .pds-repeater-add');
            row?.remove();
            add_button?.focus();
        }
    });
})();
