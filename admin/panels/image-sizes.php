<?php 
    if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;
?>
<!-- Image Sizes -->
<h3 class="fs-16 mb-10"><?php echo esc_html__("Image Sizes", "pds-blocks");?></h3>
<p class="fs-13 color-gray mb-15"><?php echo esc_html__("Only the checked sizes are generated when an image is uploaded, so unused copies don't fill the disk. Images uploaded earlier keep the files they already have.", "pds-blocks"); ?></p>
<?php
    echo pds_toggle_controls(array(
        array("name" => 'pds_enable_thumbnails_sizes', "title" => __('Generate all image sizes', 'pds-blocks')),
        array("name" => 'pds_keep_original_images', "title" => __('Keep large originals as uploaded (no "-scaled" copy)', 'pds-blocks')),
    ));

    $allowed_sizes = class_exists('PDS_Optimizer') ? PDS_Optimizer::allowed_image_sizes() : array();
?>
<!-- Marker: lets an empty list be saved -->
<input type="hidden" name="pds_image_sizes[]" value="" />
<div class="row gpx-15 gpy-10 mt-10">
    <?php foreach (wp_get_registered_image_subsizes() as $size_name => $size_data) : ?>
    <div class="col-6 col-md-4 col-lg-3">
        <label class="small option-control flexbox align-center-y fs-14" data-type="checkbox">
            <input type="checkbox" name="pds_image_sizes[]" value="<?php echo esc_attr($size_name); ?>" <?php checked(in_array($size_name, $allowed_sizes, true)); ?> />
            <span class="pxi-check"></span>
            <span><?php echo esc_html($size_name); ?> <small class="color-gray">(<?php echo esc_html((int) $size_data['width'] . '×' . (int) $size_data['height']); ?>)</small></span>
        </label>
    </div>
    <?php endforeach; ?>
</div>
