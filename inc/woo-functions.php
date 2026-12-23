<?php
/**
 * Phenix WP Optimization Functions
 *
 * @link https://developer.wordpress.org/themes/basics/theme-functions/
 *
 * @package WordPress
 * @subpackage Phenix_WP
 * @since Phenix WP 1.0
 * 
 * ========> Reference by Comments <=======
 ** - WooCommerce Optimizer
 ** - Get Full Price
 ** - Custom Sorting
 ** - Cart Fragment
 ** - Custom Mini Cart Content
 ** - 
 ** - 
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//====> . Check IF WooCommerce not Enabled . <=====//
if (!function_exists('pds_woo_enabled') || !pds_woo_enabled()) {return;}

//====> WooCommerce Optimizer <====//
if (!function_exists('pds_woo_scripts_optimize')) :
    function pds_woo_scripts_optimize() {
        //===> Define Scripts <===//
        $woo_scripts = array(
            "zoom",
            "select2",
            "photoswipe",
            "flexslider",
            "woocommerce",
            "sourcebuster-js",
            "wc-single-product",
            "wc-product-image-gallery-block",
        );

        //===> Define Styles <===//
        $woo_style = array(
            "photoswipe",
            "wc-block-style",
            "jquery-selectBox",
            "woocommerce-inline",
            "woocommerce-layout",
            "woocommerce-general",
            "yith-wcwl-main-inline",
            "woocommerce-blocktheme",
            "wc-block-vendors-style",
            "photoswipe-default-skin",
            "woocommerce-smallscreen",
            "woocommerce_prettyPhoto",
            "yith-wcwl-add-to-wishlist",
            "wc-product-gallery-lightbox",
        );

        //===> Remove Scripts <===//
        if (get_option('pds_woo_js') == "on") {
            foreach ($woo_scripts as $script) {
                wp_deregister_script($script);
            };

            //===> Generator Disable <===//
            remove_action('wp_head', array($GLOBALS['woocommerce'], 'generator'));
        }

        //===> Remove Styles <===//
        if (get_option('pds_woo_css') == "on") {
            foreach ($woo_style as $style) {
                wp_dequeue_style($style);
            };
            remove_theme_support('wc-product-gallery-lightbox');
        }
    }

    add_action('wp_enqueue_scripts', 'pds_woo_scripts_optimize', 99);
endif;

//===> Get Full Price <===//
if (!function_exists('pds_get_product_price_data')):
    function pds_get_product_price_data($product) {
        //===> Check for Product <===//
        if (!$product) return;

        //===> Initialize Prices <===//
        $regular_price = 0;
        $sale_price = 0;

        //===> Get Price from Variable Products <===//
        if ($product->is_type('variable')) {
            $prices = $product->get_variation_prices();
            $available_variations = $product->get_available_variations();
            $regular_price = is_numeric($available_variations[0]['display_regular_price']) ? $available_variations[0]['display_regular_price'] : 0;
            $sale_price = is_numeric($available_variations[0]['display_price']) ? $available_variations[0]['display_price'] : 0;
        } 
        //===> Get Price from Simple Products <===//
        else {
            $regular_price = $product->get_regular_price(); // Ensure correct price retrieval
            $sale_price = $product->get_sale_price(); // Get sale price
        }

        //====> Ensure Prices are Numeric Before Formatting <====//
        // if (is_numeric($regular_price)) {
        //     $regular_price = wc_format_decimal($regular_price, 2); // Format to 2 decimal places
        // }

        // if (is_numeric($sale_price)) {
        //     $sale_price = wc_format_decimal($sale_price, 2); // Format to 2 decimal places
        // }

        //====> Get Discount Percentage <====//
        $discount_percentage = 0;
        if ($sale_price && $regular_price && $sale_price < $regular_price) {
            $discount_percentage = round((($regular_price - $sale_price) / $regular_price) * 100);
        }

        //====> Return Data <====//
        return [
            'sale_price' => $sale_price,
            'regular_price' => $regular_price,
            'discount_percentage' => $discount_percentage,
            'currency' => get_woocommerce_currency(),
        ];
    }
endif;

//===> Custom Sorting <===//
if (!function_exists('pds_woo_products_sorting')):
    function pds_woo_products_sorting($query) {
        //===> Get Current Post Type <===//
        if (isset($post) && $post->ID) {
            $post_type = get_post_type($post->ID);
        } else {
            $post_type = get_post_type();
        }

        //====> Check if the URL has a Sorting Value and it is a Products Post Type <====//
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- public shop sorting/filter links (GET), read only
        if (isset($_GET['orderby']) && $post_type === "product") {
            //===> Get the Current Sorting Type <===//
            $orderby = sanitize_text_field(wp_unslash($_GET['orderby'])); // phpcs:ignore WordPress.Security.NonceVerification.Recommended

            //===> Adjust the Query Based on the Value <===//
            switch ($orderby) {
                //===> Name A-Z <===//
                case 'title-asc':
                    $query->set('orderby', 'title');
                    $query->set('order', 'ASC');
                    break;
                //===> Name Z-A <===//
                case 'title-desc':
                    $query->set('orderby', 'title');
                    $query->set('order', 'DESC');
                    break;
                //===> Poplar First <===//
                case 'popularity':
                    $query->set('meta_key', 'total_sales');
                    $query->set('orderby', 'meta_value_num');
                    break;
                //===> Highest Rating First <===//
                case 'rating':
                    $query->set('meta_key', '_wc_average_rating');
                    $query->set('orderby', 'meta_value_num');
                    break;
                //===> Newest First <===//
                case 'date':
                    $query->set('orderby', 'date');
                    break;
                //===> Price Low to High <===//
                case 'price':
                    $query->set('meta_key', '_price');
                    $query->set('orderby', 'meta_value_num');
                    $query->set('order', 'ASC');
                    break;
                //===> Price High to Low <===//
                case 'price-desc':
                    $query->set('meta_key', '_price');
                    $query->set('orderby', 'meta_value_num');
                    $query->set('order', 'DESC');
                    break;
                //===> Default <===//
                default:
                    $query->set('orderby', 'menu_order');
                break;
            }
        }
    }

    add_action('pre_get_posts', 'pds_woo_products_sorting');
endif;

//===> Cart Fragment <===//
if (!function_exists('pds_cart_table_fragment')):
    function pds_cart_table_fragment($fragments) {
        //===> Start Clean Data <===//
        ob_start();

        //===> Get the Template Part <===//
        get_template_part("template-parts/woo/cart-table");

        //===> Get the cart table HTML <===//
        $cart_table_html = ob_get_clean();

        //===> Add the Cart Table to the Fragments <===//
        $fragments['.cart-table'] = $cart_table_html;

        //===> Add Cart Count <===//
        $fragments['cart_count'] = WC()->cart->get_cart_contents_count();

        //===> Add Cart Total Price <===//
        $fragments['cart_total'] = WC()->cart->get_cart_total();

        //===> Return the Fragments <===//
        return $fragments;

        //====> End Connection <====//
        wp_die();
    }

    add_filter('woocommerce_add_to_cart_fragments', 'pds_cart_table_fragment');
endif;

//====> Cart Table Updater <====//
if (!function_exists('pds_woocommerce_update_cart')):
    function pds_woocommerce_update_cart() {
        //====> Check for Cart <====//
        if (WC()->cart) {
            //===> Recalculate totals <===//
            WC()->cart->calculate_totals();

            //===> Return Calculated Cart <===//
            wp_send_json_success(array(
                'message' => 'Cart updated successfully',
                'cart_total' => WC()->cart->get_cart_total(),
            ));
        } else {
            wp_send_json_error(array('message' => 'Cart not found'));
        }

        //====> End Connection <====//
        wp_die();
    }

    add_action('wp_ajax_pds_update_cart', 'pds_woocommerce_update_cart'); 
    add_action('wp_ajax_nopriv_pds_update_cart', 'pds_woocommerce_update_cart');
endif;

//===> Products Variation Attributes Select Creator <====//
if (!function_exists("pds_woo_attributes_select")):
    function pds_woo_attributes_select($attributes, $selected_attributes, $available_variations, $style = "radius-sm", $wrapper_style= "w-150 me-15", $label = false, $exeptions = array()) {
        //===> Check the Selected Attribute <===//
        if (!$selected_attributes || !isset($selected_attributes)) { $selected_attributes = array(); }

        //====> for Each Attribute <====//
        foreach ($attributes as $attribute_name => $options) {
            //===> Correct the Name for Languages like Arabic <===//
            $option_name = strtolower(urlencode($attribute_name));
            $selected_attr = isset($selected_attributes[$option_name]) ? $selected_attributes[$option_name] : '';

            //===> Skip Exeptions <===//
            if (in_array($option_name, $exeptions)) { continue; }

            //===> Create Select Field <===//
            echo '<div class="'.esc_attr($wrapper_style).'">';
                //===> Label <===//
                if ($label && !empty($label)) { echo '<label for="'.esc_attr($option_name).'" class="'.esc_attr($label).'">'.esc_html(str_replace("pa_", " ", $attribute_name)).'</label>'; }
                echo '<select name="attribute_'.esc_attr($option_name).'" value="'.esc_attr($selected_attr).'" id="'.esc_attr($option_name).'" class="variation-control px-select form-control '.esc_attr($style).'"  data-placeholder="'.esc_attr(wc_attribute_label($attribute_name)).'">';
                //===> Create Options <===//
                foreach ($options as $option) {
                    //===> Create Variation ID Holder <===//
                    $variation_id = 0;
                    $variation_price = null;
                    $variation_image = null;

                    //===> Loop on Variations <===//
                    foreach ($available_variations as $variation) {
                        //===> Check if the Attribute in the Variation matches the current option <===//
                        if ($variation['attributes']['attribute_' . $option_name] == $option) {
                            //===> Assign the Correct ID <===//
                            $variation_id = $variation['variation_id'];
                            //===> Assign Price <===//
                            $variation_price = $variation['display_price'];
                            //===> Assign Image <===//
                            if (isset($variation['image']) && !empty($variation['image'])) {
                                $variation_image = $variation['image']['url'];
                            }
                        }
                    }

                    //===> Ensure Price is a Valid Number <===//
                    $variation_price = is_numeric($variation_price) ? $variation_price : 0.0;

                    //===> Check if the Option is Selected <===//
                    $selected = selected($selected_attributes[$option_name] ?? '', $option, false);

                    //===> Default Select the First Option if not selected <===//
                    if (!$selected) {
                        $selected = selected($available_variations[0]['attributes']['attribute_' . $option_name] == $option, true, false);
                    }

                    //===> Create the Option <===//
                    echo '<option data-price="'.esc_attr(number_format($variation_price, 2, '.', '')).'" value="'.esc_attr($variation_id).'" data-product-image="'.esc_url((string) $variation_image).'"' . $selected . '>'.esc_html(str_replace("-", ".", $option)).'</option>';  // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- $selected comes from selected()
                }
                //====> End Select Field <====//
                echo '</select>';
            echo '</div>';
        }
    }
endif;

//===> Apply per_page to main query on WooCommerce pages <====//
if (!function_exists('pds_woo_main_query_filter')):
    //====> Apply per_page to main query on WooCommerce pages <====//
    function pds_woo_main_query_filter($query) {
        //===> Check if the query is for WooCommerce pages <====//
        if (!is_admin() && $query->is_main_query() && function_exists('is_woocommerce') && (is_shop() || is_product_category() || is_product_tag())) {
            $query->set('posts_per_page', get_option('posts_per_page'));
        }
    }

    //====> Apply to pre_get_posts with high priority <====//
    add_action('pre_get_posts', 'pds_woo_main_query_filter', 999);
endif;

//===> Advanced Attribute Filters (Color, Weight, Pieces) <====//
if (!function_exists('pds_woo_advanced_filters')):
    function pds_woo_advanced_filters($query) {
        //===> Only on frontend main query for WooCommerce pages <===//
        if (is_admin() || !$query->is_main_query()) return;
        if (!function_exists('is_woocommerce')) return;
        if (!is_shop() && !is_product_category() && !is_product_tag() && !is_product_taxonomy()) return;

        //===> Build tax_query from filter params <===//
        $tax_query = $query->get('tax_query') ?: array();
        $has_filters = false;

        //===> Occasion Filter <===//
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- public shop sorting/filter links (GET), read only
        if (!empty($_GET['filter_occasion'])) {
            $occasions = array_map('sanitize_text_field', (array) wp_unslash($_GET['filter_occasion'])); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
            $tax_query[] = array(
                'taxonomy' => 'product_cat',
                'field'    => 'slug',
                'terms'    => $occasions,
                'operator' => 'IN',
            );
            $has_filters = true;
        }

        //===> Color Filter <===//
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- public shop sorting/filter links (GET), read only
        if (!empty($_GET['filter_color'])) {
            $colors = array_map('sanitize_text_field', (array) wp_unslash($_GET['filter_color'])); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
            $tax_query[] = array(
                'taxonomy' => 'pa_color',
                'field'    => 'slug',
                'terms'    => $colors,
                'operator' => 'IN',
            );
            $has_filters = true;
        }

        //===> Weight Filter <===//
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- public shop sorting/filter links (GET), read only
        if (!empty($_GET['filter_weight'])) {
            $weights = array_map('sanitize_text_field', (array) wp_unslash($_GET['filter_weight'])); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
            $tax_query[] = array(
                'taxonomy' => 'pa_weight',
                'field'    => 'slug',
                'terms'    => $weights,
                'operator' => 'IN',
            );
            $has_filters = true;
        }

        //===> Pieces Filter <===//
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- public shop sorting/filter links (GET), read only
        if (!empty($_GET['filter_piece'])) {
            $pieces = array_map('sanitize_text_field', (array) wp_unslash($_GET['filter_piece'])); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
            $tax_query[] = array(
                'taxonomy' => 'pa_piece',
                'field'    => 'slug',
                'terms'    => $pieces,
                'operator' => 'IN',
            );
            $has_filters = true;
        }

        //===> Apply combined tax_query with AND relation <===//
        if ($has_filters) {
            $tax_query['relation'] = 'AND';
            $query->set('tax_query', $tax_query);
        }
    }

    add_action('pre_get_posts', 'pds_woo_advanced_filters', 998);
endif;

//====> Wishlist Checker <====//
if (!function_exists('pds_is_in_wishlist')) :
    /**
     * Check if the Product is in the Wishlist
     * @since Phenix WP 1.0
     * @return bool
     */
    function pds_is_in_wishlist($product_id) {
        //===> Check if it is in Wishlist <===//
        $is_in_wishlist = YITH_WCWL_Wishlists()->is_product_in_wishlist($product_id);
        //===> Return the Result <===//
        return $is_in_wishlist;
    }
endif;

//===> Get Product Data for Quick View <====//
if (!function_exists('pds_get_product_callback')) :
    function pds_get_product_callback() {
        //===> Product ID: a public quick view of a published product, so no nonce (cached shop pages must keep working) <===//
        $product_id = isset($_POST['product_id']) ? absint(wp_unslash($_POST['product_id'])) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Missing
        if (!$product_id) {
            wp_send_json_error('No product ID');
        }

        //===> Get the Product: published products only, so drafts and private posts are never rendered <===//
        $product = get_post($product_id);
        if (!$product || $product->post_type !== 'product' || !is_post_publicly_viewable($product)) { wp_send_json_error('Invalid product ID'); }

        //====> Load the Template Part with Product Data <===//
        ob_start(); get_template_part('template-parts/woo/quick-view', null, $product);

        //===> Get the HTML <===//
        $html = ob_get_clean();

        //===> Return the HTML (the theme's template part) <===//
        echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- markup of the theme's quick-view template part
        wp_die();
    }

    add_action('wp_ajax_pds_get_product', 'pds_get_product_callback');
    add_action('wp_ajax_nopriv_pds_get_product', 'pds_get_product_callback');
endif;
