<?php
    if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;
    //===> Optimization Panel <===//
    if (!function_exists('pds_optimization_panel')) {
        function pds_optimization_panel() {
            //===> Start Data <===//
            $template_markup = '';
            ob_start();
            //===> Get Panel Template <===//
            include(dirname(__FILE__) . '/panels/optimization.php');
            //===> Stop Data <===//
            $template_output = ob_get_clean();
            $template_markup .= $template_output;
            return "{$template_markup}";
        }
    }

    //===> Image Sizes Panel <===//
    if (!function_exists('pds_image_sizes_panel')) {
        function pds_image_sizes_panel() {
            //===> Start Data <===//
            $template_markup = '';
            ob_start();
            //===> Get Panel Template <===//
            include(dirname(__FILE__) . '/panels/image-sizes.php');
            //===> Stop Data <===//
            $template_output = ob_get_clean();
            $template_markup .= $template_output;
            return "{$template_markup}";
        }
    }

    //====> Create the Page <====//
    if (function_exists('pds_add_admin_page')) :
        //===> Create New Page <===//
        // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- pds_add_admin_page() returns the admin page markup, escaped where it prints values
        echo pds_add_admin_page(
            //==> Page Title <==//
            'Optimization',
            //==> Page Description <==//
            'front-end optimization, plugin assets, image sizes and updates.',
            //==> Options Form Slug <==//
            'pds-optimization',
            //==> Tabs List <==//
            array(
                //==> Tabs Panel <==//
                array(
                    "title" => "Optimization",
                    "slug"  => "pds-optimization-options",
                    "icon"  => "pxi-trending-up",
                    "content" => 'pds_optimization_panel',
                ),
                //==> Tabs Panel <==//
                array(
                    "title" => "Image Sizes",
                    "slug"  => "pds-image-sizes",
                    "icon"  => "pxi-image",
                    "content" => 'pds_image_sizes_panel',
                ),
            ),
            //==> Show Submit Button <==//
            true
        );
    endif;
?>
