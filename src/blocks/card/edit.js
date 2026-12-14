/*
 * ===> Card Edit (PB-503): one card per item of the parent query block. Inside Users Query: the first user's card to edit
 * and the other users as previews (as User Template did); outside a query block: the card once, for the current post.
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
        ['phenix/text', bind({content: 'count'})],
    ]),
};

//===> The Query Type from the Parent's Context (Posts Query and Taxonomies add theirs in PB-504/PB-505) <===//
const queryType = (context = {}) => Object.prototype.hasOwnProperty.call(context, 'phenix/usersQuery') ? 'user' : 'post';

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

//===> The Editable Card (one user) <===//
function TemplateInnerBlocks({type}) {
    const innerBlocksProps = useInnerBlocksProps({className: 'pds-card-item'}, {template: TEMPLATES[type], templateLock: false});
    return <div {...innerBlocksProps} />;
}

//===> A Read-only Card for the Other Users; a Click Makes It the Editable One <===//
function UserPreview({blocks, userId, isHidden, setActiveUserId}) {
    const blockPreviewProps = useBlockPreview({blocks, props: {className: 'pds-card-item'}});
    const select = () => setActiveUserId(userId);
    return <div {...blockPreviewProps} tabIndex={0} role="button" onClick={select} onKeyPress={select} style={{display: isHidden ? 'none' : undefined}} />;
}
const MemoizedUserPreview = memo(UserPreview);

//====> Edit Mode <====//
export default function Edit({clientId, context}) {
    const type = queryType(context);
    const query = context['phenix/usersQuery'] || {};
    const templatePart = context['phenix/usersTemplatePart'] || '';
    const [activeUserId, setActiveUserId] = useState();

    //===> Users and the Card Blocks <===//
    const {users, blocks} = useSelect((select) => ({
        users: templatePart || type !== 'user' ? [] : select(coreStore).getUsers(restQuery(query)),
        blocks: select(blockEditorStore).getBlocks(clientId),
    }), [clientId, templatePart, JSON.stringify(query)]);

    //===> With a Card Template: the theme part per user from the server, with no wrapper (the Users Query wrapper is the grid) <===//
    const [partsHTML, setPartsHTML] = useState(null);
    useEffect(() => {
        if (!templatePart || type !== 'user') return;
        let current = true;
        setPartsHTML(null);
        apiFetch({path: addQueryArgs('/wp/v2/block-renderer/phenix/users-query', {context: 'edit', attributes: {query, template_part: templatePart}})})
            .then(response => current && setPartsHTML(response.rendered || ''))
            .catch(() => current && setPartsHTML(''));
        return () => { current = false; };
    }, [templatePart, JSON.stringify(query)]);

    //===> This Block's Wrapper Takes No Box, so the Cards Are the Grid Items <===//
    const blockProps = useBlockProps({style: {display: 'contents'}});

    //===> Outside a Query Block: the Card Once, for the Current Post <===//
    if (type !== 'user') return <div {...blockProps}><TemplateInnerBlocks type={type} /></div>;

    //===> Card Template Preview <===//
    if (templatePart) return (
        <div {...blockProps}>
            {partsHTML === null ? <Spinner /> : <div style={{display: 'contents'}} dangerouslySetInnerHTML={{__html: partsHTML}} />}
        </div>
    );

    //===> Loading <===//
    if (!users) return <div {...blockProps}><Spinner /></div>;

    //===> No Matching Users: Still Show the Card to Edit (the bindings show their field names) <===//
    const list = users.length ? users : [{id: 0}];
    const editableId = list.some(user => user.id === activeUserId) ? activeUserId : list[0].id;

    //===> Render <===//
    return (
        <div {...blockProps}>
            {list.map(user => (
                <BlockContextProvider key={user.id} value={{'phenix/userId': user.id}}>
                    {user.id === editableId ? <TemplateInnerBlocks type={type} /> : null}
                    <MemoizedUserPreview blocks={blocks} userId={user.id} setActiveUserId={setActiveUserId} isHidden={user.id === editableId} />
                </BlockContextProvider>
            ))}
            {!users.length ? <p className='fs-13 color-gray'>{__("No users match this query. The card shows field names until a user matches.", "pds-blocks")}</p> : null}
        </div>
    );
}
