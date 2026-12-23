<?php
/**
 * Phenix Blocks Admin Controls
 * @since Phenix WP 1.0
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//====> Default Options <====//
if (!function_exists('pds_toggle_controls')) :
    /**
     * Print on/off switches (Phenix option controls) for a settings form
     * @since Phenix Blocks 1.0
     * @return void
    */

    function pds_toggle_controls($controls_list) {
        foreach ($controls_list as $control_item) {
            //===> Get Options <===//
            $isChecked = (isset($control_item["value"]) && $control_item["value"]) || get_option($control_item["name"]);

            //===> Print the Data <===//
            echo '<label class="small option-control flexbox flow-reverse align-center-y align-between fs-14 weight-medium" data-type="switch">';
                echo '<input type="checkbox" name="' . esc_attr($control_item["name"]) . '" ' . ($isChecked ? 'checked' : '') . '><span class="switch"></span>';
                echo '<span>';
                    if (isset($control_item["icon"])) echo '<img src="' . esc_url($control_item["icon"]) . '" class="icon x2" alt=""> ';
                    echo esc_html($control_item["title"]);
                echo '</span>';
            echo '</label>';
        }
    }
endif;