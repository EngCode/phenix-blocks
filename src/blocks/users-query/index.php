<?php
/**
 * Phenix Blocks
 * @since Phenix WP 1.0
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== Query Arguments ====//
if (!function_exists('pds_users_query_args')) :
    /**
     * get_users() arguments from the block's query attribute, limited to the options the block offers.
     * Block attributes come from Contributors, so nothing else is passed to get_users().
     * Roles can be saved by slug or by role name (older blocks saved the name) and match any of them.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return array
    */
    function pds_users_query_args($query) {
        $query = is_array($query) ? $query : array();
        $args  = array('count_total' => false);

        //===> Roles: any of the selected roles <===//
        if (!empty($query['role'])) {
            $wanted = array_map('strval', (array) $query['role']);
            $roles  = array();
            foreach (wp_roles()->roles as $slug => $role) {
                if (in_array($slug, $wanted, true) || in_array($role['name'], $wanted, true)) $roles[] = $slug;
            }
            //===> Roles were picked but none exists on this site: show nobody, not everybody <===//
            $args['role__in'] = $roles ? $roles : array('pds-no-role');
        }

        //===> Order <===//
        $orderby = (string) ($query['orderby'] ?? '');
        if (in_array($orderby, array('ID', 'login', 'email', 'url', 'registered', 'display_name'), true)) $args['orderby'] = $orderby;
        $order = strtoupper((string) ($query['order'] ?? ''));
        if (in_array($order, array('ASC', 'DESC'), true)) $args['order'] = $order;

        //===> Max Items (empty: every matching user) <===//
        if (!empty($query['number']) && absint($query['number']) > 0) $args['number'] = absint($query['number']);

        //===> Only Users with Published Posts <===//
        if (!empty($query['has_published_posts'])) $args['has_published_posts'] = true;

        return $args;
    }
endif;

//==== Theme Template Part per User ====//
if (!function_exists('pds_users_query_parts')) :
    /**
     * The theme template part rendered once per user of the query, with no wrapper
     * (User Template with a Card Template, older blocks and the editor preview use it)
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_users_query_parts($query, $template_part) {
        $template_part = pds_blocks_template_slug($template_part);
        if ($template_part === '') return '';

        ob_start();
        foreach (get_users(pds_users_query_args($query)) as $user) {
            get_template_part('template-parts/'.$template_part, null, $user);
        }
        return ob_get_clean();
    }
endif;

//==== Block Render ====//
/**
 * Users Query block. Since 2.0.0-alpha.2 the editor saves the block (its wrapper with the classes from the
 * JavaScript renderer, and the User Template block inside it), so the saved content is returned as it is.
 * The PHP options renderer is not used. With no saved content (blocks saved before 2.0.0-alpha.2 and the
 * editor's Card Template preview) the card template is rendered per user, with no wrapper (PB-125).
 * @since Phenix Blocks 1.0
 * @return string
*/
function pds_users_query_render($block_attributes, $content) {
    //===> Saved by the Editor: the wrapper and the users from User Template <===//
    if (trim((string) $content) !== '') return $content;

    //===> No Saved Content: the Card Template per User (older blocks default to the _placeholder part) <===//
    return pds_users_query_parts($block_attributes['query'] ?? array(), ($block_attributes['template_part'] ?? '') ?: '_placeholder');
}
