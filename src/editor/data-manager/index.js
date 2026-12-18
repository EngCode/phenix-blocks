/**======> Reference By Comment <======
 * ===> 01 - Imports and Sections
 * ===> 02 - Data Manager Window
 * ===> 03 - Sidebar
 * ===> 04 - Register
 *
 * Data Manager in the Site Editor (PB-547): a sidebar with the Data Manager sections; each opens the admin
 * Data Manager page (embed view, same forms and same save) in a full-screen window. Loaded for admins
 * (manage_options) in the Site Editor only, by pds_data_manager_editor_assets() in inc/pds-assets.php.
*/

/*====> 01 - Imports and Sections <====*/
import { __ } from '@wordpress/i18n';
import { registerPlugin } from '@wordpress/plugins';
import { PluginSidebar, PluginSidebarMoreMenuItem } from '@wordpress/editor';
import { PanelBody, Button, Modal } from '@wordpress/components';
import { useState, useRef, useEffect } from '@wordpress/element';
import { useDispatch } from '@wordpress/data';
import { store as noticesStore } from '@wordpress/notices';

//===> The Data Manager Tabs (slugs from admin/data-collection.php) <===//
const SECTIONS = [
    {slug: 'pds-types',       title: __('Post Types', 'pds-blocks'),     text: __('Create and edit post types.', 'pds-blocks')},
    {slug: 'pds-taxonomy',    title: __('Taxonomies', 'pds-blocks'),     text: __('Create and edit taxonomies.', 'pds-blocks')},
    {slug: 'pds-metabox',     title: __('Custom Fields', 'pds-blocks'),  text: __('Field groups for posts and terms.', 'pds-blocks')},
    {slug: 'pds-theme-parts', title: __('Theme Parts', 'pds-blocks'),    text: __('Options of Theme Part and Card blocks.', 'pds-blocks')},
    {slug: 'pds-locations',   title: __('Menu Locations', 'pds-blocks'), text: __('Navigation menu locations.', 'pds-blocks')},
];

const PAGE_URL = (window.PdsDataManager?.url || 'admin.php?page=pds-data-collection&pds-embed=1');

/*====> 02 - Data Manager Window <====*/
const DataManagerWindow = ({section, onClose}) => {
    const changed = useRef(false);

    //===> Messages From the Page (pds_data_manager_embed() posts them): a save, or Escape with no form open <===//
    //===> The Site Editor is isolated (Document-Isolation-Policy), so the page cannot be scripted from here <===//
    const frame = useRef(null);
    useEffect(() => {
        const on_message = (event) => {
            if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
            if (event.data?.source !== 'pds-data-manager') return;
            if (event.data.type === 'saved') changed.current = true;
            if (event.data.type === 'escape') onClose(changed.current);
        };
        window.addEventListener('message', on_message);
        return () => window.removeEventListener('message', on_message);
    }, [onClose]);

    return (<Modal className="pds-data-manager-window" title={__('Data Manager', 'pds-blocks')} onRequestClose={() => onClose(changed.current)} isFullScreen>
        <iframe title={__('Data Manager', 'pds-blocks')} src={`${PAGE_URL}#${section.slug}`} ref={frame} style={{width: '100%', height: '100%', border: 0, display: 'block'}} />
    </Modal>);
};

/*====> 03 - Sidebar <====*/
const DataManagerSidebar = () => {
    const [section, setSection] = useState(null);
    const { createInfoNotice } = useDispatch(noticesStore);

    //===> Closing After a Save: new post types, taxonomies and fields load with the editor <===//
    const on_close = (changed) => {
        setSection(null);
        if (!changed) return;
        createInfoNotice(__('Data Manager saved. Reload the editor to use new post types, taxonomies and fields here.', 'pds-blocks'), {
            type: 'snackbar',
            actions: [{label: __('Reload', 'pds-blocks'), onClick: () => window.location.reload()}],
        });
    };

    return (<>
        <PluginSidebarMoreMenuItem target="pds-data-manager" icon="database">{__('Data Manager', 'pds-blocks')}</PluginSidebarMoreMenuItem>
        <PluginSidebar name="pds-data-manager" title={__('Data Manager', 'pds-blocks')} icon="database">
            <PanelBody>
                <p className="pds-data-manager-intro">{__('The same Data Manager as Design System → Data Manager. Changes are saved for the whole site.', 'pds-blocks')}</p>
                {SECTIONS.map(item => <div key={item.slug} className="pds-data-manager-item" style={{marginBlockEnd: '12px'}}>
                    <Button variant="secondary" onClick={() => setSection(item)} style={{width: '100%', justifyContent: 'center'}}>{item.title}</Button>
                    <p style={{margin: '4px 0 0', fontSize: '12px', color: '#757575'}}>{item.text}</p>
                </div>)}
            </PanelBody>
        </PluginSidebar>
        {section ? <DataManagerWindow section={section} onClose={on_close} /> : null}
    </>);
};

/*====> 04 - Register <====*/
registerPlugin('pds-data-manager', {render: DataManagerSidebar, icon: 'database'});
