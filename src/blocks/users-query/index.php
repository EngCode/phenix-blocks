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

//==== Block Render ====//
/**
 * Users Query block. Since 2.0.0-alpha.2 the block is saved by the editor (its wrapper and the User Template
 * block inside it), so the saved content is returned as it is. Blocks saved before that have no content:
 * they render here as before, one theme template part per user (PB-125).
 * @since Phenix Blocks 1.0
 * @return string
*/
function px_users_query_render($block_attributes, $content) {
    //===> Saved by the Editor: the wrapper and the users from User Template <===//
    if (trim((string) $content) !== '') return $content;

    //===> Older Blocks: Start Collecting Data <===//
    $markup = '';ob_start();

    //===> Define Attributes <===//
    $slider_attrs = "";
    $grid_classes = "";

    //===> Render Options <===//
    $renderedProps = pds_blocks_options_render($block_attributes, $slider_attrs, $grid_classes);

    //===> Get Rendered Attributes <===//
    $slider_attrs = $renderedProps["slider_attrs"];
    $grid_classes = $renderedProps["grid_classes"];

    //===> Users and the Card Template (older blocks default to the _placeholder part) <===//
    $users = get_users(pds_users_query_args($block_attributes['query'] ?? array()));
    $template_part = pds_blocks_template_slug(($block_attributes['template_part'] ?? '') ?: '_placeholder');
    $has_wrapper = !empty($block_attributes['isFlexbox']) || !empty($block_attributes['flexbox']['slider']);

    //===> Grid Wrapper <===//
    if ($has_wrapper) { echo '<div class="'.esc_attr($grid_classes).'" '.$slider_attrs.'>'; }

    //===> Loop Through Users <===//
    foreach ($users as $user) :
        get_template_part("template-parts/".$template_part, null, $user);
    endforeach;

    //===> End Grid Wrapper <===//
    if ($has_wrapper) { echo '</div>'; }

    //===> Stop Collecting Data <===//
    $markup .= ob_get_clean();
    return $markup;
}
