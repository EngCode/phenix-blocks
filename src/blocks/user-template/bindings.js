/*
 * ===> User Data Block Bindings Source (phenix/user-data), editor side.
 * The front end reads the values in PHP (pds_user_data_binding()); the editor shows the
 * user in the phenix/userId context, or the field's name when it can't read that user.
*/

//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {store as coreStore} from '@wordpress/core-data';
import {registerBlockBindingsSource, getBlockBindingsSource} from '@wordpress/blocks';

//===> Fields: key, label and the value from a REST user record (view context) <===//
export const USER_FIELDS = [
    {key: 'name',        label: __('Display Name', 'pds-blocks'), value: (user) => user.name},
    {key: 'first_name',  label: __('First Name', 'pds-blocks')},
    {key: 'last_name',   label: __('Last Name', 'pds-blocks')},
    {key: 'description', label: __('Biography', 'pds-blocks'),    value: (user) => user.description},
    {key: 'avatar',      label: __('Avatar URL', 'pds-blocks'),   value: (user) => user.avatar_urls?.['96']},
    {key: 'posts_url',   label: __('Posts Page URL', 'pds-blocks'), value: (user) => user.link},
    {key: 'website',     label: __('Website', 'pds-blocks'),      value: (user) => user.url},
    {key: 'posts_count', label: __('Posts Count', 'pds-blocks')},
];

//===> Register the Source (WordPress 6.7+), once: other blocks import USER_FIELDS from here <===//
if (typeof registerBlockBindingsSource === 'function' && !getBlockBindingsSource?.('phenix/user-data')?.getValues) {
    registerBlockBindingsSource({
        name: 'phenix/user-data',
        label: __('User Data', 'pds-blocks'),
        usesContext: ['phenix/userId'],

        //===> Values for the Editor <===//
        getValues({select, context, bindings}) {
            const userId = context?.['phenix/userId'];
            const user = userId ? select(coreStore).getEntityRecord('root', 'user', userId) : null;
            const values = {};

            Object.entries(bindings).forEach(([attribute, binding]) => {
                const field = USER_FIELDS.find(item => item.key === binding?.args?.key);
                const value = user && field?.value ? field.value(user) : '';
                values[attribute] = value || (field ? field.label : binding?.args?.key);
            });

            return values;
        },

        //===> Fields in the Block's Attributes Panel, inside a User Template only <===//
        getFieldsList({context}) {
            if (!context || !Object.prototype.hasOwnProperty.call(context, 'phenix/userId')) return [];
            return USER_FIELDS.map(field => ({label: field.label, type: 'string', args: {key: field.key}}));
        },

        //===> The Values Come from the User's Profile <===//
        canUserEditValue: () => false,
    });
}
