<?php
/**
 * Phenix Blocks
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== Block Render ====//
/**
 * Card block (PB-503): the card of a query block. The query type comes from the context the parent provides:
 * inside Users Query its inner blocks are repeated per user with phenix/userId in context, or the theme Card
 * Template is used per user (as User Template did). Inside Posts Query the same per post (pds_posts_query_cards(),
 * PB-504), and inside Taxonomies per term (pds_taxonomies_cards(), PB-505).
 * Outside a query block the inner blocks render once, for the current post.
 * @since Phenix Blocks 2.0.0-alpha.2
 * @return string
*/
function pds_card_render($attributes, $content, $block) {
    //===> Users Query: per user, or the Card Template per user <===//
    if (array_key_exists('phenix/usersQuery', $block->context)) return pds_user_template_render($attributes, $content, $block);

    //===> Posts Query: per post, or the Card Template per post <===//
    if (array_key_exists('phenix/postsQuery', $block->context)) return pds_posts_query_cards($block);

    //===> Taxonomies: per term, or the Card Template per term <===//
    if (array_key_exists('phenix/taxonomiesQuery', $block->context)) return pds_taxonomies_cards($block);

    //===> No Query: the Card Once (bound blocks read the current post) <===//
    return $content;
}
