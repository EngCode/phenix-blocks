<?php
/**
 * Phenix Blocks
 * @since Phenix WP 1.0
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== Block Render ====//
/**
 * Navigation block: a WordPress menu, a taxonomy list or a posts list, with every attribute escaped
 * @since Phenix Blocks 1.0
 * @return string
*/
function pds_navigation_render($block_attributes, $content) {
    //===> Start Collecting Data <===//
    $markup = ''; ob_start();

    //===> Define Options Data <===//
    $menuClasses = " reset-list"; $hover_mode = ""; $nav_style = ""; $menu_id = ""; $menu_attrs = ""; $count_badge = "";
    $effect_type = ""; $classNames = "px-navigation"; $mobile_mode = ""; $arrow_icon = ""; $text_align = "";

    // if (isset($block_attributes["className"])) $classNames .= " ".$block_attributes["className"];

    //===> Dynamic Data Setter <===//
    foreach ($block_attributes as $option_name => $option_value) {
        //===> Exclude Options <===//
        $excluded = ["preview"];
        if (in_array($option_name, $excluded) || !isset($block_attributes[$option_name])) { continue; }
    
        //===> if its a Normal Values that should be string <===//
        elseif (pds_is_normal_value($option_value)) {
            //===> Menu ID <===//
            if ($option_name === "menu_id") { $menu_id = 'data-id="'.esc_attr($option_value).'"'; }
            //===> Wrapper Classes <===//
            elseif ($option_name === "className") { $classNames .= " {$option_value}"; }
            //===> Dropdown icon <===//
            elseif ($option_name === "arrow_icon") { $arrow_icon = 'data-arrow="'.esc_attr($option_value).'"'; }
            //===> Direction <===//
            elseif ($option_name === "direction") { 
                if ($block_attributes['direction'] == 'px-vertical') { $classNames .= ' '.$option_value; } 
                else { $menuClasses .= ' '.$option_value; }
             }
             //===> Icons Mode <===//
             elseif ($option_name === "items_icon" && $block_attributes['items_icon_op'] === true) {
                 $classNames .= " icons-list";
                 $menu_attrs = ' data-icon="'.esc_attr($option_value).'"';
            };
            //===> Responsive Mode <===//
            if ($block_attributes['responsive'] === true) {
                //===> Mode <===//
                if ($option_name === "mobile_mode") { $mobile_mode = 'data-mobile="'.esc_attr($option_value).'"'; }
                //===> Effect <===//
                elseif ($option_name === "effect") { $effect_type = 'data-effect="'.esc_attr($option_value).'"'; };
            }
        }

        //===> for Boolean Options <===//
        elseif (pds_is_boolean_val($option_value) && $block_attributes[$option_name]) {
            //===> Dropdown Hover <===//
            if ($option_name === "hover") { $hover_mode = 'data-hover="'.esc_attr($option_value).'"'; }
            elseif ($option_name === "responsive") { $classNames = $classNames . (($block_attributes['collapse'] ?? 'md') === 'lg' ? " hidden-lg-down" : " hidden-md-down"); }
        }

        //===> if its object[group] Option like [style, typography, responsive] <===//
        elseif (pds_is_object_val($option_value)) {
            //===> loop on the Object Options <===//
            foreach ($option_value as $sub_option => $sub_value) {
                //===> Check if the attribute is Set <===//
                if (!isset($block_attributes[$option_name][$sub_option])) { continue; }

                //===> Normal strings and Arrays <===//
                elseif (pds_is_normal_value($sub_value)) {
                    //===> Typography <===//
                    if ($option_name === "typography") {
                        //===> Font Size <===//
                        if($sub_option === "size") {
                            $nav_style .= "--font-size:".pds_px_to_rem(str_replace("fs-", "", $sub_value)).";"; 
                        } 
                        //===>  <===//
                        elseif($sub_option === "height") {
                            $nav_style .= "--height:".pds_px_to_rem($sub_value).";";
                        } 
                        //===> <===//
                        elseif($sub_option === "color") {
                            $nav_style .= "--color:".str_replace('color-', 'var(--wp--preset--color--',$sub_value).");"; 
                        } 
                        //===> <===//
                        elseif($sub_option === "color_hvr") {
                            $nav_style .= "--color-hvr:".str_replace('color-', 'var(--wp--preset--color--',$sub_value).");";
                        }
                        //====> Other Classes <===//
                        else {
                            $sub_value = str_replace(',', ' ', (string) $sub_value);
                            $sub_value = trim($sub_value);
                            $menuClasses .= " " . $sub_value;
                        }
                    }
                    //====> Style <===//
                    elseif ($option_name === "style") {
                        //====> Padding (Space Between Items) <====//
                        if($sub_option === "padding") {
                            //===> With Icons Mode <===//
                            if ($block_attributes['items_icon_op'] === true) {
                                $nav_style .= "--space-in: 0px; padding-right:". pds_px_to_rem($sub_value)."; padding-left:". pds_px_to_rem($sub_value).";";
                            } 
                            //===> Normal Mode <===//
                            else {
                                $nav_style .= "--space-in:".pds_px_to_rem($sub_value).';';
                            }
                        }
                    }
                }

                //===> for Object Options <===//
                elseif (pds_is_object_val($sub_value) && $option_name === "style") {
                    //====> Normal Background <====//
                    if ($sub_option === "background") {
                        $background_color = $sub_value['value'];
                        $nav_style .= "--background:".str_replace('bg-', 'var(--wp--preset--color--',$sub_value['value']).");";
                    }
                    //====> Hover Background <====//
                    elseif ($sub_option === "background_hvr") {
                        $nav_style .= "--background-hvr:".str_replace('bg-', 'var(--wp--preset--color--',$sub_value['value']).");";
                    }
                };
            }
        };
    }

    //===> Dropdown Styling (PB-190): CSS variables the submenus read <===//
    $nav_style .= pds_navigation_dropdown_style($block_attributes['dropdown'] ?? array());

    //===> Toggle Button (PB-190): shown where the responsive menu is collapsed; opens the menu by its ID <===//
    $toggle_button = '';
    $toggle = isset($block_attributes['toggle']) && is_array($block_attributes['toggle']) ? $block_attributes['toggle'] : array();
    if (!empty($block_attributes['responsive']) && !empty($toggle['show'])) {
        if (empty($block_attributes['menu_id'])) $menu_id = 'data-id="'.esc_attr(wp_unique_id('px-menu-')).'"';
        $target = preg_match('/data-id="([^"]*)"/', $menu_id, $found) ? $found[1] : '';
        $icon = isset($toggle['icon']) && is_string($toggle['icon']) && trim($toggle['icon']) !== '' ? $toggle['icon'] : 'fas fa-bars';
        $label = isset($toggle['label']) && is_string($toggle['label']) ? trim($toggle['label']) : '';
        $classes = isset($toggle['className']) && is_string($toggle['className']) ? $toggle['className'] : 'btn square small primary';
        $shown = ($block_attributes['collapse'] ?? 'md') === 'lg' ? 'hidden-lg-up' : 'hidden-md-up';
        $toggle_button = '<button type="button" class="'.esc_attr(trim("menu-toggle {$shown} {$classes} {$icon}")).'" data-id="'.esc_attr($target).'" aria-controls="'.esc_attr($target).'" aria-label="'.esc_attr($label !== '' ? $label : __('Menu', 'pds-blocks')).'">'.($label !== '' ? '<span class="'.($icon !== '' ? 'ms-5' : '').'">'.esc_html($label).'</span>' : '').'</button>';
    }

    //===> Wrapper Tag: only the tags the editor offers <===//
    $tag_name = isset($block_attributes['tagName']) && in_array($block_attributes['tagName'], array('nav', 'div', 'main', 'aside'), true) ? $block_attributes['tagName'] : 'nav';
    $list_id = (string) ($block_attributes['menu_id'] ?? '');
    $menuClasses = trim($menuClasses);

    //===> Start Navigation Wrapper <===//
    echo $toggle_button; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built above from escaped parts
    // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- $tag_name is one of four allowed tags; the data attributes are built with esc_attr() above
    echo '<'.$tag_name.' class="'.esc_attr(trim("{$classNames} {$text_align}")).'" style="'.esc_attr($nav_style).'" '."{$menu_attrs} {$menu_id} {$mobile_mode} {$effect_type} {$hover_mode} {$arrow_icon}>";
        //===> Get Taxonomies Menu <===//
        if ($block_attributes['menu_type'] === "taxonomies") {
            //===> Create Menu <===//
            echo '<ul class="'.esc_attr($menuClasses).'" id="'.esc_attr($list_id).'">';
                //===> Get Categories List <===//
                $categories = get_terms(array(
                    "parent" => 0,
                    'hide_empty' => false,
                    'taxonomy'   => $block_attributes['menu_id'],
                    'number'     => $block_attributes['items_count'],
                    'post_type'  => $block_attributes['post_type'],
                ));
                if (is_wp_error($categories)) { $categories = array(); }

                //===> Create Categories <===//
                foreach ($categories as $category) :
                    //===> Add Badge <===//
                    if ($block_attributes["count_badge"]) {
                        $count_badge = ' <span class="posts-count float-end">'.absint($category->count).'</span>';
                    };

                    //===> Create Item <===//
                    echo '<li><a href="'.esc_url(get_category_link($category->term_id)).'">'.esc_html($category->name).wp_kses_post($count_badge).'</a>';

                    //===> Check for Sub Terms as Dropdown Menu <===//
                    if ($block_attributes["withTerms"]) {
                        //===> Create Children <===//
                        $child_categories = get_terms(array(
                            'number'     => '',
                            'hide_empty' => false,
                            "parent"     => $category->term_id,
                            'taxonomy'   => $block_attributes['menu_id'],
                            'post_type'  => $block_attributes['post_type'],
                        ));
    
                        if (!empty($child_categories) && !is_wp_error($child_categories)) {
                            echo '<ul>';
                            foreach ($child_categories as $child_category) {
                                echo '<li><a href="'.esc_url(get_category_link($child_category->term_id)).'">'.esc_html($child_category->name).'</a></li>';
                            }
                            echo '</ul>';
                        }
                    }
                    //===> End Create Item <===//
                    echo '</li>';

                endforeach;
            echo '</ul>';
        }
        //===> Get Posts List Menu <===//
        elseif ($block_attributes['menu_type'] === "posts") {
            //===> Create New Query <===//
            $paged = (get_query_var('paged')) ? get_query_var('paged') : 1;

            $menu_query = new WP_Query(array(
                'paged' => $paged,
                'post_type' => $block_attributes['menu_id'],
                'per_page'  => $block_attributes['items_count'],
            ));
            
            //===> Create Menu <===//
            echo '<ul class="'.esc_attr($menuClasses).'" id="'.esc_attr($list_id).'">';
                //==== Start Query =====//
                if ($menu_query->have_posts()) :
                    //==== Loop Start ====//
                    foreach ($menu_query->posts as $post) {
                        //===> Add Badge <===//
                        if ($block_attributes["count_badge"]) {
                            $count_badge = '<span class="posts-count float-end">'.absint(pds_get_post_views($post->ID)).'</span>';
                        };
                        //===> Create Item <===//
                        echo '<li><a href="'.esc_url(get_permalink($post->ID)).'">'.esc_html(get_the_title($post->ID)).wp_kses_post($count_badge).'</a></li>';
                    }
                    //=== Reset Query Data ===//
                    wp_reset_postdata();
                endif;
                //==== End Query =====//
            echo '</ul>';
        } 
        //===> Custom Items: the saved Menu Item blocks (PB-532) <===//
        elseif ($block_attributes['menu_type'] === "custom") {
            echo '<ul class="'.esc_attr($menuClasses).'" id="'.esc_attr($list_id).'">'.$content.'</ul>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- $content is the rendered inner Menu Item blocks
        }
        //===> Get Classic Menu <===//
        else {
            wp_nav_menu(array(
                'menu' => $block_attributes['menu_id'],
                'menu_class' => $menuClasses,
                'theme_location' => $block_attributes['menu_id'],
                'container' => false,
                'container_class' => false,
            ));
        }
    echo '</'.$tag_name.'>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- one of four allowed tags
    //===> End Navigation Wrapper <===//

    //===> Stop Collecting Data <===//
    $blockOutput = ob_get_clean();
    $markup  .= $blockOutput;
    return "{$markup}";
}

//==== Dropdown Styling ====//
if (!function_exists('pds_navigation_dropdown_style')) :
    /**
     * Dropdown options of the Navigation block (PB-190) as CSS variables for its submenus: colors are theme palette
     * names (color-* / bg-*), sizes are numbers in px, shadow is none / small / medium / large
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_navigation_dropdown_style($dropdown) {
        if (!is_array($dropdown) || !$dropdown) return '';
        $style = '';
        $palette = function ($value) {
            $value = is_array($value) ? ($value['value'] ?? '') : $value;
            return is_string($value) && preg_match('/^(?:color|bg)-([a-z0-9-]+)$/', $value, $found) ? 'var(--wp--preset--color--'.$found[1].')' : '';
        };
        $size = function ($value) {
            return is_numeric($value) && (float) $value >= 0 ? pds_px_to_rem((float) $value) : '';
        };
        $map = array(
            'background' => array('--dropdown-background', $palette), 'background_hvr' => array('--dropdown-background-hvr', $palette),
            'color' => array('--dropdown-color', $palette), 'color_hvr' => array('--dropdown-color-hvr', $palette),
            'border_color' => array('--dropdown-border-color', $palette), 'border' => array('--dropdown-border-width', $size),
            'width' => array('--dropdown-width', $size), 'padding' => array('--dropdown-space', $size),
            'height' => array('--dropdown-height', $size), 'radius' => array('--dropdown-radius', $size),
        );
        foreach ($map as $key => $entry) {
            if (!isset($dropdown[$key]) || $dropdown[$key] === '') continue;
            $value = $entry[1]($dropdown[$key]);
            if ($value !== '') $style .= $entry[0].':'.$value.';';
        }
        $shadows = array('none' => 'none', 'small' => '0 2px 6px rgba(0,0,0,.08)', 'medium' => '0 6px 18px rgba(0,0,0,.12)', 'large' => '0 12px 32px rgba(0,0,0,.18)');
        if (isset($dropdown['shadow']) && is_string($dropdown['shadow']) && isset($shadows[$dropdown['shadow']])) $style .= '--dropdown-shadow:'.$shadows[$dropdown['shadow']].';';
        return $style;
    }
endif;
