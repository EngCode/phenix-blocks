/*
 * ===> Phenix Data Block Bindings Source (phenix/data), editor side (PB-500).
 * The front end reads the values in PHP (inc/pds-block-bindings.php). In the editor, fields come from the item in
 * block context: a user (phenix/userId), a term (phenix/termId) or a post (postId, the edited post outside a loop).
 * A field the editor can't read shows its name (text) or keeps the saved value (addresses).
 * Imported by Text, Media Element, Icon Element and Button; registered once.
*/

//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {store as coreStore} from '@wordpress/core-data';
import {registerBlockBindingsSource, getBlockBindingsSource} from '@wordpress/blocks';
import {USER_FIELDS} from '../user-template/bindings';

//===> Fields per Item Type: key, label, and the value from the REST record (when the editor can read it) <===//
const POST_FIELDS = [
    {key: 'title',       label: __('Title', 'pds-blocks'),          value: (post) => post.title?.raw ?? post.title?.rendered ?? post.title},
    {key: 'excerpt',     label: __('Excerpt', 'pds-blocks'),        value: (post) => post.excerpt?.raw ?? post.excerpt?.rendered ?? post.excerpt},
    {key: 'date',        label: __('Date', 'pds-blocks'),           value: (post) => post.date ? new Date(post.date).toLocaleDateString() : ''},
    {key: 'link',        label: __('Link', 'pds-blocks'),           value: (post) => post.link, isUrl: true},
    {key: 'image',       label: __('Featured Image', 'pds-blocks'), value: (post, select) => post.featured_media ? select(coreStore).getMedia(post.featured_media)?.source_url : '', isUrl: true},
    {key: 'image_alt',   label: __('Featured Image Alt', 'pds-blocks'), value: (post, select) => post.featured_media ? select(coreStore).getMedia(post.featured_media)?.alt_text : ''},
    {key: 'author',      label: __('Author', 'pds-blocks'),         value: (post, select) => post.author ? select(coreStore).getUser(post.author)?.name : ''},
    {key: 'author_link', label: __('Author Link', 'pds-blocks'),    value: (post, select) => post.author ? select(coreStore).getUser(post.author)?.link : '', isUrl: true},
    {key: 'terms',       label: __('Categories', 'pds-blocks')},
    {key: 'meta',        label: __('Meta Field', 'pds-blocks'),     value: (post, select, args) => post.meta?.[args?.meta]},
];

const TERM_FIELDS = [
    {key: 'name',        label: __('Name', 'pds-blocks')},
    {key: 'description', label: __('Description', 'pds-blocks')},
    {key: 'count',       label: __('Count', 'pds-blocks')},
    {key: 'link',        label: __('Link', 'pds-blocks'), isUrl: true},
    {key: 'meta',        label: __('Meta Field', 'pds-blocks')},
];

//===> The Item Type from Context <===//
const itemType = (context = {}) => context['phenix/userId'] ? 'user' : context['phenix/termId'] ? 'term' : 'post';
const fieldsOf = (type) => type === 'user' ? USER_FIELDS : type === 'term' ? TERM_FIELDS : POST_FIELDS;

//===> Register the Source (WordPress 6.7+), once <===//
if (typeof registerBlockBindingsSource === 'function' && !getBlockBindingsSource?.('phenix/data')?.getValues) {
    registerBlockBindingsSource({
        name: 'phenix/data',
        label: __('Phenix Data', 'pds-blocks'),
        usesContext: ['postId', 'postType', 'phenix/userId', 'phenix/termId'],

        //===> Values for the Editor <===//
        getValues({select, context, bindings}) {
            const type = itemType(context);
            const fields = fieldsOf(type);
            let record = null;
            if (type === 'user') record = select(coreStore).getEntityRecord('root', 'user', context['phenix/userId']);
            if (type === 'post' && context?.postId && context?.postType) record = select(coreStore).getEditedEntityRecord('postType', context.postType, context.postId);

            const values = {};
            Object.entries(bindings).forEach(([attribute, binding]) => {
                const args = binding?.args || {};
                const field = fields.find(item => item.key === args.key);
                const value = record && field?.value ? field.value(record, select, args) : '';
                if (value) values[attribute] = value;
                else if (!field?.isUrl && !['src', 'icon', 'url'].includes(attribute)) values[attribute] = field ? `[${field.label}]` : `[${args.key}]`;
            });
            return values;
        },

        //===> Fields in the Block's Attributes Panel, for the item type in context <===//
        getFieldsList({context}) {
            return fieldsOf(itemType(context)).filter(field => field.key !== 'meta').map(field => ({label: field.label, type: 'string', args: {key: field.key}}));
        },

        //===> The Values Come from the Item <===//
        canUserEditValue: () => false,
    });
}
