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
            elseif ($option_name === "responsive") { $classNames = $classNames . (($block_attributes['collapse'] ?? 'md') === 'lg' ? " hidden-lg-down" : " hidden-md-down"); }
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

    //===> Dropdown Styling (PB-190): CSS variables the submenus read <===//
    $nav_style .= pds_navigation_dropdown_style($block_attributes['dropdown'] ?? array());

    //===> Toggle Button (PB-190): shown where the responsive menu is collapsed; opens the menu by its ID <===//
    $toggle_button = '';
    $toggle = isset($block_attributes['toggle']) && is_array($block_attributes['toggle']) ? $block_attributes['toggle'] : array();
    if (!empty($block_attributes['responsive']) && !empty($toggle['show'])) {
        if (empty($block_attributes['menu_id'])) $menu_id = 'data-id="'.esc_attr(wp_unique_id('px-menu-')).'"';
        $target = preg_match('/data-id="([^"]*)"/', $menu_id, $found) ? $found[1] : '';
        $icon = isset($toggle['icon']) && is_string($toggle['icon']) && trim($toggle['icon']) !== '' ? $toggle['icon'] : 'far fa-bars';
        $label = isset($toggle['label']) && is_string($toggle['label']) ? trim($toggle['label']) : '';
        $classes = isset($toggle['className']) && is_string($toggle['className']) ? $toggle['className'] : 'btn square small primary';
        $shown = ($block_attributes['collapse'] ?? 'md') === 'lg' ? 'hidden-lg-up' : 'hidden-md-up';
        $toggle_button = '<button type="button" class="'.esc_attr(trim("menu-toggle {$shown} {$classes} {$icon}")).'" data-id="'.esc_attr($target).'" aria-controls="'.esc_attr($target).'" aria-label="'.esc_attr($label !== '' ? $label : __('Menu', 'pds-blocks')).'">'.($label !== '' ? '<span class="'.($icon !== '' ? 'ms-5' : '').'">'.esc_html($label).'</span>' : '').'</button>';
    }

    //===> Wrapper Tag: only the tags the editor offers <===//
    $tag_name = isset($block_attributes['tagName']) && in_array($block_attributes['tagName'], array('nav', 'div', 'main', 'aside'), true) ? $block_attributes['tagName'] : 'nav';
    $list_id = esc_attr($block_attributes['menu_id'] ?? '');
    $menuClasses = esc_attr(trim($menuClasses));

    //===> Start Navigation Wrapper <===//
    echo $toggle_button; // escaped above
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
        //===> Custom Items: the saved Menu Item blocks (PB-532) <===//
        elseif ($block_attributes['menu_type'] === "custom") {
            echo '<ul class="'.$menuClasses.'" id="'.$list_id.'">'.$content.'</ul>';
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
    $blockOutput = pds_navigation_interactive(ob_get_clean(), (array) $block_attributes);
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
            return is_numeric($value) && (float) $value >= 0 ? PxToREM((float) $value) : '';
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

//==== Interactivity API Directives (PB-534) ====//
if (!function_exists('pds_navigation_interactive')) :
    /**
     * Add the phenix/menu directives to a printed menu (src/blocks/navigation/view.js), on the front end only: submenu
     * items get a context and their toggle link, the classes the Phenix menu script used to add are printed here, and
     * the offcanvas mode prints its panel. Menus with mega menus or the unlocated-menu fallback keep the Phenix script.
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_navigation_interactive($html, $attributes) {
        if ((function_exists('wp_is_serving_rest_request') && wp_is_serving_rest_request()) || is_admin() || !class_exists('WP_HTML_Tag_Processor')) return $html;
        if (strpos($html, 'mgh-') !== false || preg_match('#<div[^>]+class="[^"]*reset-list#', $html)) return $html;

        $responsive = !empty($attributes['responsive']);
        $mode = $responsive ? (string) ($attributes['mobile_mode'] ?? 'dropdown') : '';
        $arrow = isset($attributes['arrow_icon']) && is_string($attributes['arrow_icon']) ? trim($attributes['arrow_icon']) : '';
        $id = isset($attributes['menu_id']) ? sanitize_html_class((string) $attributes['menu_id']) : '';
        if ($id === '' && preg_match('#class="menu-toggle[^"]*" data-id="([^"]+)"#', $html, $found)) $id = $found[1];

        //===> Pass 1: the submenu items (an LI whose direct child is a UL), their level, and the open ones <===//
        $scan = new WP_HTML_Tag_Processor($html);
        $stack = array(); $ordinal = 0; $parents = array(); $active = array();
        while ($scan->next_tag(array('tag_closers' => 'visit'))) {
            $tag = $scan->get_tag();
            if (!in_array($tag, array('LI', 'UL', 'DIV', 'NAV'), true)) continue;
            if ($scan->is_tag_closer()) { array_pop($stack); continue; }
            if ($tag === 'LI') {
                $ordinal++;
                $classes = (string) $scan->get_attribute('class');
                if (preg_match('/\bcurrent-menu-(?:item|parent|ancestor)\b/', $classes)) $active[$ordinal] = true;
                $stack[] = array('LI', $ordinal);
                continue;
            }
            $top = end($stack);
            if ($tag === 'UL' && $top && $top[0] === 'LI') {
                $level = count(array_filter($stack, function ($entry) { return $entry[0] === 'LI'; }));
                $parents[$top[1]] = $level;
            }
            $stack[] = array($tag, 0);
        }

        //===> Pass 2: directives and classes <===//
        $opened = array();
        $nav_classes = '';
        $tags = new WP_HTML_Tag_Processor($html);
        $ordinal = 0; $toggle_next = false; $submenu_next = false; $root_done = false;
        while ($tags->next_tag()) {
            $tag = $tags->get_tag();
            $classes = (string) $tags->get_attribute('class');
            if (!$root_done && preg_match('/\bpx-navigation\b/', $classes)) {
                $root_done = true;
                $nav_classes = $classes;
                $tags->set_bookmark('nav');
                continue;
            }
            if ($tag === 'LI') {
                $ordinal++;
                if (!empty($active[$ordinal])) $tags->add_class('px-item-active');
                if (isset($parents[$ordinal])) {
                    $tags->add_class('submenu-item');
                    $tags->set_attribute('data-wp-context', wp_json_encode(array('key' => (string) $ordinal, 'level' => $parents[$ordinal])));
                    $tags->set_attribute('data-wp-class--px-submenu-active', 'state.itemOpen');
                    if (!empty($active[$ordinal]) && strpos($nav_classes, 'has-active-submenu') !== false && !isset($opened[$parents[$ordinal]])) $opened[$parents[$ordinal]] = (string) $ordinal;
                    $toggle_next = true; $submenu_next = true;
                }
                continue;
            }
            if ($tag === 'A' && $toggle_next) {
                $toggle_next = false;
                $tags->add_class('submenu-toggle');
                if ($arrow !== '') { $tags->add_class('arrow-icon'); foreach (preg_split('/\s+/', $arrow) as $icon) $tags->add_class($icon); }
                $tags->set_attribute('data-wp-on--click', 'actions.toggleItem');
                $tags->set_attribute('aria-haspopup', 'true');
                $tags->set_attribute('data-wp-bind--aria-expanded', 'state.itemOpen');
                continue;
            }
            if ($tag === 'UL' && $submenu_next) { $submenu_next = false; $toggle_next = false; $tags->add_class('submenu'); }
        }
        if (!$root_done) return $html;

        //===> The menu: its context, the mobile toggles and Escape <===//
        $tags->seek('nav');
        $tags->set_attribute('data-wp-interactive', 'phenix/menu');
        $tags->set_attribute('data-wp-context', wp_json_encode(array('id' => $id, 'hover' => !empty($attributes['hover']), 'opened' => (object) $opened)));
        if ($id !== '' && $mode !== 'custom') {
            $tags->set_attribute('data-wp-on-document--click', 'actions.documentClick');
            $tags->set_attribute('data-wp-on-document--keydown', 'actions.keydown');
            $tags->set_attribute('data-wp-watch', 'callbacks.syncToggles');
            if ($mode !== 'custom') $tags->set_attribute('data-wp-class--px-menu-active', 'state.isOpen');
            if ($mode === 'dropdown' && $tags->get_attribute('id') === null && strpos($html, 'id="'.$id.'"') === false) $tags->set_attribute('id', $id);
        }
        $tags->release_bookmark('nav');
        $html = $tags->get_updated_html();

        //===> Offcanvas Mode: the panel the Phenix script used to build, printed here with the same list <===//
        if ($mode === 'custom' && $id !== '' && preg_match('#<ul\b[\s\S]*</ul>#', $html, $list)) {
            $panel_list = preg_replace('#\sid="[^"]*"#', '', $list[0]);
            $panel_list = preg_replace('#(<ul\b[^>]*class="[^"]*)\bflexbox\b#', '$1', $panel_list, 1);
            $effect = isset($attributes['effect']) && is_string($attributes['effect']) ? $attributes['effect'] : '';
            //===> The panel answers to data-id (the menu list may already hold the ID) and handles the toggles <===//
            $html .= '<nav data-id="'.esc_attr($id).'" class="px-custom-menu"'.($effect !== '' ? ' data-effect="'.esc_attr($effect).'"' : '')
                .' data-wp-interactive="phenix/menu" data-wp-context="'.esc_attr(wp_json_encode(array('id' => $id, 'hover' => false, 'opened' => (object) array()))).'"'
                .' data-wp-class--px-menu-active="state.isOpen" data-wp-on-document--click="actions.documentClick" data-wp-on-document--keydown="actions.keydown" data-wp-watch="callbacks.syncToggles"><div class="menu-wrapper">'.$panel_list.'</div>'
                .'<a href="#'.esc_attr($id).'" class="menu-toggle" data-id="'.esc_attr($id).'" role="button" aria-label="'.esc_attr__('Close Menu', 'pds-blocks').'"></a></nav>';
        }

        return $html;
    }
endif;
