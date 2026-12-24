<?php 
    if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;
?>
<!-- Grid -->
<div class="row gpx-md-40 gpx-lg-50">
    <!-- Column -->
    <div class="col-12 col-md-6 col-lg-5 divider-e">
        <h3 class="fs-16 mb-10"><?php echo esc_html__("Core Optimization", "pds-blocks");?></h3>
        <?php
            pds_toggle_controls(array(
                array(
                    "name"  => 'pds_jquery_remove',
                    "title" => __('Remove jQuery', 'pds-blocks'),
                ),
                array(
                    "name"  => 'pds_head_cleaner',
                    "title" => __('Header Optimizer', 'pds-blocks'),
                ),
                array(
                    "name"  => 'pds_blocks_optimizer',
                    "title" => __('GB Blocks Optimizer', 'pds-blocks'),
                ),
                array(
                    "name"  => 'pds_remove_layout_support',
                    "title" => __('Remove Core Layout Styles', 'pds-blocks'),
                    "value" => PDS_Optimizer::is_on('pds_remove_layout_support'),
                ),
                array(
                    "name"  => 'pds_remove_adminbar_spacing',
                    "title" => __('Remove Admin Bar Top Spacing', 'pds-blocks'),
                    "value" => PDS_Optimizer::is_on('pds_remove_adminbar_spacing'),
                ),
                array(
                    "name"  => 'pds_remove_menu_ids',
                    "title" => __('Remove Menu IDs', 'pds-blocks'),
                    "value" => PDS_Optimizer::is_on('pds_remove_menu_ids'),
                ),
                array(
                    "name"  => 'pds_image_metadata',
                    "title" => __('Image Title, Alt and Caption from File Name', 'pds-blocks'),
                    "value" => PDS_Optimizer::is_on('pds_image_metadata'),
                ),
                array(
                    "name"  => 'pds_missing_image_alt',
                    "title" => __('Post Title as Missing Image Alt', 'pds-blocks'),
                    "value" => PDS_Optimizer::is_on('pds_missing_image_alt'),
                ),
            ));

            if (class_exists('WooCommerce')) {
                echo '<p class="fs-12 color-gray mt-5">' . esc_html__("WooCommerce is active, so Remove jQuery has no effect: WooCommerce needs jQuery.", "pds-blocks") . '</p>';
            }
        ?>
    </div>
    <!-- Column -->
    <div class="col-12 col-md-6 col-lg-5">
        <h3 class="fs-16 mb-10"><?php echo esc_html__("Plugins Optimization", "pds-blocks");?></h3>
        <?php
            pds_toggle_controls(array(
                array(
                    "name"  => 'pds_wpc7_cleaner',
                    "title" => __('Contact Form 7', 'pds-blocks'),
                ),
                array(
                    "name"  => 'pds_newsletter_css',
                    "title" => __('Newsletter CSS', 'pds-blocks'),
                ),
                array(
                    "name"  => 'pds_woo_status',
                    "title" => __('Enable WooCommerce', 'pds-blocks'),
                ),
                array(
                    "name"  => 'pds_woo_js',
                    "title" => __('WooCommerce JS', 'pds-blocks'),
                ),
                array(
                    "name"  => 'pds_woo_css',
                    "title" => __('WooCommerce CSS', 'pds-blocks'),
                ),
            ));

            if (!class_exists('WooCommerce')) {
                echo '<p class="fs-12 color-gray mt-5">' . esc_html__("WooCommerce isn't active, so the WooCommerce options have no effect.", "pds-blocks") . '</p>';
            }
        ?>

        <?php //===> Updates: only in the GitHub package, which ships the updater <===// ?>
        <?php if (class_exists('PDS_Updater')) : ?>
        <h3 class="fs-16 mb-10 mt-30"><?php echo esc_html__("Updates", "pds-blocks");?></h3>
        <?php
            pds_toggle_controls(array(
                array(
                    "name"  => 'pds_update_prerelease',
                    "title" => __('Include pre-releases (alpha, beta)', 'pds-blocks'),
                    "value" => PDS_Updater::includePrereleases(),
                ),
            ));
            if (current_user_can('update_plugins')) {
                echo '<p class="fs-12 color-gray mt-5">' . esc_html__('Updates come from the plugin\'s GitHub releases.', 'pds-blocks') . ' <a href="' . esc_url(wp_nonce_url(admin_url('admin-post.php?action=pds_check_updates'), 'pds_check_updates')) . '">' . esc_html__('Check for updates now', 'pds-blocks') . '</a></p>';
            }
        ?>
        <?php endif; ?>

        <!-- Other Options -->
        <h3 class="fs-16 mb-10 mt-30"><?php echo esc_html__("Other Options", "pds-blocks");?></h3>
        <label class="flexbox mb-10 weight-medium fs-14" for="pds_excerpt_length"><?php echo esc_html__("Post Excerpt Length", "pds-blocks"); ?></label>
        <input id="pds_excerpt_length" type="number" class="form-control radius-sm fs-13 w-max-200" name="pds_excerpt_length" value="<?php echo get_option("pds_excerpt_length") ? esc_attr(get_option("pds_excerpt_length")) : 175; ?>" />
    </div>
    <!-- // Column -->
</div>
<!-- // Grid -->
