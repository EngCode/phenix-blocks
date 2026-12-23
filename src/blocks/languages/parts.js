/*
 * Languages built from dedicated blocks (PB-182, the same pattern as Tabs, Accordion and Countdown Timer):
 * Languages > Language Button (dropdown only) + Language List > Language Link. The Languages and the List are built on the Group
 * (../group/edit.js, part), the Button and the Link on the Button (../button/edit.js, part).
 * The languages come from PHP (pds_languages_list() in ./index.php): Polylang, WPML, TranslatePress or the block's own list.
 * The dropdown is the Phenix dropdown() (src/scripts/components/dropdown.ts): .px-dropdown > .px-toggle + the list (data-target).
 * ===> 01 - Templates
 * ===> 02 - Languages in the Editor
 * ===> 03 - Languages Tools: layout, hidden languages, source, own list
 * ===> 04 - Language Part: name or code, flag (the Button and the Link)
*/

//====> WP Modules <====//
import {__, sprintf} from '@wordpress/i18n';
import {useEffect, useRef} from '@wordpress/element';
import {useDispatch, useSelect} from '@wordpress/data';
import {PanelBody, TextControl, Button} from '@wordpress/components';
import {InspectorControls} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PhenixSelect from '../px-controls/select';
import OptionChips from '../px-controls/option-chips';
import {toBlocks} from '../group/components';

/*====> Templates <====*/
//===> The List: a white box in the dropdown, plain in the list layout <===//
const LIST_STYLE = (layout) => layout === 'dropdown'
    ? {support: ['enable-padding', 'enable-radius', 'enable-border'], pdt: 5, pdb: 5, radius: 'radius-md', background: {type: 'color', value: 'bg-white'}, 'border-top': 1, 'border-bottom': 1, 'border-start': 1, 'border-end': 1, 'border-style': 'border-solid', 'border-color': {type: 'color', value: 'border-alpha-10'}}
    : {};
const BUTTON = () => ({type: 'btn btn-icon', icon: 'fas fa-angle-down', iconEnd: true, size: 'small', style: {support: ['enable-radius'], radius: 'radius-md'}});
const LINK = () => ({size: 'small', style: {background: {type: 'color', value: 'bg-transparent'}}});

export const languagesTemplate = () => [
    ['phenix/language-button', BUTTON()],
    ['phenix/language-list', {style: LIST_STYLE('dropdown')}, [['phenix/language-link', LINK()]]],
];
export const listTemplate = () => [['phenix/language-link', LINK()]];

/*====> Languages in the Editor <====*/
//===> The Site's Languages (window.pdsLanguages, pds_languages_editor_data()), or samples when it has none <===//
const SAMPLES = [
    {name: 'English', code: 'en', flag: '', current: true},
    {name: 'العربية', code: 'ar', flag: ''},
    {name: 'Français', code: 'fr', flag: ''},
];
const siteLanguages = () => window.pdsLanguages?.languages || [];
const objectOf = (value) => value && typeof value === 'object' && !Array.isArray(value) ? value : {};

export const editorLanguages = (value) => {
    const settings = objectOf(value);
    const own = (settings.custom || []).filter(item => item.name || item.code).map((item, index) => ({name: item.name || item.code, code: item.code || '', flag: '', current: index === 0}));
    const all = settings.source === 'custom' ? own : siteLanguages();
    const languages = all.length ? all : SAMPLES;
    const current = languages.find(item => item.current) || languages[0];
    const listed = settings.hideCurrent ? languages.filter(item => item !== current) : languages;
    return {current, listed: listed.length ? listed : [current]};
};

/*====> Languages Tools <====*/
export function LanguagesTools({attributes, setAttributes, clientId}) {
    const settings = objectOf(attributes.languages),
          plugin = window.pdsLanguages?.plugin || '',
          custom = settings.custom || [],
          isCustom = settings.source === 'custom',
          layout = attributes.layout === 'dropdown' ? 'dropdown' : 'list';
    const children = useSelect(select => select('core/block-editor').getBlocks(clientId), [clientId]);
    const button = children.find(block => block.name === 'phenix/language-button'),
          list = children.find(block => block.name === 'phenix/language-list');
    const {insertBlock, removeBlock, updateBlockAttributes} = useDispatch('core/block-editor');

    //===> Deleting the Button Turns the Dropdown into a List (nothing would open it) <===//
    const hadButton = useRef(false);
    useEffect(() => {
        if (hadButton.current && !button && layout === 'dropdown') setAttributes({layout: ''});
        hadButton.current = !!button;
    }, [!!button]);

    //===> Set a Languages Option: an empty value removes it <===//
    const set_option = (name, value) => {
        const next = {...settings, [name]: value};
        if (!value) delete next[name];
        setAttributes({languages: next});
    };

    //===> Layout: Dropdown adds the button, List removes it; the list gets that layout's box <===//
    const set_layout = (target) => {
        const dropdown = target.value === 'dropdown';
        if (dropdown && !button) insertBlock(toBlocks([['phenix/language-button', BUTTON()]])[0], 0, clientId, false);
        if (!dropdown && button) removeBlock(button.clientId, false);
        if (list) updateBlockAttributes(list.clientId, {isFlexbox: !dropdown, style: LIST_STYLE(target.value)});
        setAttributes({layout: dropdown ? 'dropdown' : ''});
    };

    //===> Own List: change, add and remove a language <===//
    const set_language = (index, key, value) => set_option('custom', custom.map((item, place) => place === index ? {...item, [key]: value} : item));

    return (<InspectorControls>
        <PanelBody className="pds-ui" title={__("Languages", "pds-blocks")} initialOpen={true}>
            <div className='pds-field-pair'>
                <div><PhenixSelect key={`layout-${layout}`} name="layout" label={__("Layout", "pds-blocks")} value={layout} onChange={set_layout} options={[{label: __("Dropdown", "pds-blocks"), value: 'dropdown'}, {label: __("List of links", "pds-blocks"), value: 'list'}]} /></div>
                <div><PhenixSelect key={`source-${isCustom}`} name="source" label={__("Languages From", "pds-blocks")} value={isCustom ? 'custom' : 'plugin'} onChange={(target) => set_option('source', target.value === 'custom' ? 'custom' : '')} options={[{label: plugin || __("Translation plugin", "pds-blocks"), value: 'plugin'}, {label: __("My own list", "pds-blocks"), value: 'custom'}]} /></div>
            </div>
            <OptionChips items={[
                {name: "hideCurrent", label: __("Hide Current Language", "pds-blocks"), checked: !!settings.hideCurrent, onChange: (target) => set_option('hideCurrent', !!target.checked)},
                ...(isCustom ? [] : [{name: "hideMissing", label: __("Hide Untranslated", "pds-blocks"), checked: !!settings.hideMissing, onChange: (target) => set_option('hideMissing', !!target.checked)}]),
            ]} />
            {!isCustom && !plugin ? <p className='fs-12 color-gray mt-10 mb-0'>{__("No translation plugin found (Polylang, WPML or TranslatePress): these are sample languages, and visitors see nothing. Activate one, or use your own list.", "pds-blocks")}</p> : null}
        </PanelBody>
        {isCustom ? <PanelBody title={__("My Languages", "pds-blocks")} initialOpen={true}>
            {custom.map((item, index) => <div key={index} style={{display: 'grid', gap: 8, paddingBottom: 16, marginBottom: 16, borderBottom: '1px solid rgba(0,0,0,0.1)'}}>
                <TextControl __nextHasNoMarginBottom __next40pxDefaultSize label={__("Name", "pds-blocks")} value={item.name || ''} placeholder="English" onChange={(value) => set_language(index, 'name', value)} />
                <TextControl __nextHasNoMarginBottom __next40pxDefaultSize label={__("Language Code", "pds-blocks")} value={item.code || ''} placeholder="en" onChange={(value) => set_language(index, 'code', value.trim())} />
                <TextControl __nextHasNoMarginBottom __next40pxDefaultSize type="url" label={__("Link", "pds-blocks")} value={item.url || ''} placeholder="https://" onChange={(value) => set_language(index, 'url', value.trim())} />
                <Button variant="link" isDestructive onClick={() => set_option('custom', custom.filter((language, place) => place !== index))}>{sprintf(/* translators: %s: language name */ __("Remove %s", "pds-blocks"), item.name || item.code || `#${index + 1}`)}</Button>
            </div>)}
            <Button variant="secondary" onClick={() => set_option('custom', [...custom, {name: '', code: '', url: ''}])}>{__("Add Language", "pds-blocks")}</Button>
            <p className='fs-12 color-gray mt-10 mb-0'>{__("The language whose code matches the site's language is the current one.", "pds-blocks")}</p>
        </PanelBody> : null}
    </InspectorControls>);
}

/*====> Language Part: the Button and the Link <====*/
//===> What a Button Shows: the flag, then the name or the code; icon-only buttons have the flag only (their name is the title) <===//
const content = (language, attributes) => {
    const text = attributes.type?.includes('square') ? '' : attributes.show === 'code' ? language.code.toUpperCase() : attributes.show === 'none' ? '' : language.name;
    return <>
        {attributes.flag && language.flag ? <img className={`px-flag${text ? '' : ' px-flag-only'}`} src={language.flag} alt="" /> : null}
        {text || (attributes.flag && language.flag) || attributes.type?.includes('square') ? text : language.name}
    </>;
};

export const languagePart = {
    own: ['show', 'flag'],
    hideLink: true,
};

export const languageEdit = ({attributes, setAttributes, context}, isLink) => {
    const {current, listed} = editorLanguages(context['phenix/languages']);
    return {
        contents: (isLink ? listed : [current]).map(language => content(language, attributes)),
        panels: <PanelBody className="pds-ui" title={isLink ? __("Language Link", "pds-blocks") : __("Language Button", "pds-blocks")} initialOpen={true}>
            <div className='mb-15'><PhenixSelect key={`show-${attributes.show}`} name="show" label={__("Show", "pds-blocks")} value={attributes.show || 'name'} onChange={(target) => setAttributes({show: target.value})} options={[{label: __("Name (English)", "pds-blocks"), value: 'name'}, {label: __("Code (EN)", "pds-blocks"), value: 'code'}, {label: __("Flag only", "pds-blocks"), value: 'none'}]} /></div>
            <OptionChips items={[{name: "flag", label: __("Flag", "pds-blocks"), checked: !!attributes.flag, onChange: (target) => setAttributes({flag: !!target.checked})}]} />
        </PanelBody>,
    };
};
