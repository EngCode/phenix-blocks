<?php
/**
 * Phenix Blocks Admin Controls
 * @since Phenix WP 1.0
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//====> Posts Type [Creation] <====//
if (!function_exists('pds_metabox_create')) :
    /**
     * Register new Custom Post Types
     * @since Phenix Blocks 1.0
     * @return void
    */

    //===> Field Options <===//
    if (!function_exists('pds_metabox_field_options')) :
        /**
         * Options of a select, multi-select, radio or checkbox field: an array value => label, or post_type:type1,type2 for published posts
         * @since Phenix Blocks 2.0.0
         * @return array
        */
        function pds_metabox_field_options($metabox) {
            $options = array();
            if (!isset($metabox["options"])) return $options;

            //===> Static Options: rows of value and label (the builder, PB-545), or an older value => label array <===//
            if (is_array($metabox["options"]) || is_object($metabox["options"])) {
                foreach ((array) $metabox["options"] as $key => $row) {
                    $row = is_object($row) ? (array) $row : $row;
                    if (is_array($row) && isset($row["value"])) {
                        $options[(string) $row["value"]] = (isset($row["label"]) && $row["label"] !== '') ? $row["label"] : $row["value"];
                    } else if (is_scalar($row)) {
                        $options[$key] = $row;
                    }
                }
                return $options;
            }

            //===> Dynamic options from post types <===//
            if (is_string($metabox["options"]) && strpos($metabox["options"], 'post_type:') === 0) {
                $post_types = array_map('trim', explode(',', str_replace('post_type:', '', $metabox["options"])));
                $posts = get_posts(array(
                    'post_type' => $post_types,
                    'posts_per_page' => -1,
                    'post_status' => 'publish',
                    'orderby' => 'title',
                    'order' => 'ASC'
                ));
                $options[''] = '-- Select Item --';
                foreach ($posts as $post) {
                    $post_type_label = get_post_type_object($post->post_type)->labels->singular_name;
                    $options[$post->ID] = $post->post_title . ' (' . $post_type_label . ')';
                }
            }

            return $options;
        }
    endif;

    //===> Fields Saved as "Nothing" When Left Empty <===//
    if (!function_exists('pds_metabox_clears_when_empty')) :
        /**
         * Field types that send nothing when empty (unchecked, nothing chosen), so their meta is deleted on save
         * @since Phenix Blocks 2.0.0
         * @return bool
        */
        function pds_metabox_clears_when_empty($type) {
            return in_array($type, array("option-switch", "option-checkbox", "option-radio", "multi-select"), true);
        }
    endif;

    //===> One Field: label, control and help text (PB-545: also inside repeater rows, with the row's input name) <===//
    if (!function_exists('pds_metabox_field_html')) :
        /**
         * Markup of one custom field with every value escaped; $name is the input name, $value its value
         * @since Phenix Blocks 2.0.0-alpha.2
         * @return string
        */
        function pds_metabox_field_html($field, $name, $value, $has_value = true, $depth = 0) {
            //===> Field Data <===//
            $field = (array) $field;
            $type  = $field["type"] ?? "text";
            $label = $field["label"] ?? ($field["name"] ?? '');
            if (!$has_value && isset($field["default"]) && $field["default"] !== '') $value = $field["default"];

            //===> Builder Settings: help text, placeholder, required and width <===//
            $is_required = !empty($field["required"]);
            $placeholder = isset($field["placeholder"]) && $field["placeholder"] !== '' ? ' placeholder="'.esc_attr($field["placeholder"]).'"' : '';
            $required    = $is_required ? ' required aria-required="true"' : '';
            $help_html   = !empty($field["help"]) ? '<p class="pds-field-help">'.esc_html($field["help"]).'</p>' : '';
            $width_class = array('half' => ' is-half', 'third' => ' is-third')[$field["width"] ?? ''] ?? '';
            $label_html  = '<label class="fs-14 mb-5">'.esc_html($label).($is_required ? ' <span class="pds-field-required" aria-hidden="true">*</span>' : '').'</label>';
            $input_class = "form-control radius-sm fs-13 mb-20 tx-nowrap";
            $scalar      = is_scalar($value) ? (string) $value : '';
            $field_html  = '';

            //===> Textarea <===//
            if ($type === "textarea") {
                $field_html = $label_html.'<textarea name="'.esc_attr($name).'" class="form-control radius-sm fs-13 mb-20"'.$placeholder.$required.'>'.esc_textarea($scalar).'</textarea>';
            }

            //===> Media File: the file name, a button for the media library and the URL in a hidden input <===//
            else if ($type === "media-file") {
                $field_html  = $label_html.'<div class="col-auto px-custom-uploader flexbox flow-nowrap align-between border-1 border-solid border-alpha-10 bg-white radius-sm pds-15 align-center-y mb-20">';
                $field_html .= '<span class="input-value tx-nowrap">'.esc_html($scalar !== '' ? basename($scalar) : __("No file", "pds-blocks")).'</span>';
                $field_html .= '<button type="button" class="uploader-btn btn gray small radius-sm radius-end" onClick="PxWpUploader(event)">'.esc_html($scalar !== '' ? __("Replace", "pds-blocks") : __("Choose", "pds-blocks")).'</button>';
                $field_html .= '<input type="hidden" name="'.esc_attr($name).'" class="uploader-input" value="'.esc_attr($scalar).'" />';
                $field_html .= '</div>';
            }

            //===> Repeater: rows of sub-fields, nested repeaters included <===//
            else if ($type === "repeater") {
                $field_html = $label_html.pds_metabox_repeater_html($field, $name, $value, $depth);
            }

            //===> Select and Multi-Select: name[] and multiple, the saved value is an array <===//
            else if ($type === "select" || $type === "multi-select") {
                $is_multiple = $type === "multi-select";
                $selected_values = $is_multiple ? array_map('strval', (array) ($value ?: array())) : array();
                $field_html = $label_html.'<select name="'.esc_attr($name).($is_multiple ? '[]" multiple="multiple' : '').'" class="'.$input_class.'"'.$required.'>';
                foreach (pds_metabox_field_options($field) as $option_value => $option_label) {
                    if ($is_multiple && $option_value === '') continue;
                    $is_selected = $is_multiple ? in_array((string) $option_value, $selected_values, true) : $scalar === (string) $option_value;
                    $field_html .= '<option value="'.esc_attr($option_value).'" '.($is_selected ? 'selected="selected"' : '').'>'.esc_html($option_label).'</option>';
                }
                $field_html .= '</select>';
            }

            //===> Radio Buttons: one input per option (Yes / No when the field has no options) <===//
            else if ($type === "option-radio") {
                $options = pds_metabox_field_options($field);
                if (empty($options)) $options = array('yes' => __("Yes", "pds-blocks"), 'no' => __("No", "pds-blocks"));
                $field_html = $label_html.'<div class="pds-choices mb-20">';
                foreach ($options as $option_value => $option_label) {
                    if ($option_value === '') continue;
                    $checked = ($scalar === (string) $option_value) ? 'checked' : '';
                    $field_html .= '<label class="pds-choice"><input type="radio" name="'.esc_attr($name).'" value="'.esc_attr($option_value).'" '.$checked.$required.' /> <span>'.esc_html($option_label).'</span></label>';
                }
                $field_html .= '</div>';
            }

            //===> Checkboxes: one per option (saved as an array), or a single yes/no checkbox without options <===//
            else if ($type === "option-checkbox") {
                $options = pds_metabox_field_options($field);
                if (empty($options)) {
                    $checked = ($value === 'yes' || $value === true) ? 'checked' : '';
                    $field_html = '<label class="pds-choice mb-20"><input type="checkbox" name="'.esc_attr($name).'" value="yes" '.$checked.' /> <span>'.esc_html($label).'</span></label>';
                } else {
                    $checked_values = array_map('strval', (array) ($value ?: array()));
                    $field_html = $label_html.'<div class="pds-choices mb-20">';
                    foreach ($options as $option_value => $option_label) {
                        if ($option_value === '') continue;
                        $checked = in_array((string) $option_value, $checked_values, true) ? 'checked' : '';
                        $field_html .= '<label class="pds-choice"><input type="checkbox" name="'.esc_attr($name).'[]" value="'.esc_attr($option_value).'" '.$checked.' /> <span>'.esc_html($option_label).'</span></label>';
                    }
                    $field_html .= '</div>';
                }
            }

            //===> Switch <===//
            else if ($type === "option-switch") {
                $checked = ($value === 'yes' || $value === true) ? 'checked' : '';
                $field_html  = '<label class="small option-control flexbox flow-reverse align-center-y align-between fs-14 weight-medium" data-type="switch">';
                $field_html .= '<input type="checkbox" name="'.esc_attr($name).'" value="yes" '.$checked.' class="'.$input_class.'" /><span class="switch"></span>';
                $field_html .= '<span>'.esc_html($label).'</span>';
                $field_html .= '</label>';
            }

            //===> Inputs: text, number, email, url, date, time, color <===//
            else {
                $field_html = $label_html.'<input type="'.esc_attr($type).'" name="'.esc_attr($name).'" value="'.esc_attr($scalar).'" class="'.$input_class.'"'.$placeholder.$required.' />';
            }

            return '<div class="col col-12 '.esc_attr($type).'-field'.$width_class.'">'.$field_html.$help_html.'</div>';
        }
    endif;

    //===> Repeater: saved rows, a <template> row for new ones and nested repeaters (PB-545) <===//
    if (!function_exists('pds_metabox_repeater_html')) :
        /**
         * Rows of a repeater field; a new row is the template with its __rowN__ token replaced by a number (admin/fields.js)
         * @since Phenix Blocks 2.0.0-alpha.2
         * @return string
        */
        function pds_metabox_repeater_html($field, $name, $rows, $depth = 0) {
            //===> Rows and Sub-Fields <===//
            $sub_fields = array_map(function ($sub) { return (array) $sub; }, (array) ($field["sub_fields"] ?? array()));
            //===> Rows stored as a serialized string: arrays only, objects are never rebuilt <===//
            if (is_string($rows) && is_serialized($rows)) $rows = unserialize(trim($rows), array('allowed_classes' => false)); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.serialize_unserialize -- no classes allowed
            $rows  = is_array($rows) ? array_values(array_filter($rows, 'is_array')) : array();
            $token = '__row'.(int) $depth.'__';

            //===> One Row: its sub-fields named name[row][key] <===//
            $row_html = function ($index, $row) use ($sub_fields, $name, $depth) {
                $html = '<div class="pds-repeater-row"><div class="pds-repeater-fields">';
                foreach ($sub_fields as $sub) {
                    if (empty($sub["name"])) continue;
                    $has  = array_key_exists($sub["name"], $row);
                    $html .= pds_metabox_field_html($sub, $name.'['.$index.']['.$sub["name"].']', $has ? $row[$sub["name"]] : '', $has, $depth + 1);
                }
                $html .= '</div><button type="button" class="pds-repeater-remove" title="'.esc_attr__("Remove row", "pds-blocks").'" aria-label="'.esc_attr__("Remove row", "pds-blocks").'"><span aria-hidden="true">&times;</span></button></div>';
                return $html;
            };

            //===> Output: a marker so an empty repeater is saved as empty, the rows, the template and the add button <===//
            $html  = '<div class="pds-repeater" data-token="'.esc_attr($token).'" data-next="'.count($rows).'">';
            if ($depth === 0) $html .= '<input type="hidden" name="'.esc_attr($name).'_pds_rows" value="1" />';
            $html .= '<div class="pds-repeater-rows">';
            foreach ($rows as $index => $row) $html .= $row_html($index, $row);
            $html .= '</div>';
            $html .= '<template class="pds-repeater-template">'.$row_html($token, array()).'</template>';
            $html .= '<button type="button" class="pds-repeater-add btn small light radius-sm pxi-plus">'.esc_html__("Add Row", "pds-blocks").'</button>';
            $html .= '</div>';
            return $html;
        }
    endif;

    //===> Create Fields <===//
    if (!function_exists('pds_metabox_fields_create')) :
        /**
         * Custom-field markup of one meta box group for a post or a term, with every value escaped
         * @since Phenix Blocks 1.0
         * @return string
        */
        function pds_metabox_fields_create($metabox_group, $term) {
            $output = '';
            foreach ($metabox_group["fields"] as $field) {
                $field = (array) $field;
                if (empty($field["name"])) continue;

                //===> Current Value: the field's default until a value is saved <===//
                if ($term && isset($term->term_id)) {
                    $has_value = metadata_exists('term', $term->term_id, $field["name"]);
                    $value     = $has_value ? get_term_meta($term->term_id, $field["name"], true) : '';
                } else {
                    $has_value = get_the_ID() && metadata_exists('post', get_the_ID(), $field["name"]);
                    $value     = $has_value ? get_post_meta(get_the_ID(), $field["name"], true) : '';
                }

                $output .= pds_metabox_field_html($field, $field["name"], $value, $has_value);
            }

            //===> .pds-ui.pds-fields: styled by pds-admin.css, so admin screens need no Phenix CSS <===//
            return '<div class="pds-ui pds-fields">'.$output.'</div>';
        };
    endif;

    //===> Clean a Field Value Before Saving (post and term meta) <===//
    if (!function_exists('pds_metabox_clean_value')) :
        /**
         * Sanitise a posted custom-field value by its field type
         * @since Phenix Blocks 2.0.0
         * @return mixed
        */
        function pds_metabox_clean_value($type, $raw_value) {
            if (is_array($raw_value)) return array_map('sanitize_text_field', $raw_value);
            switch ($type) {
                case "textarea":
                case "editor":   return sanitize_textarea_field($raw_value);
                case "number":   return $raw_value === '' ? '' : (is_numeric($raw_value) ? $raw_value : 0);
                case "url":      return esc_url_raw($raw_value);
                case "email":    return sanitize_email($raw_value);
                case "color":    return (string) sanitize_hex_color($raw_value);
                case "checkbox":
                case "switch":   return $raw_value === "on" ? "on" : "";
                default:         return sanitize_text_field($raw_value);
            }
        }
    endif;

    //===> Clean Repeater Rows: each row keeps its sub-fields (nested repeaters included), empty rows are dropped <===//
    if (!function_exists('pds_metabox_clean_rows')) :
        /**
         * Sanitise posted repeater rows by their sub-field types
         * @since Phenix Blocks 2.0.0-alpha.2
         * @return array
        */
        function pds_metabox_clean_rows($sub_fields, $rows, $depth = 0) {
            if (!is_array($rows) || $depth > 5) return array();
            $clean = array();
            foreach ($rows as $row) {
                if (!is_array($row)) continue;
                $item   = array();
                $filled = false;
                foreach ((array) $sub_fields as $sub) {
                    $sub  = (array) $sub;
                    $key  = $sub["name"] ?? '';
                    $type = $sub["type"] ?? 'text';
                    if ($key === '') continue;
                    if ($type === 'repeater') $value = pds_metabox_clean_rows($sub["sub_fields"] ?? array(), $row[$key] ?? array(), $depth + 1);
                    else $value = isset($row[$key]) ? pds_metabox_clean_value($type, $row[$key]) : '';
                    if ($value !== '' && $value !== array() && $value !== null) $filled = true;
                    $item[$key] = $value;
                }
                if ($filled) $clean[] = $item;
            }
            return $clean;
        }
    endif;

    //===> Save One Field From the Posted Form: update, delete or leave it (posts and terms) <===//
    if (!function_exists('pds_metabox_save_field')) :
        /**
         * Save a posted custom field as post or term meta ($meta_type is post or term)
         * @since Phenix Blocks 2.0.0-alpha.2
         * @return void
        */
        function pds_metabox_save_field($meta_type, $object_id, $field) {
            // phpcs:disable WordPress.Security.NonceVerification.Missing, WordPress.Security.ValidatedSanitizedInput -- the callers verify the group nonce and capability; values go through pds_metabox_clean_value()/pds_metabox_clean_rows(), and stay slashed because update_metadata() unslashes them
            $field = (array) $field;
            $name  = $field["name"] ?? '';
            $type  = $field["type"] ?? 'text';
            if ($name === '') return;

            //===> Repeater: the rows, or nothing when the form had the repeater and no rows <===//
            if ($type === "repeater") {
                if (!isset($_POST[$name]) && !isset($_POST[$name.'_pds_rows'])) return;
                $rows = pds_metabox_clean_rows($field["sub_fields"] ?? array(), $_POST[$name] ?? array());
                if ($rows) update_metadata($meta_type, $object_id, $name, $rows);
                else delete_metadata($meta_type, $object_id, $name);
                return;
            }

            //===> Other Fields <===//
            if (isset($_POST[$name])) {
                update_metadata($meta_type, $object_id, $name, pds_metabox_clean_value($type, $_POST[$name]));
            } else if (pds_metabox_clears_when_empty($type)) {
                //===> Unchecked switch or checkbox, no radio or multi-select choice: a field with a default keeps an empty value <===//
                if (isset($field["default"]) && $field["default"] !== '') update_metadata($meta_type, $object_id, $name, '');
                else delete_metadata($meta_type, $object_id, $name);
            }
            // phpcs:enable
        }
    endif;

    //===> REST Schema of One Field (PB-546): strings, arrays of strings for multiple choices, repeaters as arrays of objects <===//
    if (!function_exists('pds_metabox_rest_schema')) :
        /**
         * The REST schema of a custom field, by its type; repeater rows follow their sub-fields
         * @since Phenix Blocks 2.0.0-alpha.2
         * @return array
        */
        function pds_metabox_rest_schema($field, $depth = 0) {
            $field = (array) $field;
            $type  = $field["type"] ?? 'text';

            //===> Repeater: an array of rows, each row an object of its sub-fields <===//
            if ($type === 'repeater') {
                $properties = array();
                if ($depth < 5) foreach ((array) ($field["sub_fields"] ?? array()) as $sub) {
                    $sub = (array) $sub;
                    if (!empty($sub["name"])) $properties[$sub["name"]] = pds_metabox_rest_schema($sub, $depth + 1);
                }
                return array('type' => 'array', 'items' => array('type' => 'object', 'properties' => $properties, 'additionalProperties' => false));
            }

            //===> Multiple Choices: multi-select, and checkboxes with options (a single checkbox saves "yes") <===//
            if ($type === 'multi-select' || ($type === 'option-checkbox' && !empty($field["options"]))) {
                return array('type' => 'array', 'items' => array('type' => 'string'));
            }

            //===> Everything Else Is Saved as Text (numbers too, an empty number stays "") <===//
            return array('type' => 'string');
        }
    endif;

    //===> Clean a Value Written Through the REST API (and any update of the meta), by the field's type <===//
    if (!function_exists('pds_metabox_rest_clean')) :
        /**
         * Sanitise a custom field value: repeater rows by their sub-fields, other values by pds_metabox_clean_value()
         * @since Phenix Blocks 2.0.0-alpha.2
         * @return mixed
        */
        function pds_metabox_rest_clean($field, $value) {
            $field = (array) $field;
            $type  = $field["type"] ?? 'text';
            if ($type === 'repeater') return pds_metabox_clean_rows($field["sub_fields"] ?? array(), is_array($value) ? $value : array());
            if (is_array($value)) return array_values(array_map('sanitize_text_field', array_filter($value, 'is_scalar')));
            return pds_metabox_clean_value($type, is_scalar($value) ? (string) $value : '');
        }
    endif;

    //===> Register a Group's Fields in the REST API (PB-546): post and term meta, editable by who can edit the post or term <===//
    if (!function_exists('pds_metabox_rest_register')) :
        /**
         * register_post_meta() / register_term_meta() for each field of a group; keys starting with _ stay private
         * @since Phenix Blocks 2.0.0-alpha.2
         * @return void
        */
        function pds_metabox_rest_register($metabox_group) {
            $metabox_group = (array) $metabox_group;
            $datatype      = (array) ($metabox_group["datatype"] ?? array("post_types"));

            foreach ((array) ($metabox_group["fields"] ?? array()) as $field) {
                $field = (array) $field;
                $name  = $field["name"] ?? '';
                if (!is_string($name) || $name === '' || $name[0] === '_') continue;

                //===> Shared Arguments <===//
                $schema = pds_metabox_rest_schema($field);
                $args   = array(
                    'type'              => $schema['type'],
                    'single'            => true,
                    'description'       => sanitize_text_field($field["label"] ?? $name),
                    'show_in_rest'      => array('schema' => $schema),
                    'sanitize_callback' => function ($value) use ($field) { return pds_metabox_rest_clean($field, $value); },
                );

                //===> Post Types: meta shows in REST only where the post type supports custom-fields <===//
                if (in_array("post_types", $datatype, true)) foreach ((array) ($metabox_group["post_types"] ?? array()) as $post_type) {
                    if (!is_string($post_type) || !post_type_exists($post_type)) continue;
                    if (!post_type_supports($post_type, 'custom-fields')) add_post_type_support($post_type, 'custom-fields');
                    register_post_meta($post_type, $name, $args + array('auth_callback' => function ($allowed, $meta_key, $object_id) { return current_user_can('edit_post', $object_id); }));
                }

                //===> Taxonomies <===//
                if (in_array("taxonomies", $datatype, true)) foreach ((array) ($metabox_group["taxonomies"] ?? array()) as $taxonomy) {
                    if (!is_string($taxonomy) || !taxonomy_exists($taxonomy)) continue;
                    register_term_meta($taxonomy, $name, $args + array('auth_callback' => function ($allowed, $meta_key, $object_id) { return current_user_can('edit_term', $object_id); }));
                }
            }
        }
    endif;

    //===> Create Metaboxes <===//
    /**
     * Add meta boxes (post screens) and term fields (taxonomy screens) for a list of field groups, with their save handlers
     * @since Phenix Blocks 1.0
     * @return void
    */
    function pds_metabox_create ($metaboxes) {
        //===> for Each Metabox as Group <===//
        foreach($metaboxes as $metabox_group) {
            //===> Check for Data: switched-off groups and groups without fields are skipped <===//
            $metabox_group = (array) $metabox_group;
            if (isset($metabox_group["enable"]) && !filter_var($metabox_group["enable"], FILTER_VALIDATE_BOOLEAN)) continue;
            if (empty($metabox_group["name"]) || empty($metabox_group["fields"])) continue;
            $metabox_group["datatype"]   = (array) ($metabox_group["datatype"] ?? array("post_types"));
            $metabox_group["post_types"] = (array) ($metabox_group["post_types"] ?? array());
            $metabox_group["taxonomies"] = (array) ($metabox_group["taxonomies"] ?? array());

            //===> Fields in the REST API, after the post types and taxonomies are registered (PB-546) <===//
            add_action('init', function () use ($metabox_group) { pds_metabox_rest_register($metabox_group); }, 99);

            //===> Register Post Types Metaboxes <===//
            if (in_array("post_types", $metabox_group["datatype"])) {
                //===> Register the Metaboxes Group <===//
                add_action('add_meta_boxes', function() use ($metabox_group) {
                    foreach ($metabox_group["post_types"] as $post_type) {
                        //===> Get Position <===//
                        $position = isset($metabox_group["position"]) ? $metabox_group["position"] : 'side';

                        //====> Display Metaboxes <=====//
                        add_meta_box($metabox_group["name"], $metabox_group["label"], function() use ($metabox_group) {
                            //===> Create Nonce Field <===//
                            wp_nonce_field(basename(__FILE__), $metabox_group["name"] . '_nonce');
                            //===> Create Fields <===//
                            echo pds_metabox_fields_create($metabox_group, false); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- field markup built by pds_metabox_fields_create(), escaped where it prints values
                        }, $post_type, $position, 'high', 0);
                    }
                });

                //====> Save Metaboxes <=====//
                add_action('save_post', function ($post_id) use ($metabox_group) {
                    //===> Check Points <===//
                    if (!current_user_can('edit_post', $post_id)) return $post_id;
                    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return $post_id;
                    if (!isset($_POST[$metabox_group["name"] . '_nonce'])) return $post_id;
                    if (!wp_verify_nonce(sanitize_text_field(wp_unslash($_POST[$metabox_group["name"] . '_nonce'])), basename(__FILE__))) return $post_id;

                    //===> Save Fields <===//
                    foreach ($metabox_group["fields"] as $field) pds_metabox_save_field('post', $post_id, $field);
                });
            } 

            //===> Register Taxonomies Metaboxes <===//
            if (in_array("taxonomies", $metabox_group["datatype"])) {
                foreach ($metabox_group["taxonomies"] as $taxonomy) {
                    //====> Display Metaboxes in Edit Mode  <=====//
                    add_action($taxonomy . '_edit_form_fields', function($term) use ($metabox_group) {
                        //===> Create Nonce Field <===//
                        wp_nonce_field(basename(__FILE__), $metabox_group["name"] . '_nonce');
                        //===> Create Fields <===//
                        echo '<tr class="form-field term-group-wrap"><th scope="row"><label for="custom_field">' . esc_html($metabox_group["label"]) . '</label></th>';
                        echo '<td>'. pds_metabox_fields_create($metabox_group, $term) . '</td></tr>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- field markup built by pds_metabox_fields_create(), escaped where it prints values
                    });
        
                    //====> Display Metaboxes in Creating Mode<=====//
                    add_action($taxonomy . '_add_form_fields', function($term) use ($metabox_group) {
                        //===> Create Nonce Field <===//
                        wp_nonce_field(basename(__FILE__), $metabox_group["name"] . '_nonce');
                        //===> Create Fields <===//
                        echo '<div class="form-field fluid ">';
                            echo pds_metabox_fields_create($metabox_group, $term); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- field markup built by pds_metabox_fields_create(), escaped where it prints values
                        echo '</div>';
                    });
        
                    //====> Save Metaboxes in Edit Mode <=====//
                    add_action('edited_' . $taxonomy, function ($term_id) use ($metabox_group) {
                        //===> Check Points <===//
                        if (!current_user_can('edit_term', $term_id)) return $term_id;
                        if (!isset($_POST[$metabox_group["name"] . '_nonce'])) return $term_id;
                        if (!wp_verify_nonce(sanitize_text_field(wp_unslash($_POST[$metabox_group["name"] . '_nonce'])), basename(__FILE__))) return $term_id;
        
                        //===> Save Fields <===//
                        foreach ($metabox_group["fields"] as $field) pds_metabox_save_field('term', $term_id, $field);
                    });

                    //====> Save Metaboxes in Creating Mode <=====//
                    add_action('created_' . $taxonomy, function ($term_id) use ($metabox_group) {
                        //===> Check Points <===//
                        if (!current_user_can('edit_term', $term_id)) return $term_id;
                        if (!isset($_POST[$metabox_group["name"] . '_nonce'])) return $term_id;
                        if (!wp_verify_nonce(sanitize_text_field(wp_unslash($_POST[$metabox_group["name"] . '_nonce'])), basename(__FILE__))) return $term_id;
        
                        //===> Save Fields <===//
                        foreach ($metabox_group["fields"] as $field) pds_metabox_save_field('term', $term_id, $field);
                    });
                }
            }
        };
    }
endif;