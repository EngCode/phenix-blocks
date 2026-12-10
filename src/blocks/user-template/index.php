<?php
/**
 * Phenix Blocks
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== Block Render ====//
/**
 * User Template block (inside Users Query): its inner blocks once per user, with the user's ID
 * in the phenix/userId context for the phenix/user-data bindings source. When Users Query has a
 * Card Template, the theme template part is rendered per user instead (PB-125).
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return string
*/
function pds_user_template_render($attributes, $content, $block) {
    //===> Query and Card Template from Users Query <===//
    $query = $block->context['phenix/usersQuery'] ?? array();
    $template_part = pds_blocks_template_slug($block->context['phenix/usersTemplatePart'] ?? '');
    $users = get_users(pds_users_query_args($query));
    $markup = '';

    foreach ($users as $user) {
        //===> Theme Template Part per User <===//
        if ($template_part !== '') {
            ob_start();
            get_template_part('template-parts/'.$template_part, null, $user);
            $markup .= ob_get_clean();
            continue;
        }

        //===> The Inner Blocks per User (core/null renders the inner blocks only, as core's Post Template does) <===//
        $block_instance = $block->parsed_block;
        $block_instance['blockName'] = 'core/null';
        $markup .= (new WP_Block($block_instance, array('phenix/userId' => $user->ID)))->render(array('dynamic' => false));
    }

    return $markup;
}

//==== Block Bindings Source: User Data ====//
if (!function_exists('pds_user_data_binding')) :
    /**
     * Value of a user field for a block bound to phenix/user-data, for the user in the phenix/userId context.
     * Only public profile fields are offered; text is escaped, URLs are left to the HTML API that sets them.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string|null
    */
    function pds_user_data_binding($source_args, $block_instance, $attribute_name) {
        $user_id = (int) ($block_instance->context['phenix/userId'] ?? 0);
        $user = $user_id ? get_userdata($user_id) : false;
        if (!$user) return null;

        switch ($source_args['key'] ?? '') {
            case 'name':        return esc_html($user->display_name);
            case 'first_name':  return esc_html($user->first_name);
            case 'last_name':   return esc_html($user->last_name);
            case 'description': return wp_kses_post($user->description);
            case 'posts_count': return esc_html(number_format_i18n(count_user_posts($user->ID, 'post', true)));
            case 'avatar':      return (string) get_avatar_url($user->ID, array('size' => 256));
            case 'posts_url':   return get_author_posts_url($user->ID);
            case 'website':     return esc_url_raw($user->user_url);
        }
        return null;
    }

    /**
     * Register the phenix/user-data bindings source (WordPress 6.5+)
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return void
    */
    function pds_user_data_binding_register() {
        if (!function_exists('register_block_bindings_source')) return;
        register_block_bindings_source('phenix/user-data', array(
            'label'              => __('User Data', 'pds-blocks'),
            'get_value_callback' => 'pds_user_data_binding',
            'uses_context'       => array('phenix/userId'),
        ));
    }

    add_action('init', 'pds_user_data_binding_register');
endif;
