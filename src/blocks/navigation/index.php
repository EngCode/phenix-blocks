<?php
/**
 * Phenix Blocks
 * @since Phenix WP 1.0
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//==== Block Render ====//
function px_navigation_render($block_attributes, $content) {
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
        elseif (isNormalValue($option_value)) {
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
        elseif (isBooleanVal($option_value) && $block_attributes[$option_name]) {
            //===> Dropdown Hover <===//
            if ($option_name === "hover") { $hover_mode = 'data-hover="'.esc_attr($option_value).'"'; }
            elseif ($option_name === "responsive") { $classNames = $classNames . " hidden-md-down"; }
        }

        //===> if its object[group] Option like [style, typography, responsive] <===//
        elseif (isObjectVal($option_value)) {
            //===> loop on the Object Options <===//
            foreach ($option_value as $sub_option => $sub_value) {
                //===> Check if the attribute is Set <===//
                if (!isset($block_attributes[$option_name][$sub_option])) { continue; }

                //===> Normal strings and Arrays <===//
                elseif (isNormalValue($sub_value)) {
                    //===> Typography <===//
                    if ($option_name === "typography") {
                        //===> Font Size <===//
                        if($sub_option === "size") {
                            $nav_style .= "--font-size:".PxToREM(str_replace("fs-", "", $sub_value)).";"; 
                        } 
                        //===>  <===//
                        elseif($sub_option === "height") {
                            $nav_style .= "--height:".PxToREM($sub_value).";";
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
                                $nav_style .= "--space-in: 0px; padding-right:". PxToREM($sub_value)."; padding-left:". PxToREM($sub_value).";";
                            } 
                            //===> Normal Mode <===//
                            else {
                                $nav_style .= "--space-in:".PxToREM($sub_value).';';
                            }
                        }
                    }
                }

                //===> for Object Options <===//
                elseif (isObjectVal($sub_value) && $option_name === "style") {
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

    //===> Wrapper Tag: only the tags the editor offers <===//
    $tag_name = isset($block_attributes['tagName']) && in_array($block_attributes['tagName'], array('nav', 'div', 'main', 'aside'), true) ? $block_attributes['tagName'] : 'nav';
    $list_id = esc_attr($block_attributes['menu_id'] ?? '');
    $menuClasses = esc_attr(trim($menuClasses));

    //===> Start Navigation Wrapper <===//
    echo '<'.$tag_name.' class="'.esc_attr(trim("{$classNames} {$text_align}")).'" style="'.esc_attr($nav_style).'" '."{$menu_attrs} {$menu_id} {$mobile_mode} {$effect_type} {$hover_mode} {$arrow_icon}>";
        //===> Get Taxonomies Menu <===//
        if ($block_attributes['menu_type'] === "taxonomies") {
            //===> Create Menu <===//
            echo '<ul class="'.$menuClasses.'" id="'.$list_id.'">';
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
                    echo '<li><a href="'.esc_url(get_category_link($category->term_id)).'">'.esc_html($category->name).$count_badge.'</a>';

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
            echo '<ul class="'.$menuClasses.'" id="'.$list_id.'">';
                //==== Start Query =====//
                if ($menu_query->have_posts()) :
                    //==== Loop Start ====//
                    foreach ($menu_query->posts as $post) {
                        //===> Add Badge <===//
                        if ($block_attributes["count_badge"]) {
                            $count_badge = '<span class="posts-count float-end">'.absint(get_post_views($post->ID)).'</span>';
                        };
                        //===> Create Item <===//
                        echo '<li><a href="'.esc_url(get_permalink($post->ID)).'">'.esc_html(get_the_title($post->ID)).$count_badge.'</a></li>';
                    }
                    //=== Reset Query Data ===//
                    wp_reset_postdata();
                endif;
                //==== End Query =====//
            echo '</ul>';
        } 
        //===> Get Classic Menu <===//
        else {
            echo wp_nav_menu(array(
                'menu' => $block_attributes['menu_id'],
                'menu_class' => $menuClasses,
                'theme_location' => $block_attributes['menu_id'],
                'container' => false,
                'container_class' => false,
            ));
        }
    echo '</'.$tag_name.'>';
    //===> End Navigation Wrapper <===//

    //===> Stop Collecting Data <===//
    $blockOutput = ob_get_clean();
    $markup  .= $blockOutput;
    return "{$markup}";
}

//===> Register Phenix Block <===//
function px_navigation_block () {
    //===> Define [JSON] Assets  <===//
    $assets_path = plugin_dir_path(__DIR__).'navigation/';
    $assets_uri  = plugin_dir_url(__DIR__).'navigation/';
    
    //===> Fix File Paths <===//
    $assets_path = str_replace('src', 'assets/js', $assets_path);
    $assets_uri  = str_replace('src', 'assets/js', $assets_uri);
    $px_assets   = include($assets_path.'index.asset.php');

    //===> Add the Block JS <===//
    wp_register_script('px-navigation',
        $assets_uri.'index.js',
        $px_assets['dependencies'],
        $px_assets['version'],true
    );

    //==== Register Block ====//
    register_block_type($assets_path.'block.json', array(
        'api_version'  => 2,
        'editor_script'   => 'px-navigation',
        'render_callback' => 'px_navigation_render'
    ));
}

add_action( 'init', 'px_navigation_block' );