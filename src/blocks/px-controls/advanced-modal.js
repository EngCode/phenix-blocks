/*
 * ===> 01 - WordPress Modules
 * ===> 02 - Draft Values
 * ===> 03 - Apply and Cancel
 * ===> 04 - Component Output
*/

//===> WordPress Modules <===//
import { __ } from '@wordpress/i18n';
import React, { useState, useRef } from '@wordpress/element';
import { Button, Modal } from '@wordpress/components';

//===> Advanced Modal: a button that opens the rarely used text and class fields of a panel. <===//
//===> The fields edit a draft; Apply sends only the changed values to onApply, Cancel drops them. <===//
//===> Screen (breakpoint) options never go here: they stay in the sidebar. <===//
const AdvancedModal = (props) => {
    //===> Properties <===//
    const {title, buttonLabel, values, onApply, children, help} = props;
    const [isOpen, setOpen] = useState(false);
    const [draft, setDraft] = useState({});
    const draftRef = useRef({});

    //===> Draft Values: a control hands its element (name + value) or a [name, value] pair <===//
    const setField = (target, value) => {
        const name = target instanceof HTMLElement ? target.getAttribute('name') : target;
        const newValue = target instanceof HTMLElement ? target.value : value;
        draftRef.current = {...draftRef.current, [name]: newValue};
        setDraft(draftRef.current);
    };

    //===> Open with the current values <===//
    const open = () => {
        draftRef.current = {...(values || {})};
        setDraft(draftRef.current);
        setOpen(true);
    };

    //===> Apply and Cancel <===//
    const close = () => setOpen(false);
    const apply = () => {
        const changed = {};
        Object.entries(draftRef.current).forEach(([name, value]) => {
            if ((values || {})[name] !== value) changed[name] = value;
        });
        if (Object.keys(changed).length) onApply(changed);
        close();
    };

    //===> Render <===//
    return <>
        {/*===> Open Button <===*/}
        <div className="pds-ui pds-advanced-row">
            <Button variant="secondary" size="compact" onClick={open}>{buttonLabel || __("Advanced…", "pds-blocks")}</Button>
        </div>
        {/*===> Modal <===*/}
        {isOpen ? <Modal title={title} onRequestClose={close} className="pds-ui pds-advanced-modal" size="medium">
            <div className="pds-advanced-fields">{children(draft, setField)}</div>
            {help ? <p className="pds-advanced-help">{help}</p> : null}
            <div className="pds-advanced-actions">
                <Button variant="tertiary" onClick={close}>{__("Cancel", "pds-blocks")}</Button>
                <Button variant="primary" onClick={apply}>{__("Apply", "pds-blocks")}</Button>
            </div>
        </Modal> : null}
    </>;
};

export default AdvancedModal;
