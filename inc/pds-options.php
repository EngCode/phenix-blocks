<?php
/**
 * Plugin options: the pds_ names of options saved without a prefix before 1.9.1, and the cleaning of every saved value.
 * Loaded first, before anything reads an option.
 *
 * @package WordPress
 * @subpackage pds-blocks
 * @since Phenix Blocks 2.0.0-alpha.2
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//====> Old Option Names <====//
if (!function_exists('pds_option_renames')) :
    /**
     * Options saved without a prefix before 1.9.1, as old name => new name
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return array
    */
    function pds_option_renames() {
        return array(
            'menu_locations'   => 'pds_menu_locations',
            'block_patterns'   => 'pds_block_patterns',
            'users_roles'      => 'pds_users_roles',
            'theme_parts'      => 'pds_theme_parts',
            'countries_list'   => 'pds_countries_list',
            'theme_templates'  => 'pds_theme_templates',
            'templates_meta'   => 'pds_templates_meta',
            'head_cleaner'     => 'pds_head_cleaner',
            'wpc7_cleaner'     => 'pds_wpc7_cleaner',
            'newsletter_css'   => 'pds_newsletter_css',
            'jquery_remove'    => 'pds_jquery_remove',
            'blocks_optimizer' => 'pds_blocks_optimizer',
            'excerpt_length'   => 'pds_excerpt_length',
        );
    }
endif;

//====> New or Existing Site <====//
if (!function_exists('pds_site_ran_before')) :
    /**
     * Whether this site already ran Phenix Blocks (any version stored some of these options)
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return bool
    */
    function pds_site_ran_before() {
        foreach (array('pds_defaults_version', 'pds_types', 'pds_fonts', 'pds_icon_font') as $option) {
            if (get_option($option, null) !== null) return true;
        }
        return false;
    }
endif;

//====> Copy the Old Options Once <====//
if (!function_exists('pds_options_migrate')) :
    /**
     * Copy the values saved under the old names to the pds_ names, once per site and only on sites that already ran Phenix
     * Blocks. The old rows stay (a rollback still finds them) but are no longer autoloaded.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return void
    */
    function pds_options_migrate() {
        if (get_option('pds_options_prefixed')) return;

        //===> The old names are generic: on a site that never ran Phenix Blocks they belong to other code <===//
        if (pds_site_ran_before()) {
            $moved = array();
            foreach (pds_option_renames() as $old => $new) {
                $value = get_option($old, null);
                if ($value === null) continue;
                //===> add_option() leaves a value already saved under the new name alone <===//
                add_option($new, $value, '', $new === 'pds_block_patterns' ? false : null);
                $moved[$old] = false;
            }
            if ($moved && function_exists('wp_set_option_autoload_values')) wp_set_option_autoload_values($moved);

            //===> Requests can arrive together: when another one saved a new name first, add_option() writes nothing and this
            //     request still remembers the option as missing. Forget that, so it reads the saved value, and the default
            //     options (pds_blocks_default_values) do not overwrite it. <===//
            wp_cache_delete('notoptions', 'options');
            wp_cache_delete('alloptions', 'options');
        }

        update_option('pds_options_prefixed', '1', true);
    }

    pds_options_migrate();
endif;

//====> Defaults Only Existing Sites Keep <====//
if (!function_exists('pds_options_keep_defaults')) :
    /**
     * New sites start without the old sample data and settings (pds-defaults.json). A site that already ran Phenix Blocks and
     * never stored one of these options was using its old default: store that value (pds-defaults-existing.json) for it, on the
     * first load of a new version. A stored value is never changed.
     * In pds-defaults.json these options come before the ones pds_site_ran_before() reads, so a new site being set up by
     * another request at the same moment is never taken for an existing one.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return void
    */
    function pds_options_keep_defaults() {
        if (get_option('pds_defaults_version') === PDS_BLOCKS_VERSION || !pds_site_ran_before()) return;

        //===> Requests can arrive together: look in the database again before adding and after <===//
        wp_cache_delete('notoptions', 'options');
        wp_cache_delete('alloptions', 'options');
        $added = false;
        foreach ((array) json_decode((string) file_get_contents(PDS_BLOCKS_PATH . 'assets/json/pds-defaults-existing.json')) as $option => $value) {
            if (get_option($option, null) !== null) continue;
            add_option($option, $value, '', $option === 'pds_block_patterns' ? false : null);
            $added = true;
        }
        if (!$added) return;
        wp_cache_delete('notoptions', 'options');
        wp_cache_delete('alloptions', 'options');
    }

    pds_options_keep_defaults();
endif;

//====> Clean a Saved Value <====//
if (!function_exists('pds_clean_value')) :
    /**
     * Clean a value of any shape: text is stripped of tags, numbers and switches keep their type, lists are cleaned item by item
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return mixed
    */
    function pds_clean_value($value) {
        if ($value === null || is_bool($value) || is_int($value) || is_float($value)) return $value;
        if (is_object($value)) $value = get_object_vars($value);
        if (is_array($value)) {
            $clean = array();
            foreach ($value as $key => $item) { $clean[is_int($key) ? $key : sanitize_text_field($key)] = pds_clean_value($item); }
            return $clean;
        }
        //===> sanitize_textarea_field() drops %XX, which encoded (Arabic) slugs and URLs need <===//
        if (preg_match('/%[a-f0-9]{2}/i', (string) $value)) return trim(wp_strip_all_tags(wp_check_invalid_utf8((string) $value)));
        return sanitize_textarea_field((string) $value);
    }
endif;

if (!function_exists('pds_sanitize_option_value')) :
    /**
     * Clean the value of a plugin option before it is saved: the settings forms (register_setting) and the /options endpoint use it
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return mixed
    */
    function pds_sanitize_option_value($option, $value) {
        switch ($option) {
            case 'pds_custom_fonts':
                return pds_sanitize_custom_fonts($value);

            //===> A number of words, or empty for the default <===//
            case 'pds_excerpt_length':
                return $value === null || $value === '' ? '' : absint($value);

            //===> A font file name <===//
            case 'pds_icon_font':
                return is_string($value) ? sanitize_key($value) : '';

            //===> Font names are printed in the font CSS <===//
            case 'pds_fonts':
                $fonts = array();
                foreach ((array) $value as $key => $font) { $fonts[sanitize_key($key)] = pds_css_font_name($font); }
                return $fonts;

            //===> Loading screen: its Custom HTML keeps the tags a post may have <===//
            case 'pds_loading':
                $value = (array) $value;
                $clean = pds_clean_value($value);
                if (isset($value['code'])) $clean['code'] = trim(wp_kses_post((string) $value['code']));
                if (isset($value['image'])) $clean['image'] = esc_url_raw((string) $value['image']);
                return $clean;

            //===> Old Data Manager patterns: block markup, filtered unless the user may post any HTML <===//
            case 'pds_block_patterns':
                if (!is_array($value)) return array();
                $patterns = array();
                foreach ($value as $index => $pattern) {
                    $pattern = (array) $pattern;
                    $patterns[$index] = pds_clean_value($pattern);
                    if (isset($pattern['content'])) {
                        $content = (string) $pattern['content'];
                        $patterns[$index]['content'] = current_user_can('unfiltered_html') ? $content : wp_kses_post($content);
                    }
                }
                return $patterns;
        }

        return pds_clean_value($value);
    }
endif;

//====> Font Name for CSS <====//
if (!function_exists('pds_css_font_name')) :
    /**
     * A font name that is safe inside a style tag: letters, numbers, spaces, hyphens and underscores only
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_css_font_name($name) {
        return trim((string) preg_replace('/[^\p{L}\p{M}\p{N} _-]/u', '', is_scalar($name) ? (string) $name : ''));
    }
endif;
