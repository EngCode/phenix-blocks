<?php
    if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;
    //===> Settings Panel <===//
    if (!function_exists('pds_fonts_panel')) {
        function pds_fonts_panel() {
            //===> Start Data <===//
            $template_markup = '';
            ob_start();
            //===> Get Panel Template <===//
            include(dirname(__FILE__) . '/panels/fonts-settings.php');
            //===> Stop Data <===//
            $template_output = ob_get_clean();
            $template_markup .= $template_output;
            return "{$template_markup}";
        }
    }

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

    //====> Create the Page <====//
    if (function_exists('pds_add_admin_page')) :
        //===> Create New Page <===//
        echo pds_add_admin_page(
            //==> Page Title <==//
            'Phenix Blocks Settings',
            //==> Page Description <==//
            'here you can enable or disable phenix blocks plugin features and options.',
            //==> Options Form Slug <==//
            'pds-admin',
            //==> Tabs List <==//
            array(
                //==> Tabs Panel <==//
                array(
                    "title" => "Design Fonts",
                    "slug"  => "pds-settings",
                    "icon"  => "pxi-typography",
                    "content" => 'pds_fonts_panel',
                ),
                //==> Tabs Panel <==//
                array(
                    "title" => "Optimization",
                    "slug"  => "pds-optimization",
                    "icon"  => "pxi-trending-up",
                    "content" => 'pds_optimization_panel',
                ),
            ),
            //==> Show Submit Button <==//
            true
        );
    endif;

    //====> Load Media Uploader <====//
    wp_enqueue_media();
?>