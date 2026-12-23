/*
 * ===> Phenix Data Block Bindings Source (phenix/data), editor side (PB-500, PB-502).
 * The front end reads the values in PHP (inc/pds-block-bindings.php). In the editor, fields come from the item in
 * block context: a user (phenix/userId), a term (phenix/termId) or a post (postId, the edited post outside a loop).
 * An empty field shows the saved text, or its name in brackets when nothing is saved; an empty address keeps the
 * saved one, and an empty icon takes the featured image. A "Dynamic Values" panel picks the meta key and taxonomy.
 * Imported by Text, Media Element, Icon Element and Button; registered once.
*/

//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {Fragment} from '@wordpress/element';
import {addFilter, hasFilter} from '@wordpress/hooks';
import {createHigherOrderComponent} from '@wordpress/compose';
import {useSelect} from '@wordpress/data';
import {store as coreStore} from '@wordpress/core-data';
import {InspectorControls} from '@wordpress/block-editor';
import {PanelBody, SelectControl, TextControl} from '@wordpress/components';
import {registerBlockBindingsSource, getBlockBindingsSource} from '@wordpress/blocks';
import {USER_FIELDS} from '../user-template/bindings';

//===> The Core Bindings Panel ("Attributes", Arabic "السمات") is Called "Dynamic Values" (owner, 2026-12-17) <===//
//===> "Attributes" is used once in the default domain of the editor: the title of that panel. <===//
if (!hasFilter('i18n.gettext_default', 'pds-blocks/dynamic-values-title')) {
    addFilter('i18n.gettext_default', 'pds-blocks/dynamic-values-title', (translation, text) => text === 'Attributes' ? __('Dynamic Values', 'pds-blocks') : translation);
}

//===> Blocks that can be bound, and the attributes that hold an address <===//
const BOUND_BLOCKS = ['phenix/text', 'phenix/button', 'phenix/media-element', 'phenix/icon-element', 'phenix/map-location'];
const URL_ATTRIBUTES = ['src', 'url', 'icon'];

//===> Share Links: the post's address on a network's share page (PB-520; the same as pds_data_binding_share()) <===//
export const SHARE_NETWORKS = {facebook: 'Facebook', x: 'X (Twitter)', linkedin: 'LinkedIn', whatsapp: 'WhatsApp', telegram: 'Telegram', email: 'Email'};
const shareLink = (network = 'facebook', link = '', title = '') => {
    const url = encodeURIComponent(link || ''), text = encodeURIComponent(title || '');
    return ({
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
        x:        `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
        linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
        whatsapp: `https://wa.me/?text=${text}%20${url}`,
        telegram: `https://t.me/share/url?url=${url}&text=${text}`,
        email:    `mailto:?subject=${text}&body=${url}`,
    })[network] || '';
};

//===> Post Terms: the names of the post's terms in a taxonomy (default category) <===//
const postTerms = (post, select, args) => {
    const taxonomy = select(coreStore).getTaxonomy(args?.taxonomy || 'category');
    const ids = taxonomy ? post[taxonomy.rest_base] : null;
    if (!ids?.length) return '';
    const terms = select(coreStore).getEntityRecords('taxonomy', taxonomy.slug, {include: ids, per_page: ids.length});
    return terms ? terms.map(term => term.name).join(', ') : '';
};

//===> A Featured Image URL <===//
const featuredImage = (post, select) => post.featured_media ? select(coreStore).getMedia(post.featured_media)?.source_url : '';

//===> Fields per Item Type: key, label, and the value from the REST record (when the editor can read it) <===//
const POST_FIELDS = [
    {key: 'title',       label: __('Title', 'pds-blocks'),          value: (post) => post.title?.raw ?? post.title?.rendered ?? post.title},
    {key: 'page_title',  label: __('Page Title', 'pds-blocks'),     value: (post) => post.title?.raw ?? post.title?.rendered ?? post.title}, //===> PB-527: the viewed page's title (archive title on archives) <===//
    {key: 'excerpt',     label: __('Excerpt', 'pds-blocks'),        value: (post) => post.excerpt?.raw ?? post.excerpt?.rendered ?? post.excerpt},
    {key: 'date',        label: __('Date', 'pds-blocks'),           value: (post) => post.date ? new Date(post.date).toLocaleDateString() : ''},
    {key: 'link',        label: __('Link', 'pds-blocks'),           value: (post) => post.link},
    {key: 'image',       label: __('Featured Image', 'pds-blocks'), value: featuredImage},
    {key: 'image_alt',   label: __('Featured Image Alt', 'pds-blocks'), value: (post, select) => post.featured_media ? select(coreStore).getMedia(post.featured_media)?.alt_text : ''},
    {key: 'author',      label: __('Author', 'pds-blocks'),         value: (post, select) => post.author ? select(coreStore).getUser(post.author)?.name : ''},
    {key: 'author_link', label: __('Author Link', 'pds-blocks'),    value: (post, select) => post.author ? select(coreStore).getUser(post.author)?.link : ''},
    {key: 'terms',       label: __('Terms', 'pds-blocks'),          value: postTerms},
    {key: 'share',       label: __('Share Link', 'pds-blocks'),     value: (post, select, args) => shareLink(args?.network, post.link, post.title?.raw ?? post.title?.rendered ?? '')},
    {key: 'meta',        label: __('Meta Field', 'pds-blocks'),     value: (post, select, args) => post.meta?.[args?.meta]},
];

const TERM_FIELDS = [
    {key: 'name',        label: __('Name', 'pds-blocks'),        value: (term) => term.name},
    {key: 'description', label: __('Description', 'pds-blocks'), value: (term) => term.description},
    {key: 'count',       label: __('Count', 'pds-blocks'),       value: (term) => term.count},
    {key: 'link',        label: __('Link', 'pds-blocks'),        value: (term) => term.link},
    {key: 'meta',        label: __('Meta Field', 'pds-blocks'),  value: (term, select, args) => args?.meta ? term.meta?.[args.meta] : ''},
];

//===> The Item Type from Context <===//
const itemType = (context = {}) => context['phenix/userId'] ? 'user' : context['phenix/termId'] ? 'term' : 'post';
const fieldsOf = (type) => type === 'user' ? USER_FIELDS : type === 'term' ? TERM_FIELDS : POST_FIELDS;

//===> The Saved Value of a Bound Attribute (src and icon are kept in setting.src and style.icon) <===//
const savedValue = (attributes = {}, attribute) => attribute === 'src' ? attributes.setting?.src
    : attribute === 'icon' ? attributes.style?.icon
    : attribute === 'alt' ? '' : attributes[attribute];

//===> Register the Source (WordPress 6.7+), once: PHP registers it too, without the editor callbacks <===//
if (typeof registerBlockBindingsSource === 'function' && !getBlockBindingsSource?.('phenix/data')?.getValues) {
    registerBlockBindingsSource({
        name: 'phenix/data',
        label: __('Phenix Data', 'pds-blocks'),
        usesContext: ['postId', 'postType', 'phenix/userId', 'phenix/termId', 'phenix/taxonomy'],

        //===> Values for the Editor <===//
        getValues({select, context, bindings, clientId}) {
            const type = itemType(context);
            const fields = fieldsOf(type);
            const saved = clientId ? select('core/block-editor').getBlockAttributes(clientId) : {};
            let record = null;
            if (type === 'user') record = select(coreStore).getEntityRecord('root', 'user', context['phenix/userId']);
            if (type === 'term' && context['phenix/taxonomy']) record = select(coreStore).getEntityRecord('taxonomy', context['phenix/taxonomy'], context['phenix/termId']);
            if (type === 'post' && context?.postId && context?.postType) record = select(coreStore).getEditedEntityRecord('postType', context.postType, context.postId);

            const values = {};
            Object.entries(bindings).forEach(([attribute, binding]) => {
                const args = binding?.args || {};
                const field = fields.find(item => item.key === args.key);
                let value = record && field?.value ? field.value(record, select, args) : '';
                //===> Page Title: the post being edited, not the item in context (in a template: the field name) <===//
                if (args.key === 'page_title') {
                    const editor = select('core/editor'), editedType = editor?.getCurrentPostType?.();
                    const edited = editedType && !['wp_template', 'wp_template_part', 'wp_block'].includes(editedType) ? select(coreStore).getEditedEntityRecord('postType', editedType, editor.getCurrentPostId()) : null;
                    value = edited ? field.value(edited, select, args) : '';
                }
                value = value === undefined || value === null ? '' : String(value);

                //===> Addresses: an empty icon takes the featured image, other empty addresses keep the saved one <===//
                if (URL_ATTRIBUTES.includes(attribute)) {
                    if (!value && attribute === 'icon' && type === 'post' && record) value = featuredImage(record, select) || '';
                    values[attribute] = value;
                    return;
                }

                //===> Text: the saved text, else the field's name <===//
                const stored = savedValue(saved, attribute);
                values[attribute] = value || (typeof stored === 'string' && stored.trim() ? stored : `[${field ? field.label : args.key}]`);
            });
            return values;
        },

        //===> Fields in the Block's Attributes Panel, for the item type in context <===//
        getFieldsList({context}) {
            return fieldsOf(itemType(context)).map(field => ({label: field.label, type: 'string', args: {key: field.key}}));
        },

        //===> The Values Come from the Item <===//
        canUserEditValue: () => false,
    });
}

//===> Dynamic Values Panel: the meta key and the taxonomy of bound fields <===//
const CUSTOM = '__custom';
const ATTRIBUTE_NAMES = {content: __('Text', 'pds-blocks'), label: __('Label', 'pds-blocks'), url: __('Link', 'pds-blocks'), src: __('Image', 'pds-blocks'), alt: __('Alt text', 'pds-blocks'), icon: __('Icon', 'pds-blocks'), address: __('Address', 'pds-blocks')};

const DynamicValuesPanel = ({attributes, setAttributes}) => {
    const bindings = attributes.metadata?.bindings || {};
    const editable = Object.entries(bindings).filter(([, binding]) => binding?.source === 'phenix/data' && ['meta', 'terms', 'share'].includes(binding?.args?.key));

    //===> Known Meta Keys and Taxonomies <===//
    const {postType, metaKeys, taxonomies} = useSelect((select) => {
        const editor = select('core/editor');
        const type = editor?.getCurrentPostType?.();
        const post = type ? select(coreStore).getEditedEntityRecord('postType', type, editor.getCurrentPostId()) : null;
        return {
            postType: type,
            metaKeys: Object.keys(post?.meta || {}).filter(key => !key.startsWith('_')),
            taxonomies: (select(coreStore).getTaxonomies({per_page: -1}) || []).filter(taxonomy => taxonomy.visibility?.public !== false),
        };
    }, []);
    if (!editable.length) return null;

    //===> Update an Argument of a Binding <===//
    const setArg = (attribute, name, value) => setAttributes({metadata: {...attributes.metadata, bindings: {
        ...bindings, [attribute]: {...bindings[attribute], args: {...bindings[attribute].args, [name]: value}},
    }}});

    //===> Meta Keys: Data Manager fields (for this post type) and registered meta <===//
    const dataFields = (window.pdsDataFields || []).filter(field => !field.post_types?.length || !postType || field.post_types.includes(postType) || field.taxonomies?.length);
    const metaOptions = [
        {label: __('Choose a field', 'pds-blocks'), value: ''},
        ...dataFields.map(field => ({label: `${field.label} (${field.name})`, value: field.name})),
        ...metaKeys.filter(key => !dataFields.some(field => field.name === key)).map(key => ({label: key, value: key})),
        {label: __('Other key…', 'pds-blocks'), value: CUSTOM},
    ];

    return (<PanelBody className="pds-ui" title={__('Dynamic Value Options', 'pds-blocks')} initialOpen={true}><div style={{display: "grid", gap: "16px"}}>
        {editable.map(([attribute, binding]) => {
            const args = binding.args || {};
            const label = `${ATTRIBUTE_NAMES[attribute] || attribute} · ${args.key === 'meta' ? __('Meta field', 'pds-blocks') : args.key === 'share' ? __('Network', 'pds-blocks') : __('Taxonomy', 'pds-blocks')}`;

            //===> Share Link: the network <===//
            if (args.key === 'share') return <SelectControl key={attribute} __nextHasNoMarginBottom __next40pxDefaultSize label={label}
                value={args.network || 'facebook'} onChange={(value) => setArg(attribute, 'network', value)}
                options={Object.entries(SHARE_NETWORKS).map(([value, name]) => ({label: name, value}))} />;

            //===> Terms: the taxonomy <===//
            if (args.key === 'terms') return <SelectControl key={attribute} __nextHasNoMarginBottom __next40pxDefaultSize label={label}
                value={args.taxonomy || 'category'} onChange={(value) => setArg(attribute, 'taxonomy', value)}
                options={taxonomies.length ? taxonomies.map(taxonomy => ({label: taxonomy.name, value: taxonomy.slug})) : [{label: __('Categories', 'pds-blocks'), value: 'category'}]} />;

            //===> Meta: a known key, or any key typed in <===//
            const known = metaOptions.some(option => option.value === args.meta && option.value !== CUSTOM);
            const choice = !args.meta ? '' : known ? args.meta : CUSTOM;
            return (<div key={attribute} style={{display: "grid", gap: "12px"}}>
                <SelectControl __nextHasNoMarginBottom __next40pxDefaultSize label={label} value={args.custom && !known ? CUSTOM : choice} options={metaOptions}
                    onChange={(value) => value === CUSTOM ? setArg(attribute, 'custom', true) : setAttributes({metadata: {...attributes.metadata, bindings: {
                        ...bindings, [attribute]: {...binding, args: {key: 'meta', meta: value}},
                    }}})} />
                {(args.custom || (args.meta && !known)) ? <TextControl __nextHasNoMarginBottom __next40pxDefaultSize label={__('Meta key', 'pds-blocks')}
                    value={args.meta || ''} onChange={(value) => setArg(attribute, 'meta', value.trim())} /> : null}
            </div>);
        })}
    </div></PanelBody>);
};

//===> Add the Panel to the Bound Blocks, once <===//
if (!hasFilter('editor.BlockEdit', 'pds-blocks/data-binding-fields')) {
    addFilter('editor.BlockEdit', 'pds-blocks/data-binding-fields', createHigherOrderComponent((BlockEdit) => (props) => {
        if (!props.isSelected || !BOUND_BLOCKS.includes(props.name) || !props.attributes?.metadata?.bindings) return <BlockEdit {...props} />;
        return (<Fragment>
            <BlockEdit {...props} />
            <InspectorControls><DynamicValuesPanel attributes={props.attributes} setAttributes={props.setAttributes} /></InspectorControls>
        </Fragment>);
    }, 'withPdsDataBindingFields'));
}
