/*
 * ===> Post Parts as Phenix Blocks (PB-520, Phase 4 plan task 9)
 * The theme parts post/info, post/tags and post/thumbnail rebuilt from Phenix blocks bound to Phenix Data, for single
 * post templates. They are offered three ways, and none is applied by itself: as Group variations in the inserter
 * ("Post Info", "Post Tags", "Post Thumbnail"), as a transform of a Theme Part block that shows one of those parts, and
 * as a button in the Theme Part sidebar. The theme's PHP parts stay and keep working.
*/

//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {createBlock, registerBlockVariation} from '@wordpress/blocks';

//===> A Phenix Data Binding <===//
const bind = (fields, args = {}) => ({metadata: {bindings: Object.fromEntries(Object.entries(fields).map(([attribute, key]) => [attribute, {source: 'phenix/data', args: {key, ...args}}]))}});

//===> Blocks as [name, attributes, inner blocks] Lists, Turned into Blocks on Use <===//
const build = (list) => list.map(([name, attributes = {}, inner = []]) => createBlock(name, attributes, build(inner)));

//===> A Share Button: square, icon only, the network's share page in a new tab <===//
const share = (network, label, icon) => ['phenix/button', {
    label, icon, type: 'btn square', size: 'small', isLink: true, inNewTab: true, url: '#',
    className: 'bg-transparent color-gray fs-17 radius-sm tooltip-bottom', ...bind({url: 'share'}, {network}),
}];

//===> The Parts <===//
export const POST_PARTS = {
    'post/info': {
        title: __('Post Info', 'pds-blocks'),
        description: __('The post date and author, and share buttons, as Phenix blocks.', 'pds-blocks'),
        blocks: [['phenix/group', {isFlexbox: true, flexbox: {align: 'align-center-y align-between'}, typography: {size: 'fs-14'}, metadata: {name: __('Post Info', 'pds-blocks')}}, [
            ['phenix/group', {isFlexbox: true, flexbox: {align: 'align-center-y'}}, [
                ['phenix/text', {tagName: 'span', style: {hasIcon: true, icon: 'fas fa-calendar-day', me: 15}, typography: {color: 'color-primary', weight: 'weight-bold'}, ...bind({content: 'date'})}],
                ['phenix/text', {tagName: 'span', style: {hasIcon: true, icon: 'fas fa-user'}, typography: {color: 'color-primary', weight: 'weight-bold'}, ...bind({content: 'author'})}],
            ]],
            ['phenix/group', {isFlexbox: true, flexbox: {align: 'align-center-y'}}, [
                ['phenix/text', {tagName: 'span', content: __('Share', 'pds-blocks')}],
                share('facebook', 'Facebook', 'fab fa-facebook-f'),
                share('x', 'X', 'fab fa-x-twitter'),
                share('linkedin', 'LinkedIn', 'fab fa-linkedin-in'),
                share('whatsapp', 'WhatsApp', 'fab fa-whatsapp'),
            ]],
        ]]],
    },
    'post/tags': {
        title: __('Post Tags', 'pds-blocks'),
        description: __('The tags of the current post as buttons: a Taxonomies block limited to the current post.', 'pds-blocks'),
        blocks: [['phenix/group', {style: {pdt: 20}, typography: {}, metadata: {name: __('Post Tags', 'pds-blocks')}, className: 'divider-t'}, [
            ['phenix/text', {type: 'headline', tagName: 'h3', content: __('Tags Keywords', 'pds-blocks'), typography: {size: 'fs-15'}, style: {mb: 10}}],
            ['phenix/taxonomies', {query: {taxonomy: 'post_tag', current_post: true}, template_part: ''}, [
                ['phenix/group', {isFlexbox: true}, [
                    ['phenix/card', {}, [
                        ['phenix/button', {label: '', type: 'btn', size: 'tiny', isLink: true, className: 'gray mb-5 me-5', url: '#', ...bind({label: 'name', url: 'link'})}],
                    ]],
                ]],
            ]],
        ]]],
    },
    'post/thumbnail': {
        title: __('Post Thumbnail', 'pds-blocks'),
        description: __('The featured image of the current post, 4:3, as a Media Element.', 'pds-blocks'),
        blocks: [['phenix/media-element', {setting: {type: 'image', size: '4x3'}, style: {support: ['enable-radius', 'enable-margin'], radius: 'radius-lg', mb: 20}, metadata: {name: __('Post Thumbnail', 'pds-blocks')}, ...bind({src: 'image', alt: 'image_alt'})}]],
    },
};

//===> The Blocks of a Part (null for any other part) <===//
export const postPartBlocks = (partName) => POST_PARTS[partName] ? build(POST_PARTS[partName].blocks) : null;

//===> Inserter: one Group variation per part (a wrapper Group with the part's blocks; the thumbnail as a Group of one) <===//
export const registerPostPartVariations = () => Object.entries(POST_PARTS).forEach(([part, {title, description, blocks}]) => {
    const [name, attributes, inner] = blocks[0];
    registerBlockVariation('phenix/group', {
        name: `pds-${part.replace('/', '-')}`,
        title, description,
        category: 'phenix-blocks',
        scope: ['inserter'],
        keywords: ['post', 'single', 'dynamic'],
        attributes: name === 'phenix/group' ? attributes : {metadata: {name: title}},
        innerBlocks: name === 'phenix/group' ? inner : [[name, attributes]],
    });
});
