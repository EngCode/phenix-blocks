//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useSelect} from '@wordpress/data';
import {memo, useState, useEffect} from '@wordpress/element';
import {store as coreStore} from '@wordpress/core-data';
import apiFetch from '@wordpress/api-fetch';
import {addQueryArgs} from '@wordpress/url';
import {Spinner} from '@wordpress/components';
import {BlockContextProvider, useBlockProps, useInnerBlocksProps, store as blockEditorStore, __experimentalUseBlockPreview as useBlockPreview} from '@wordpress/block-editor';

//===> Starting Card: a Grid Column (the grid item) holding a Group (the card content wrapper) with the avatar, name and biography bound to User Data <===//
//===> Only new blocks start from it; saved cards keep their blocks (PB-500) <===//
const bind = (fields) => ({metadata: {bindings: Object.fromEntries(Object.entries(fields).map(([attribute, key]) => [attribute, {source: 'phenix/user-data', args: {key}}]))}});
const TEMPLATE = [
    ['phenix/column', {}, [
        ['phenix/group', {}, [
            ['core/image', {...bind({url: 'avatar', alt: 'name'}), width: '96px', height: '96px', scale: 'cover'}],
            ['core/heading', {level: 3, ...bind({content: 'name'})}],
            ['core/paragraph', bind({content: 'description'})],
        ]],
    ]],
];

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
function TemplateInnerBlocks() {
    const innerBlocksProps = useInnerBlocksProps({className: 'pds-user-template-item'}, {template: TEMPLATE, templateLock: false});
    return <div {...innerBlocksProps} />;
}

//===> A Read-only Card for the Other Users; a Click Makes It the Editable One <===//
function UserPreview({blocks, userId, isHidden, setActiveUserId}) {
    const blockPreviewProps = useBlockPreview({blocks, props: {className: 'pds-user-template-item'}});
    const select = () => setActiveUserId(userId);
    return <div {...blockPreviewProps} tabIndex={0} role="button" onClick={select} onKeyPress={select} style={{display: isHidden ? 'none' : undefined}} />;
}
const MemoizedUserPreview = memo(UserPreview);

//====> Edit Mode <====//
export default function Edit({clientId, context}) {
    const query = context['phenix/usersQuery'] || {};
    const templatePart = context['phenix/usersTemplatePart'] || '';
    const [activeUserId, setActiveUserId] = useState();

    //===> Users and the Card Blocks <===//
    const {users, blocks} = useSelect((select) => ({
        users: templatePart ? [] : select(coreStore).getUsers(restQuery(query)),
        blocks: select(blockEditorStore).getBlocks(clientId),
    }), [clientId, templatePart, JSON.stringify(query)]);

    //===> With a Card Template: the theme part per user from the server, with no wrapper (the Users Query wrapper is the grid) <===//
    const [partsHTML, setPartsHTML] = useState(null);
    useEffect(() => {
        if (!templatePart) return;
        let current = true;
        setPartsHTML(null);
        apiFetch({path: addQueryArgs('/wp/v2/block-renderer/phenix/users-query', {context: 'edit', attributes: {query, template_part: templatePart}})})
            .then(response => current && setPartsHTML(response.rendered || ''))
            .catch(() => current && setPartsHTML(''));
        return () => { current = false; };
    }, [templatePart, JSON.stringify(query)]);

    //===> This Block's Wrapper Takes No Box, so the Cards Are the Grid Items <===//
    const blockProps = useBlockProps({style: {display: 'contents'}});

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
                    {user.id === editableId ? <TemplateInnerBlocks /> : null}
                    <MemoizedUserPreview blocks={blocks} userId={user.id} setActiveUserId={setActiveUserId} isHidden={user.id === editableId} />
                </BlockContextProvider>
            ))}
            {!users.length ? <p className='fs-13 color-gray'>{__("No users match this query. The card shows field names until a user matches.", "pds-blocks")}</p> : null}
        </div>
    );
}
