<?php
/**
 * Phenix Blocks: the phenix/data block bindings source (PB-500, Phase 4 "Dynamic values").
 * One source for post, user and term fields. The item comes from block context: a user in a Users
 * Query card (phenix/userId), a term (phenix/termId) or a post (postId); outside a loop, the current post.
 * Text, Media Element, Icon Element and Button can be bound; their bound values are put into the saved
 * HTML by pds_data_binding_render(), since none of their attributes is read from the HTML.
 * @since Phenix Blocks 2.0.0-alpha.2
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== The Bindable Attributes of each Phenix Block ====//
if (!function_exists('pds_data_binding_attributes')) :
    /**
     * Phenix blocks that can be bound and their bindable attributes.
     * src, alt and icon are not stored attributes: they stand for setting.src, the image alt and style.icon.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return array
    */
    function pds_data_binding_attributes() {
        return array(
            'phenix/text'          => array('content'),
            'phenix/media-element' => array('src', 'alt'),
            'phenix/icon-element'  => array('icon'),
            'phenix/button'        => array('label', 'url'),
            'phenix/map-location'  => array('address'),
        );
    }
endif;

//==== The Item of a Bound Block ====//
if (!function_exists('pds_data_binding_item')) :
    /**
     * The item type and ID a bound block reads from its context.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return array{0: string, 1: int}
    */
    function pds_data_binding_item($block_instance) {
        $context = $block_instance->context ?? array();
        if (!empty($context['phenix/userId'])) return array('user', (int) $context['phenix/userId']);
        if (!empty($context['phenix/termId'])) return array('term', (int) $context['phenix/termId']);
        if (!empty($context['postId'])) return array('post', (int) $context['postId']);
        return array('post', (int) get_the_ID());
    }
endif;

//==== Field Values ====//
if (!function_exists('pds_data_binding_value')) :
    /**
     * Value of a field for a block bound to phenix/data (the get_value_callback).
     * Addresses (src, url, icon): a number is read as an attachment ID; an empty icon takes the post's featured image;
     * an empty address keeps the saved value (null). Text (content, label, alt): an empty field keeps the saved text,
     * and shows the field's name as a placeholder when nothing is saved.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string|null
    */
    function pds_data_binding_value($source_args, $block_instance, $attribute_name) {
        list($type, $id) = pds_data_binding_item($block_instance);
        $key = isset($source_args['key']) ? sanitize_key($source_args['key']) : '';
        if ($key === '') return null;

        //===> Page Title (PB-527): the title of the page being viewed, whatever the item in context <===//
        if ($key === 'page_title') return pds_page_title();
        $value = $id ? pds_data_binding_field($type, $id, $key, $source_args, $block_instance, $attribute_name) : null;
        $value = is_null($value) ? '' : trim((string) $value);

        //===> Map Address (PB-183): plain text; an empty field keeps the saved address <===//
        if ($attribute_name === 'address') return $value === '' ? null : html_entity_decode(wp_strip_all_tags($value), ENT_QUOTES, 'UTF-8');

        //===> Addresses <===//
        if (in_array($attribute_name, array('src', 'url', 'icon'), true)) {
            if ($value !== '' && ctype_digit($value)) $value = (string) wp_get_attachment_url((int) $value);
            if ($value === '' && $attribute_name === 'icon' && $type === 'post' && $id) $value = (string) get_the_post_thumbnail_url($id, 'thumbnail');
            return $value === '' ? null : $value;
        }

        //===> Text: the saved text, else a placeholder <===//
        if (wp_strip_all_tags($value) !== '') return $value;
        $saved = $block_instance->parsed_block['attrs'][$attribute_name] ?? ($block_instance->block_type->attributes[$attribute_name]['default'] ?? '');
        if (is_string($saved) && trim(wp_strip_all_tags($saved)) !== '') return null;
        return esc_html(pds_data_binding_label($type, $key));
    }
endif;

//==== The Title of the Page Being Viewed ====//
if (!function_exists('pds_page_title')) :
    /**
     * The title Page Head printed (PB-527): the archive title on archives, the post or page title on single views,
     * else the document title. Filterable with pds_page_title.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_page_title() {
        if (is_archive() || is_category()) $title = wp_kses_post(get_the_archive_title());
        elseif (is_singular()) $title = wp_kses_post(get_the_title(get_queried_object_id()));
        else $title = esc_html(wp_get_document_title());
        return (string) apply_filters('pds_page_title', $title);
    }
endif;

//==== Field Names (placeholders) ====//
if (!function_exists('pds_data_binding_label')) :
    /**
     * The name of a field, shown in place of an empty value when the block has no saved text.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_data_binding_label($type, $key) {
        $labels = array(
            'title' => __('Title', 'pds-blocks'), 'excerpt' => __('Excerpt', 'pds-blocks'), 'date' => __('Date', 'pds-blocks'),
            'image_alt' => __('Featured Image Alt', 'pds-blocks'), 'author' => __('Author', 'pds-blocks'), 'terms' => __('Terms', 'pds-blocks'),
            'meta' => __('Meta Field', 'pds-blocks'), 'name' => $type === 'user' ? __('Display Name', 'pds-blocks') : __('Name', 'pds-blocks'),
            'first_name' => __('First Name', 'pds-blocks'), 'last_name' => __('Last Name', 'pds-blocks'),
            'description' => $type === 'user' ? __('Biography', 'pds-blocks') : __('Description', 'pds-blocks'),
            'posts_count' => __('Posts Count', 'pds-blocks'), 'count' => __('Count', 'pds-blocks'), 'page_title' => __('Page Title', 'pds-blocks'),
        );
        return $labels[$key] ?? $key;
    }
endif;

//==== Field Values by Item ====//
if (!function_exists('pds_data_binding_field')) :
    /**
     * A field of a post, user or term. Text is escaped; URLs are left to the code that sets them.
     * Post fields only for posts the visitor can see. null when the field or the item isn't available.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string|null
    */
    function pds_data_binding_field($type, $id, $key, $source_args, $block_instance, $attribute_name) {

        //===> Users: the same public fields as phenix/user-data <===//
        if ($type === 'user') {
            return function_exists('pds_user_data_binding') ? pds_user_data_binding(array('key' => $key), $block_instance, $attribute_name) : null;
        }

        //===> Terms <===//
        if ($type === 'term') {
            $term = get_term($id);
            if (!$term || is_wp_error($term)) return null;
            $taxonomy = get_taxonomy($term->taxonomy);
            if (!$taxonomy || !$taxonomy->public) return null;
            switch ($key) {
                case 'name':        return esc_html($term->name);
                case 'description': return wp_kses_post(term_description($term));
                case 'count':       return esc_html(number_format_i18n($term->count));
                case 'link':        $link = get_term_link($term); return is_wp_error($link) ? null : $link;
                case 'meta':        return pds_data_binding_meta('term', $term->term_id, $source_args);
            }
            return null;
        }

        //===> Posts: only those the visitor can see, and no fields of a password-protected post <===//
        $post = get_post($id);
        if (!$post) return null;
        if (!is_post_publicly_viewable($post) && !current_user_can('read_post', $post->ID)) return null;
        if (post_password_required($post)) return null;

        switch ($key) {
            case 'title':       return wp_kses_post(get_the_title($post));
            case 'excerpt':     return wp_kses_post(get_the_excerpt($post));
            case 'date':        return esc_html(get_the_date('', $post));
            case 'link':        return get_permalink($post);
            case 'image':       $url = get_the_post_thumbnail_url($post, 'large'); return $url ? $url : null;
            case 'image_alt':
                $image_id = get_post_thumbnail_id($post);
                return $image_id ? esc_html(get_post_meta($image_id, '_wp_attachment_image_alt', true)) : '';
            case 'author':      return esc_html(get_the_author_meta('display_name', $post->post_author));
            case 'author_link': return get_author_posts_url((int) $post->post_author);
            case 'terms':
                $taxonomy = isset($source_args['taxonomy']) ? sanitize_key($source_args['taxonomy']) : 'category';
                $terms = get_the_terms($post, $taxonomy);
                if (!$terms || is_wp_error($terms)) return '';
                return esc_html(implode(', ', wp_list_pluck($terms, 'name')));
            case 'share':       return pds_data_binding_share($source_args['network'] ?? 'facebook', get_permalink($post), get_the_title($post));
            case 'meta':        return pds_data_binding_meta('post', $post->ID, $source_args);
        }
        return null;
    }
endif;

//==== Share Links ====//
if (!function_exists('pds_data_binding_share')) :
    /**
     * The address of a post on a network's share page (Facebook, X, LinkedIn, WhatsApp, Telegram, email), for a
     * Button link bound to the Share Link field (PB-520). The same addresses as the editor's shareLink().
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string|null
    */
    function pds_data_binding_share($network, $link, $title) {
        $url = rawurlencode((string) $link);
        $text = rawurlencode(wp_strip_all_tags(html_entity_decode((string) $title, ENT_QUOTES, 'UTF-8')));
        $links = array(
            'facebook' => 'https://www.facebook.com/sharer/sharer.php?u=' . $url,
            'x'        => 'https://twitter.com/intent/tweet?url=' . $url . '&text=' . $text,
            'linkedin' => 'https://www.linkedin.com/sharing/share-offsite/?url=' . $url,
            'whatsapp' => 'https://wa.me/?text=' . $text . '%20' . $url,
            'telegram' => 'https://t.me/share/url?url=' . $url . '&text=' . $text,
            'email'    => 'mailto:?subject=' . $text . '&body=' . $url,
        );
        return $links[is_string($network) ? $network : ''] ?? null;
    }
endif;

//==== Meta Values ====//
if (!function_exists('pds_data_binding_meta')) :
    /**
     * A post or term meta value. Protected keys (starting with "_") are never read, and only scalar values are shown.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string|null
    */
    function pds_data_binding_meta($object_type, $object_id, $source_args) {
        $meta_key = isset($source_args['meta']) ? (string) $source_args['meta'] : '';
        if ($meta_key === '' || is_protected_meta($meta_key, $object_type)) return null;
        $value = $object_type === 'term' ? get_term_meta($object_id, $meta_key, true) : get_post_meta($object_id, $meta_key, true);
        if (!is_scalar($value)) return null;
        return wp_kses_post((string) $value);
    }
endif;

//==== Register the Source and the Bindable Attributes ====//
if (!function_exists('pds_data_binding_register')) :
    /**
     * Register phenix/data and let the Phenix content blocks be bound (block_bindings_supported_attributes_{block}, WordPress 6.9+).
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return void
    */
    function pds_data_binding_register() {
        if (!function_exists('register_block_bindings_source')) return;

        register_block_bindings_source('phenix/data', array(
            'label'              => __('Phenix Data', 'pds-blocks'),
            'get_value_callback' => 'pds_data_binding_value',
            'uses_context'       => array('postId', 'postType', 'phenix/userId', 'phenix/termId'),
        ));

        foreach (pds_data_binding_attributes() as $block_name => $attributes) {
            add_filter("block_bindings_supported_attributes_{$block_name}", function ($supported) use ($attributes) {
                return array_values(array_unique(array_merge((array) $supported, $attributes)));
            });
        }
    }

    add_action('init', 'pds_data_binding_register');
endif;

//==== Put Bound Values into the Saved HTML ====//
if (!function_exists('pds_data_binding_render')) :
    /**
     * Core binds the values (WP_Block::process_block_bindings) but only writes attributes read from the HTML.
     * This writes the bound values of Phenix Text, Media Element, Icon Element and Button into their markup.
     * Blocks with no bindings are returned unchanged.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_data_binding_render($block_content, $parsed_block, $instance) {
        $name = $parsed_block['blockName'] ?? '';
        $map = pds_data_binding_attributes();
        $bindings = $parsed_block['attrs']['metadata']['bindings'] ?? null;
        if (!isset($map[$name]) || empty($bindings) || !is_array($bindings) || $block_content === '' || !($instance instanceof WP_Block)) return $block_content;

        //===> WordPress 6.8: core binds only its own blocks, so the phenix/data values are read here <===//
        $values = array();
        if (version_compare(get_bloginfo('version'), '6.9-alpha', '<')) {
            foreach ($map[$name] as $attribute) {
                $binding = $bindings[$attribute] ?? null;
                if (!is_array($binding) || ($binding['source'] ?? '') !== 'phenix/data') continue;
                $value = pds_data_binding_value((array) ($binding['args'] ?? array()), $instance, $attribute);
                if ($value !== null) $values[$attribute] = (string) $value;
            }
            if (empty($values)) return $block_content;
        }

        //===> The bound values core computed (attributes that changed, or the src/alt/icon ones) <===//
        foreach ($map[$name] as $attribute) {
            if (isset($values[$attribute])) continue;
            if (!isset($bindings[$attribute]) || !array_key_exists($attribute, $instance->attributes)) continue;
            $saved = $parsed_block['attrs'][$attribute] ?? null;
            if (in_array($attribute, array('src', 'alt', 'icon'), true) || $instance->attributes[$attribute] !== $saved) {
                $values[$attribute] = (string) $instance->attributes[$attribute];
            }
        }
        if (empty($values)) return $block_content;

        switch ($name) {
            case 'phenix/text':          return pds_data_binding_text($block_content, $parsed_block, $values);
            case 'phenix/button':        return pds_data_binding_button($block_content, $parsed_block, $values);
            case 'phenix/media-element': return pds_data_binding_media($block_content, $values);
            case 'phenix/icon-element':  return pds_data_binding_icon($block_content, $parsed_block, $values);
            case 'phenix/map-location':  return pds_data_binding_map($block_content, $values);
        }
        return $block_content;
    }

    add_filter('render_block', 'pds_data_binding_render', 10, 3);
endif;

//==== Replace an Element's Text ====//
if (!function_exists('pds_data_binding_replace_inner')) :
    /**
     * Replace what is inside an element that holds only text: from the end of its opening tag
     * (the $depth-th tag from the start) to its closing tag (the $depth-th closer from the end).
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_data_binding_replace_inner($html, $inner, $depth = 1) {
        $start = -1;
        for ($i = 0; $i < $depth; $i++) {
            $start = strpos($html, '>', $start + 1);
            if ($start === false) return $html;
        }
        $end = strlen($html);
        for ($i = 0; $i < $depth; $i++) {
            $end = strrpos(substr($html, 0, $end), '</');
            if ($end === false || $end <= $start) return $html;
        }
        return substr($html, 0, $start + 1) . $inner . substr($html, $end);
    }
endif;

//==== Text ====//
if (!function_exists('pds_data_binding_text')) :
    /**
     * Text: the content of the text element (inside the link wrapper when the block is a link). Lists are not bound.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_data_binding_text($html, $parsed_block, $values) {
        if (!isset($values['content'])) return $html;
        $type = $parsed_block['attrs']['type'] ?? '';
        if (strpos((string) $type, 'list') !== false) return $html;
        $is_link = !empty($parsed_block['attrs']['style']['isLink']);
        return pds_data_binding_replace_inner(trim($html), wp_kses_post($values['content']), $is_link ? 2 : 1);
    }
endif;

//==== Button ====//
if (!function_exists('pds_data_binding_button')) :
    /**
     * Button: the label (the title on square buttons) and the link address.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_data_binding_button($html, $parsed_block, $values) {
        $html = trim($html);
        $is_square = strpos((string) ($parsed_block['attrs']['type'] ?? ''), 'square') !== false;
        if (isset($values['label']) && !$is_square) $html = pds_data_binding_replace_inner($html, esc_html(html_entity_decode(wp_strip_all_tags($values['label']), ENT_QUOTES, 'UTF-8')));

        $tags = new WP_HTML_Tag_Processor($html);
        if ($tags->next_tag()) {
            if (isset($values['label']) && $is_square) $tags->set_attribute('title', html_entity_decode(wp_strip_all_tags($values['label']), ENT_QUOTES, 'UTF-8'));
            if (isset($values['url']) && $values['url'] !== '' && $tags->get_attribute('href') !== null) $tags->set_attribute('href', esc_url($values['url']));
        }
        return $tags->get_updated_html();
    }
endif;

//==== Media Element ====//
if (!function_exists('pds_data_binding_media')) :
    /**
     * Media Element: the image address (the img, and data-src on the element when it has one) and the image alt.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_data_binding_media($html, $values) {
        $src = isset($values['src']) && $values['src'] !== '' ? esc_url($values['src']) : '';
        $tags = new WP_HTML_Tag_Processor($html);
        if ($tags->next_tag() && $src !== '' && $tags->get_attribute('data-src') !== null) $tags->set_attribute('data-src', $src);
        if ($tags->next_tag(array('class_name' => 'px-media-img'))) {
            if ($src !== '') $tags->set_attribute('src', $src);
            if (isset($values['alt'])) $tags->set_attribute('alt', html_entity_decode(wp_strip_all_tags($values['alt']), ENT_QUOTES, 'UTF-8'));
        }
        return $tags->get_updated_html();
    }
endif;

//==== Icon Element ====//
if (!function_exists('pds_data_binding_icon')) :
    /**
     * Icon Element: icon classes replace the saved icon classes; an image address (an image icon from a meta field, or the
     * featured image) sets the image of a custom icon, or replaces a font icon with that image.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_data_binding_icon($html, $parsed_block, $values) {
        $icon = trim((string) ($values['icon'] ?? ''));
        if ($icon === '') return $html;
        $is_url = (bool) preg_match('#^(https?:)?//#i', $icon);
        $is_custom = ($parsed_block['attrs']['type'] ?? 'font') === 'custom';
        $tags = new WP_HTML_Tag_Processor($html);
        if ($is_custom) {
            if ($is_url && $tags->next_tag('img')) $tags->set_attribute('src', esc_url($icon));
            return $tags->get_updated_html();
        }
        if (!$tags->next_tag()) return $html;
        //===> The Saved Default Icon: fas since 2.0.0-alpha.2, far before <===//
        $saved = trim((string) ($parsed_block['attrs']['style']['icon'] ?? 'far fas fa-icons'));
        foreach (preg_split('/\s+/', $saved) as $class) if ($class !== '') $tags->remove_class($class);

        //===> An image in place of a font icon <===//
        if ($is_url) return pds_data_binding_replace_inner(trim($tags->get_updated_html()), '<img alt="" class="fluid" src="' . esc_url($icon) . '" />');
        foreach (preg_split('/\s+/', $icon) as $class) if ($class !== '') $tags->add_class(sanitize_html_class($class));
        return $tags->get_updated_html();
    }
endif;

//==== Map Location ====//
if (!function_exists('pds_data_binding_map')) :
    /**
     * Map Location: the address googleMap() shows (data-address).
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_data_binding_map($html, $values) {
        $tags = new WP_HTML_Tag_Processor($html);
        if (!empty($values['address']) && $tags->next_tag()) $tags->set_attribute('data-address', $values['address']);
        return $tags->get_updated_html();
    }
endif;

//==== Data Manager Fields for the Editor ====//
if (!function_exists('pds_data_binding_editor_fields')) :
    /**
     * Pass the Data Manager fields (name, label, type, post types, taxonomies) to the editor as window.pdsDataFields,
     * for the Dynamic Values meta key picker (PB-502). Repeater fields are left out: they hold no single value.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return void
    */
    function pds_data_binding_editor_fields() {
        $fields = array();
        foreach ((array) get_option('pds_metabox', array()) as $group) {
            $group = (array) $group;
            $datatype = (array) ($group['datatype'] ?? array());
            foreach ((array) ($group['fields'] ?? array()) as $field) {
                $field = (array) $field;
                if (empty($field['name']) || ($field['type'] ?? '') === 'repeater') continue;
                $fields[] = array(
                    'name'       => sanitize_key($field['name']),
                    'label'      => sanitize_text_field($field['label'] ?? $field['name']),
                    'type'       => sanitize_key($field['type'] ?? 'text'),
                    'post_types' => in_array('post_types', $datatype, true) ? array_map('sanitize_key', (array) ($group['post_types'] ?? array())) : array(),
                    'taxonomies' => in_array('taxonomies', $datatype, true) ? array_map('sanitize_key', (array) ($group['taxonomies'] ?? array())) : array(),
                );
            }
        }
        wp_add_inline_script('pds-blocks-logic', 'window.pdsDataFields = ' . wp_json_encode($fields) . ';', 'before');
    }

    add_action('enqueue_block_editor_assets', 'pds_data_binding_editor_fields');
endif;
