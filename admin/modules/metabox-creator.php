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

    //===> Create Fields <===//
    if (!function_exists('pds_metabox_fields_create')) :
        /**
         * Custom-field markup of one meta box group for a post or a term, with every value escaped
         * @since Phenix Blocks 1.0
         * @return string
        */
        function pds_metabox_fields_create($metabox_group, $term) {
            //===> Output <===//
            $output = '';

            //===> Create Fields <===//
            foreach($metabox_group["fields"] as $metabox) {
                //===> Define Value and Metabox name <===//
                $current_value;
                $metabox = (array) $metabox;

                //===> Get Current Value: the field's default until a value is saved <===//
                if ($term && isset($term->term_id)) {
                    $has_value     = metadata_exists('term', $term->term_id, $metabox["name"]);
                    $current_value = get_term_meta($term->term_id, $metabox["name"], true);
                } else {
                    $has_value     = get_the_ID() && metadata_exists('post', get_the_ID(), $metabox["name"]);
                    $current_value = $has_value ? get_post_meta(get_the_ID(), $metabox["name"], true) : '';
                }
                if (!$has_value && isset($metabox["default"]) && $metabox["default"] !== '') $current_value = $metabox["default"];

                //===> Builder Settings (PB-545): help text, placeholder, required and width <===//
                $is_required = !empty($metabox["required"]);
                $placeholder = isset($metabox["placeholder"]) && $metabox["placeholder"] !== '' ? ' placeholder="'.esc_attr($metabox["placeholder"]).'"' : '';
                $required    = $is_required ? ' required aria-required="true"' : '';
                $help_html   = !empty($metabox["help"]) ? '<p class="pds-field-help">'.esc_html($metabox["help"]).'</p>' : '';
                $width_class = array('half' => ' is-half', 'third' => ' is-third')[$metabox["width"] ?? ''] ?? '';

                //===> Type Check Points <===//
                $type_checkpoints = array(
                    "isMedia"    => $metabox["type"] === "media-file",
                    "isSelect"   => $metabox["type"] === "select" || $metabox["type"] === "multi-select",
                    "isTextarea" => $metabox["type"] === "textarea",
                    "isRadio"    => $metabox["type"] === "option-radio",
                    "isSwitch"   => $metabox["type"] === "option-switch",
                    "isCheckbox" => $metabox["type"] === "option-checkbox",
                    "isRepeater" => $metabox["type"] === "repeater",
                );

                //===> Create Field Label <===//
                $label_html = '<label class="fs-14 mb-5">' . esc_html($metabox["label"]) . ($is_required ? ' <span class="pds-field-required" aria-hidden="true">*</span>' : '') . '</label>';
                $input_classes = "form-control radius-sm fs-13 mb-20 tx-nowrap";
                $textarea_classes = "form-control radius-sm fs-13 mb-20";
                $field_html = '';

                //===> for Textarea Type <===//
                if ($type_checkpoints["isTextarea"]) {
                    $field_html = $label_html;
                    $field_html .= '<textarea name="'.esc_attr($metabox["name"]).'" class="'.$textarea_classes.'"'.$placeholder.$required.'>'.esc_textarea((string) $current_value).'</textarea>';
                }

                //===> for Media Uploader Type <===//
                else if ($type_checkpoints["isMedia"]) {
                    //===> Get the File Name and Type <===//
                    $file_name = basename($current_value);
                    // $file_type = (array) wp_check_filetype($file_name);
                    //===> Check Types <===//
                    // if (strpos($file_type['type'], 'image') !== false) {$file_type = 'image';}
                    // if (strpos($file_type['type'], 'video') !== false) {$file_type = 'video';}
                    // if (strpos($file_type['type'], 'audio') !== false) {$file_type = 'audio';}
                    //===> Generate Output <===//
                    $field_html =  '<label class="fs-14 mb-5">'.esc_html($metabox["label"]).'</label>';
                    $field_html .= '<div class="col-auto px-custom-uploader flexbox flow-nowrap align-between border-1 border-solid border-alpha-10 bg-white radius-sm pds-15 align-center-y mb-20">';
                        $field_html .=  '<span class="input-value tx-nowrap">'.esc_html($file_name).'</span>';
                        $field_html .=  '<button type="button" class="uploader-btn btn gray small radius-sm radius-end" onClick="PxWpUploader(event)">'.__("Replace", "pds-blocks").'</button>';
                        $field_html .=  '<input type="hidden" name="'.esc_attr($metabox["name"]).'" class="uploader-input" value="'.esc_attr((string) $current_value).'" />';
                    $field_html .= '</div>';
                }

                //===> for Repeater Type <===//
                else if ($type_checkpoints["isRepeater"]) {
                    $field_html = $label_html;
                    $field_html .= '<div class="px-form-repeater" data-fields-key="'.esc_attr($metabox["name"]).'">';
                    $field_html .= '<div class="px-repeater-items pdx-15 pdt-15 border-1 border-solid border-alpha-10 radius-sm">';

                    //===> Get existing repeater data <===//
                    $repeater_data = maybe_unserialize($current_value);
                    if (!is_array($repeater_data)) $repeater_data = array();

                    //===> Create the first row (template row) <===//
                    $field_html .= '<div class="px-form-repeater-fields flexbox flow-nowrap align-stretch mb-10" data-item-key="0">';
                    
                    //===> Create sub-fields <===//
                    if (isset($metabox["sub_fields"]) && is_array($metabox["sub_fields"])) {
                        foreach ($metabox["sub_fields"] as $sub_field) {
                            $sub_field = (array) $sub_field;
                            $sub_value = isset($repeater_data[0][$sub_field["name"]]) ? esc_attr($repeater_data[0][$sub_field["name"]]) : '';
                            
                            $field_html .= '<div class="px-repeater-sub-field flex-1 mx-5">';
                            $field_html .= '<label class="fs-12 mb-5 weight-bold">'.esc_html($sub_field["label"]).'</label>';
                            
                            //===> Handle different sub-field types <===//
                            if ($sub_field["type"] === "select" && isset($sub_field["options"])) {
                                $field_html .= '<select name="'.esc_attr($sub_field["name"]).'" class="form-control radius-sm fs-12">';
                                foreach ($sub_field["options"] as $option_value => $option_label) {
                                    $selected = ($sub_value === $option_value) ? 'selected="selected"' : '';
                                    $field_html .= '<option value="'.esc_attr($option_value).'" '.$selected.'>'.esc_html($option_label).'</option>';
                                }
                                $field_html .= '</select>';
                            } else if ($sub_field["type"] === "textarea") {
                                $field_html .= '<textarea name="'.esc_attr($sub_field["name"]).'" class="form-control radius-sm fs-12" rows="2">'.$sub_value.'</textarea>';
                            } else {
                                $field_html .= '<input type="'.esc_attr($sub_field["type"]).'" name="'.esc_attr($sub_field["name"]).'" value="'.$sub_value.'" class="form-control radius-sm fs-12" />';
                            }
                            $field_html .= '</div>';
                        }
                    }
                    
                    $field_html .= '</div>'; // End first row

                    //===> Create additional existing rows <===//
                    if (!empty($repeater_data)) {
                        for ($i = 1; $i < count($repeater_data); $i++) {
                            $row_data = $repeater_data[$i];
                            
                            $field_html .= '<div class="px-form-repeater-fields flexbox flow-nowrap align-stretch mb-10 pd-10 border-1 border-solid border-alpha-10 radius-sm" data-item-key="'.$i.'">';
                            
                            //===> Create sub-fields for this row <===//
                            if (isset($metabox["sub_fields"]) && is_array($metabox["sub_fields"])) {
                                foreach ($metabox["sub_fields"] as $sub_field) {
                                    $sub_field = (array) $sub_field;
                                    $sub_value = isset($row_data[$sub_field["name"]]) ? esc_attr($row_data[$sub_field["name"]]) : '';
                                    $sub_field_name = $metabox["name"].'['.$i.']['.$sub_field["name"].']';
                                    
                                    $field_html .= '<div class="px-repeater-sub-field flex-1 mx-5">';
                                    $field_html .= '<label class="fs-12 mb-5 weight-bold">'.esc_html($sub_field["label"]).'</label>';
                                    
                                    //===> Handle different sub-field types <===//
                                    if ($sub_field["type"] === "select" && isset($sub_field["options"])) {
                                        $field_html .= '<select name="'.esc_attr($sub_field_name).'" class="form-control radius-sm fs-12">';
                                        foreach ($sub_field["options"] as $option_value => $option_label) {
                                            $selected = ($sub_value === $option_value) ? 'selected="selected"' : '';
                                            $field_html .= '<option value="'.esc_attr($option_value).'" '.$selected.'>'.esc_html($option_label).'</option>';
                                        }
                                        $field_html .= '</select>';
                                    } else if ($sub_field["type"] === "textarea") {
                                        $field_html .= '<textarea name="'.esc_attr($sub_field_name).'" class="form-control radius-sm fs-12" rows="2">'.$sub_value.'</textarea>';
                                    } else {
                                        $field_html .= '<input type="'.esc_attr($sub_field["type"]).'" name="'.esc_attr($sub_field_name).'" value="'.$sub_value.'" class="form-control radius-sm fs-12" />';
                                    }
                                    $field_html .= '</div>';
                                }
                            }
                            
                            //===> Add remove button for existing rows <===//
                            $field_html .= '<div class="px-repeater-actions align-self-end mx-5">';
                            $field_html .= '<button type="button" class="btn danger square mb-15 tiny radius-sm px-repeater-remove pxi-line-solid" title="'.__("Remove", "pds-blocks").'"></button>';
                            $field_html .= '</div>';
                            $field_html .= '</div>';
                        }
                    }

                    $field_html .= '</div>'; // End px-repeater-items

                    //===> Add new row button <===//
                    $field_html .= '<button type="button" class="btn btn-icon primary small radius-sm mt-10 px-repeater-add pxi-plus">';
                    $field_html .= ' '.__("Add New", "pds-blocks");
                    $field_html .= '</button>';

                    $field_html .= '</div>'; // End px-form-repeater
                }

                //===> for Select and Multi-Select Types <===//
                else if ($type_checkpoints["isSelect"]) {
                    //===> Multi-Select: name[] and multiple, the saved value is an array <===//
                    $is_multiple = $metabox["type"] === "multi-select";
                    $selected_values = $is_multiple ? array_map('strval', (array) ($current_value ?: array())) : array();

                    $field_html = $label_html;
                    $field_html .= '<select name="'.esc_attr($metabox["name"]).($is_multiple ? '[]" multiple="multiple' : '').'" class="'.$input_classes.'"'.$required.'>';

                    //===> Generate select options <===//
                    foreach (pds_metabox_field_options($metabox) as $option_value => $option_label) {
                        if ($is_multiple && $option_value === '') continue;
                        $is_selected = $is_multiple ? in_array((string) $option_value, $selected_values, true) : $current_value == $option_value;
                        $field_html .= '<option value="'.esc_attr($option_value).'" '.($is_selected ? 'selected="selected"' : '').'>'.esc_html($option_label).'</option>';
                    }

                    $field_html .= '</select>';
                }

                //===> for Radio Buttons: one input per option (Yes / No when the field has no options) <===//
                else if ($type_checkpoints["isRadio"]) {
                    $options = pds_metabox_field_options($metabox);
                    if (empty($options)) $options = array('yes' => __("Yes", "pds-blocks"), 'no' => __("No", "pds-blocks"));

                    $field_html = $label_html.'<div class="pds-choices mb-20">';
                    foreach ($options as $option_value => $option_label) {
                        if ($option_value === '') continue;
                        $checked = ((string) $current_value === (string) $option_value) ? 'checked' : '';
                        $field_html .= '<label class="pds-choice"><input type="radio" name="'.esc_attr($metabox["name"]).'" value="'.esc_attr($option_value).'" '.$checked.$required.' /> <span>'.esc_html($option_label).'</span></label>';
                    }
                    $field_html .= '</div>';
                }

                //===> for Checkboxes: one per option (saved as an array), or a single yes/no checkbox without options <===//
                else if ($type_checkpoints["isCheckbox"]) {
                    $options = pds_metabox_field_options($metabox);

                    if (empty($options)) {
                        $checked = ($current_value === 'yes' || $current_value === true) ? 'checked' : '';
                        $field_html = '<label class="pds-choice mb-20"><input type="checkbox" name="'.esc_attr($metabox["name"]).'" value="yes" '.$checked.' /> <span>'.esc_html($metabox["label"]).'</span></label>';
                    } else {
                        $checked_values = array_map('strval', (array) ($current_value ?: array()));
                        $field_html = $label_html.'<div class="pds-choices mb-20">';
                        foreach ($options as $option_value => $option_label) {
                            if ($option_value === '') continue;
                            $checked = in_array((string) $option_value, $checked_values, true) ? 'checked' : '';
                            $field_html .= '<label class="pds-choice"><input type="checkbox" name="'.esc_attr($metabox["name"]).'[]" value="'.esc_attr($option_value).'" '.$checked.' /> <span>'.esc_html($option_label).'</span></label>';
                        }
                        $field_html .= '</div>';
                    }
                }

                //===> For Swutch Toggles <===//
                else if ($type_checkpoints["isSwitch"]) {
                    $checked = ($current_value === 'yes' || $current_value === true) ? 'checked' : '';
                    $field_html .= '<label class="small option-control flexbox flow-reverse align-center-y align-between fs-14 weight-medium" data-type="switch">';
                    $field_html .= '<input type="checkbox" name="'.esc_attr($metabox["name"]).'" value="yes" '.$checked.' class="'.$input_classes.'" /><span class="switch"></span>';
                    $field_html .= '<span>'.esc_html($metabox["label"]).'</span>';
                    $field_html .= '</label>';
                }

                //===> for Input Field Type <===//
                else {
                    $field_html = $label_html;
                    $field_html .= '<input type="'.esc_attr($metabox["type"]).'" name="'.esc_attr($metabox["name"]).'" value="'.esc_attr(is_scalar($current_value) ? (string) $current_value : '').'" class="'.$input_classes.'"'.$placeholder.$required.' />';
                }

                //===> Return Final HTML <===//
                $output .= '<div class="col col-12 '.esc_attr($metabox["type"]).'-field'.$width_class.'">'.$field_html.$help_html.'</div>';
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
                case "number":   return is_numeric($raw_value) ? $raw_value : 0;
                case "url":      return esc_url_raw($raw_value);
                case "email":    return sanitize_email($raw_value);
                case "color":    return sanitize_hex_color($raw_value);
                case "checkbox":
                case "switch":   return $raw_value === "on" ? "on" : "";
                default:         return sanitize_text_field($raw_value);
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
                            echo pds_metabox_fields_create($metabox_group, false);
                        }, $post_type, $position, 'high', 0);
                    }
                });

                //====> Save Metaboxes <=====//
                add_action('save_post', function ($post_id) use ($metabox_group) {
                    //===> Check Points <===//
                    if (!current_user_can('edit_post', $post_id)) return $post_id;
                    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return $post_id;
                    if (!isset($_POST[$metabox_group["name"] . '_nonce'])) return $post_id;
                    if (!wp_verify_nonce($_POST[$metabox_group["name"] . '_nonce'], basename(__FILE__))) return $post_id;

                    //===> Save Fields <===//
                    foreach($metabox_group["fields"] as $metabox) {
                        $metabox = (array) $metabox;
                        
                        //===> Handle repeater fields differently <===//
                        if ($metabox["type"] === "repeater") {
                            $repeater_data = array();
                            
                            if (isset($_POST[$metabox["name"]]) && is_array($_POST[$metabox["name"]])) {
                                foreach ($_POST[$metabox["name"]] as $index => $row_data) {
                                    if (is_array($row_data)) {
                                        $clean_row = array();
                                        foreach ($row_data as $field_key => $field_value) {
                                            $clean_row[$field_key] = sanitize_text_field($field_value);
                                        }
                                        
                                        //===> Only save non-empty rows <===//
                                        $has_content = false;
                                        foreach ($clean_row as $value) {
                                            if (!empty(trim($value))) {
                                                $has_content = true;
                                                break;
                                            }
                                        }
                                        
                                        if ($has_content) {
                                            $repeater_data[] = $clean_row;
                                        }
                                    }
                                }
                            }
                            
                            //===> Save or delete meta <===//
                            if (!empty($repeater_data)) {
                                update_post_meta($post_id, $metabox["name"], $repeater_data);
                            }
                        } 
                        //===> Handle regular fields <===//
                        elseif (isset($_POST[$metabox["name"]])) {
                            //===> Sanitize by field type <===//
                            $clean_value = pds_metabox_clean_value($metabox["type"] ?? "text", $_POST[$metabox["name"]]);
                            update_post_meta($post_id, $metabox["name"], $clean_value);
                        }
                        //===> Unchecked switch / checkbox, no radio or multi-select choice <===//
                        elseif (pds_metabox_clears_when_empty($metabox["type"] ?? "")) {
                            //===> A field with a default keeps an empty value, or the default would come back <===//
                            if (isset($metabox["default"]) && $metabox["default"] !== '') update_post_meta($post_id, $metabox["name"], '');
                            else delete_post_meta($post_id, $metabox["name"]);
                        }
                    }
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
                        echo '<td>'. pds_metabox_fields_create($metabox_group, $term) . '</td></tr>';
                    });
        
                    //====> Display Metaboxes in Creating Mode<=====//
                    add_action($taxonomy . '_add_form_fields', function($term) use ($metabox_group) {
                        //===> Create Nonce Field <===//
                        wp_nonce_field(basename(__FILE__), $metabox_group["name"] . '_nonce');
                        //===> Create Fields <===//
                        echo '<div class="form-field fluid ">';
                            echo pds_metabox_fields_create($metabox_group, $term);
                        echo '</div>';
                    });
        
                    //====> Save Metaboxes in Edit Mode <=====//
                    add_action('edited_' . $taxonomy, function ($term_id) use ($metabox_group) {
                        //===> Check Points <===//
                        if (!current_user_can('edit_term', $term_id)) return $term_id;
                        if (!isset($_POST[$metabox_group["name"] . '_nonce'])) return $term_id;
                        if (!wp_verify_nonce($_POST[$metabox_group["name"] . '_nonce'], basename(__FILE__))) return $term_id;
        
                        //===> Save Fields <===//
                        foreach($metabox_group["fields"] as $metabox) {
                            $metabox = (array) $metabox;
                            
                            //===> Handle repeater fields differently <===//
                            if ($metabox["type"] === "repeater") {
                                $repeater_data = array();
                                
                                if (isset($_POST[$metabox["name"]]) && is_array($_POST[$metabox["name"]])) {
                                    foreach ($_POST[$metabox["name"]] as $index => $row_data) {
                                        if (is_array($row_data)) {
                                            $clean_row = array();
                                            foreach ($row_data as $field_key => $field_value) {
                                                $clean_row[$field_key] = sanitize_text_field($field_value);
                                            }
                                            
                                            //===> Only save non-empty rows <===//
                                            $has_content = false;
                                            foreach ($clean_row as $value) {
                                                if (!empty(trim($value))) {
                                                    $has_content = true;
                                                    break;
                                                }
                                            }
                                            
                                            if ($has_content) {
                                                $repeater_data[] = $clean_row;
                                            }
                                        }
                                    }
                                }
                                
                                //===> Save or delete meta <===//
                                if (!empty($repeater_data)) {
                                    update_term_meta($term_id, $metabox["name"], $repeater_data);
                                }
                            } else {
                                //===> Handle regular fields <===//
                                if (isset($_POST[$metabox["name"]])) {
                                    update_term_meta($term_id, $metabox["name"], pds_metabox_clean_value($metabox["type"] ?? "text", $_POST[$metabox["name"]]));
                                } else if (pds_metabox_clears_when_empty($metabox["type"] ?? "")) {
                                    //===> Unchecked switch / checkbox, no radio or multi-select choice (a field with a default keeps an empty value) <===//
                                    if (isset($metabox["default"]) && $metabox["default"] !== '') update_term_meta($term_id, $metabox["name"], '');
                                    else delete_term_meta($term_id, $metabox["name"]);
                                }
                            }
                        }
                    });

                    //====> Save Metaboxes in Creating Mode <=====//
                    add_action('created_' . $taxonomy, function ($term_id) use ($metabox_group) {
                        //===> Check Points <===//
                        if (!current_user_can('edit_term', $term_id)) return $term_id;
                        if (!isset($_POST[$metabox_group["name"] . '_nonce'])) return $term_id;
                        if (!wp_verify_nonce($_POST[$metabox_group["name"] . '_nonce'], basename(__FILE__))) return $term_id;
        
                        //===> Save Fields <===//
                        foreach($metabox_group["fields"] as $metabox) {
                            $metabox = (array) $metabox;
                            
                            //===> Handle repeater fields differently <===//
                            if ($metabox["type"] === "repeater") {
                                $repeater_data = array();
                                
                                if (isset($_POST[$metabox["name"]]) && is_array($_POST[$metabox["name"]])) {
                                    foreach ($_POST[$metabox["name"]] as $index => $row_data) {
                                        if (is_array($row_data)) {
                                            $clean_row = array();
                                            foreach ($row_data as $field_key => $field_value) {
                                                $clean_row[$field_key] = sanitize_text_field($field_value);
                                            }
                                            
                                            //===> Only save non-empty rows <===//
                                            $has_content = false;
                                            foreach ($clean_row as $value) {
                                                if (!empty(trim($value))) {
                                                    $has_content = true;
                                                    break;
                                                }
                                            }
                                            
                                            if ($has_content) {
                                                $repeater_data[] = $clean_row;
                                            }
                                        }
                                    }
                                }
                                
                                //===> Save or delete meta <===//
                                if (!empty($repeater_data)) {
                                    update_term_meta($term_id, $metabox["name"], $repeater_data);
                                } else {
                                    delete_term_meta($term_id, $metabox["name"]);
                                }
                            } else {
                                //===> Handle regular fields <===//
                                if (isset($_POST[$metabox["name"]])) {
                                    update_term_meta($term_id, $metabox["name"], pds_metabox_clean_value($metabox["type"] ?? "text", $_POST[$metabox["name"]]));
                                } else if (pds_metabox_clears_when_empty($metabox["type"] ?? "")) {
                                    //===> Unchecked switch / checkbox, no radio or multi-select choice (a field with a default keeps an empty value) <===//
                                    if (isset($metabox["default"]) && $metabox["default"] !== '') update_term_meta($term_id, $metabox["name"], '');
                                    else delete_term_meta($term_id, $metabox["name"]);
                                }
                            }
                        }
                    });
                }
            }
        };
    }
endif;