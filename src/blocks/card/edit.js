/*
 * ===> Card Edit (PB-503): one card per item of the parent query block. Inside Users Query or Posts Query (PB-504): the first
 * item's card to edit and the other items as previews (as User Template did); outside a query block: the card once, for
 * the current post.
*/

//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useSelect} from '@wordpress/data';
import {memo, useState, useEffect} from '@wordpress/element';
import {store as coreStore} from '@wordpress/core-data';
import apiFetch from '@wordpress/api-fetch';
import {addQueryArgs} from '@wordpress/url';
import {Spinner} from '@wordpress/components';
import {BlockContextProvider, useBlockProps, useInnerBlocksProps, store as blockEditorStore, __experimentalUseBlockPreview as useBlockPreview} from '@wordpress/block-editor';

//===> Starting Cards by Query Type: a Grid Column (the grid item) holding a Group (the card content wrapper) with Phenix blocks
// bound to Phenix Data. Only an empty Card starts from one; saved cards keep their blocks (PB-503) <===//
const bind = (fields) => ({metadata: {bindings: Object.fromEntries(Object.entries(fields).map(([attribute, key]) => [attribute, {source: 'phenix/data', args: {key}}]))}});
const card = (blocks) => [['phenix/column', {}, [['phenix/group', {}, blocks]]]];
const TEMPLATES = {
    user: card([
        ['phenix/media-element', {setting: {type: 'image'}, style: {width_size: 'w-100', height_size: 'h-100', support: ['enable-radius', 'enable-margin'], radius: 'radius-circle', mb: 15}, ...bind({src: 'avatar', alt: 'name'})}],
        ['phenix/text', {type: 'headline', tagName: 'h3', ...bind({content: 'name'})}],
        ['phenix/text', bind({content: 'description'})],
    ]),
    post: card([
        ['phenix/media-element', bind({src: 'image', alt: 'image_alt'})],
        ['phenix/text', {type: 'headline', tagName: 'h3', ...bind({content: 'title'})}],
        ['phenix/text', bind({content: 'excerpt'})],
        ['phenix/button', {label: __('Read More', 'pds-blocks'), isLink: true, ...bind({url: 'link'})}],
    ]),
    term: card([
        ['phenix/text', {type: 'headline', tagName: 'h3', ...bind({content: 'name'})}],
        ['phenix/text', bind({content: 'description'})],
        ['phenix/button', {label: __('View All', 'pds-blocks'), isLink: true, ...bind({url: 'link'})}],
    ]),
};

//===> The Query Type from the Parent's Context: users, posts (a Posts Query's), terms (a Taxonomies block's), or none (the
// current post) <===//
const hasContext = (context, key) => Object.prototype.hasOwnProperty.call(context || {}, key);
const queryType = (context = {}) => hasContext(context, 'phenix/usersQuery') ? 'user' : hasContext(context, 'phenix/postsQuery') ? 'posts'
    : hasContext(context, 'phenix/taxonomiesQuery') ? 'terms' : 'post';
const CONTEXT_KEYS = {user: ['phenix/usersQuery', 'phenix/usersTemplatePart'], posts: ['phenix/postsQuery', 'phenix/postsTemplatePart'], terms: ['phenix/taxonomiesQuery', 'phenix/taxonomiesTemplatePart']};
const RENDERERS = {user: 'users-query', posts: 'query', terms: 'taxonomies'};

//===> REST Arguments from the Block Query (the editor preview; the front end uses pds_users_query_args()) <===//
const REST_ORDERBY = {ID: 'id', login: 'slug', email: 'email', url: 'url', registered: 'registered_date', display_name: 'name'};
const restQuery = (query = {}) => {
    const args = {per_page: Math.min(parseInt(query.number) || 10, 100), _fields: 'id,name,description,avatar_urls,link,url'};
    if (query.role?.length) args.roles = Array.isArray(query.role) ? query.role : [query.role];
    if (REST_ORDERBY[query.orderby]) args.orderby = REST_ORDERBY[query.orderby];
    if (query.order) args.order = `${query.order}`.toLowerCase();
    if (query.has_published_posts) args.has_published_posts = true;
    return args;
};

//===> REST Arguments for a Posts Query Preview: its post type (the first one; "post" for the main query), order and count.
// Taxonomy filters and search are applied on the front end only <===//
const POSTS_ORDERBY = {ID: 'id', date: 'date', modified: 'modified', title: 'title', name: 'slug', author: 'author', parent: 'parent'};
const postsQuery = (query = {}) => {
    const types = (Array.isArray(query.post_type) ? query.post_type : [query.post_type]).filter(type => type && type !== 'default' && type !== 'none');
    const args = {per_page: Math.min(parseInt(query.per_page) || 5, 100), status: 'publish'};
    if (POSTS_ORDERBY[query.orderby]) args.orderby = POSTS_ORDERBY[query.orderby];
    if (query.order) args.order = `${query.order}`.toLowerCase();
    return {postType: types[0] || 'post', args};
};

//===> REST Arguments for a Taxonomies Preview: the order, count, empty terms and top level as get_terms() reads them <===//
const TERMS_ORDERBY = {name: 'name', slug: 'slug', term_group: 'term_group', term_id: 'id', id: 'id', description: 'description', count: 'count'};
const termsQuery = (query = {}, postId = 0) => {
    const args = {per_page: Math.min(parseInt(query.number) || 100, 100), hide_empty: !!query.hide_empty};
    if (query.current_post) args.post = postId || -1; //===> Current Post (PB-520): the terms of the post in context <===//
    if (!query.withTerms) args.parent = 0;
    if (TERMS_ORDERBY[query.orderby]) args.orderby = TERMS_ORDERBY[query.orderby];
    if (query.order) args.order = `${query.order}`.toLowerCase();
    return {taxonomy: typeof query.taxonomy === 'string' ? query.taxonomy : '', args};
};

//===> The Editable Card (one user) <===//
function TemplateInnerBlocks({type}) {
    const innerBlocksProps = useInnerBlocksProps({className: 'pds-card-item'}, {template: TEMPLATES[type], templateLock: false});
    return <div {...innerBlocksProps} />;
}

//===> A Read-only Card for the Other Users; a Click Makes It the Editable One <===//
function ItemPreview({blocks, itemId, isHidden, setActiveId}) {
    const blockPreviewProps = useBlockPreview({blocks, props: {className: 'pds-card-item'}});
    const select = () => setActiveId(itemId);
    return <div {...blockPreviewProps} tabIndex={0} role="button" onClick={select} onKeyPress={select} style={{display: isHidden ? 'none' : undefined}} />;
}
const MemoizedItemPreview = memo(ItemPreview);

//====> Edit Mode <====//
export default function Edit({clientId, context}) {
    const type = queryType(context);
    const isPosts = type === 'posts', isTerms = type === 'terms';
    const [queryKey, partKey] = CONTEXT_KEYS[type] || [];
    const query = (queryKey && context[queryKey]) || {};
    const templatePart = (partKey && context[partKey]) || '';
    const [activeId, setActiveId] = useState();

    //===> Users or Posts, and the Card Blocks <===//
    const posts = postsQuery(query), terms = termsQuery(query, context.postId);
    const {items, blocks} = useSelect((select) => ({
        items: templatePart || type === 'post' ? [] : isPosts ? select(coreStore).getEntityRecords('postType', posts.postType, posts.args)
            : isTerms ? (terms.taxonomy ? select(coreStore).getEntityRecords('taxonomy', terms.taxonomy, terms.args) : [])
            : select(coreStore).getUsers(restQuery(query)),
        blocks: select(blockEditorStore).getBlocks(clientId),
    }), [clientId, templatePart, type, JSON.stringify(query)]);

    //===> With a Card Template: the theme part per item from the server, with no wrapper (the Grid Row or the Users Query wrapper is the grid).
    // For posts, the Posts Query rendered with no inner blocks and no grid is the template parts alone <===//
    const [partsHTML, setPartsHTML] = useState(null);
    useEffect(() => {
        if (!templatePart || type === 'post') return;
        let current = true;
        setPartsHTML(null);
        apiFetch({path: addQueryArgs(`/wp/v2/block-renderer/phenix/${RENDERERS[type]}`, {context: 'edit', attributes: {query: isPosts ? {...query, pagination: false} : query, template_part: templatePart}})})
            .then(response => current && setPartsHTML(response.rendered || ''))
            .catch(() => current && setPartsHTML(''));
        return () => { current = false; };
    }, [templatePart, type, JSON.stringify(query)]);

    //===> This Block's Wrapper Takes No Box, so the Cards Are the Grid Items <===//
    const blockProps = useBlockProps({style: {display: 'contents'}});

    //===> Outside a Query Block: the Card Once, for the Current Post <===//
    if (type === 'post') return <div {...blockProps}><TemplateInnerBlocks type={type} /></div>;

    //===> Card Template Preview <===//
    if (templatePart) return (
        <div {...blockProps}>
            {partsHTML === null ? <Spinner /> : partsHTML.trim() ? <div style={{display: 'contents'}} dangerouslySetInnerHTML={{__html: partsHTML}} />
                : <p className='fs-13 color-gray'>{__("The Card Template printed nothing here: no item matches the query, or the theme has no such template part.", "pds-blocks")}</p>}
        </div>
    );

    //===> Loading <===//
    if (!items) return <div {...blockProps}><Spinner /></div>;

    //===> No Matching Items: Still Show the Card to Edit (the bindings show their field names) <===//
    const list = items.length ? items : [{id: 0}];
    const editableId = list.some(item => item.id === activeId) ? activeId : list[0].id;
    const itemContext = (item) => isPosts ? {postId: item.id || undefined, postType: posts.postType}
        : isTerms ? {'phenix/termId': item.id || undefined, 'phenix/taxonomy': terms.taxonomy} : {'phenix/userId': item.id};
    const templateType = isPosts ? 'post' : isTerms ? 'term' : type;

    //===> Render <===//
    return (
        <div {...blockProps}>
            {list.map(item => (
                <BlockContextProvider key={item.id} value={itemContext(item)}>
                    {item.id === editableId ? <TemplateInnerBlocks type={templateType} /> : null}
                    <MemoizedItemPreview blocks={blocks} itemId={item.id} setActiveId={setActiveId} isHidden={item.id === editableId} />
                </BlockContextProvider>
            ))}
            {!items.length ? <p className='fs-13 color-gray'>{isTerms ? __("No terms match this query. The card shows field names until a term matches.", "pds-blocks") : isPosts ? __("No posts match this query. The card shows field names until a post matches.", "pds-blocks") : __("No users match this query. The card shows field names until a user matches.", "pds-blocks")}</p> : null}
        </div>
    );
}
