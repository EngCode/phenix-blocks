<?php
    if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;
?>

<!-- Head and List (PB-542) -->
<?php
    pds_data_panel_head('pds_metabox', __('Custom Fields', 'pds-blocks'), __('Groups of custom fields shown on posts and terms. Each group is a box with its own fields.', 'pds-blocks'), __('Add Field Group', 'pds-blocks'));
    pds_data_panel_list('pds_metabox', __('No field groups yet. Add one to get started.', 'pds-blocks'));
?>

<!-- Modal Component -->
<div class="px-modal hidden align-center" id="pds_metabox_form" role="dialog" aria-modal="true" aria-labelledby="pds_metabox_form_title">
    <div class="modal-content pds-dm-form is-wide bg-white radius-md collection-form" data-type="pds_metabox">
        <!-- Head -->
        <div class="pds-dm-form-head">
            <h4 id="pds_metabox_form_title" class="fs-15 mb-0 weight-medium" data-add="<?php echo esc_attr__('Add Field Group', 'pds-blocks'); ?>" data-edit="<?php echo esc_attr__('Edit Field Group', 'pds-blocks'); ?>"><?php echo esc_html__('Add Field Group', 'pds-blocks'); ?></h4>
            <button type="button" class="modal-close pxi-close btn small square bg-transparent" aria-label="<?php echo esc_attr__('Close', 'pds-blocks'); ?>"></button>
        </div>
        <!-- Body -->
        <div class="pds-dm-form-body">
            <!-- Grid -->
            <div class="row gpx-15 gpy-15">
                <!-- Column -->
                <div class="col-12 col-md-6">
                    <label class="fs-13 mb-5 weight-bold"><?php echo esc_html__("Group Title", "pds-blocks"); ?></label>
                    <!-- Form Control -->
                    <div class="control-icon pxi-title">
                        <input type="text" name="label" class="form-control radius-sm fs-13" placeholder="<?php echo esc_html__('Label', "pds-blocks");?>">
                    </div>
                </div>
                <!-- Column -->
                <div class="col-12 col-md-6">
                    <label class="fs-13 mb-5 weight-bold"><?php echo esc_html__("Group Name/Key", "pds-blocks"); ?></label>
                    <!-- Form Control -->
                    <div class="control-icon pxi-link">
                        <input type="text" name="name" class="form-control radius-sm fs-13 pds-dm-key" placeholder="<?php echo esc_html__('Name', "pds-blocks");?>">
                    </div>
                </div>
                <!-- Column -->
                <div class="col-12">
                    <label class="fs-13 mb-5 weight-bold"><?php echo esc_html__("Data Types", "pds-blocks"); ?></label>
                    <!-- Form Control -->
                    <div class="control-icon pxi-box">
                        <select name="datatype" class="px-select form-control radius-sm fs-13" data-placeholder="<?php echo esc_html__('Data Location', "pds-blocks");?>" multiple>
                            <option value="post_types" selected data-default>Post Type</option>
                            <option value="taxonomies">Taxonomy</option>
                        </select>
                    </div>
                </div>
                <!-- Column -->
                <div class="col post-types-select">
                    <!-- Form Control -->
                    <div class="control-icon pxi-pin">
                        <select name="post_types" class="px-select form-control radius-sm fs-13" data-placeholder="<?php echo esc_html__('Post Types', "pds-blocks");?>" multiple>
                            <?php
                                $post_types = get_post_types(array('public'=> true), 'objects');
                                foreach ($post_types as $post_type) {
                                    if ($post_type->name !== "attachment") {
                                        echo '<option value="' . esc_attr($post_type->name) . '">' . esc_html($post_type->labels->name) . '</option>';
                                    }
                                };
                            ?>
                        </select>
                    </div>
                </div>
                <!-- Column -->
                <div class="col taxonomies-select">
                    <!-- Form Control -->
                    <div class="control-icon pxi-pin">
                        <select name="taxonomies" class="px-select form-control radius-sm fs-13" data-placeholder="<?php echo esc_html__('Taxonomies', "pds-blocks");?>" multiple>
                            <?php
                                $taxonomies = get_taxonomies(array('public'=> true), 'objects');
                                foreach ($taxonomies as $taxonomy) {
                                    if ($taxonomy->name !== "post_format") {
                                        echo '<option value="' . esc_attr($taxonomy->name) . '">' . esc_html($taxonomy->labels->name) . '</option>';
                                    }
                                };
                            ?>
                        </select>
                    </div>
                    <!-- // Form Control -->
                </div>
                <!-- // Column -->

                <!-- Column -->
                <div class="col-12 px-form-repeater" data-fields-key="fields">
                    <!-- Headline -->
                    <h5 class="fs-13 mb-10 weight-bold flexbox align-center-y align-between bg-offwhite-primary border-1 border-alpha-05 pd-10 pds-20 radius-sm">
                        <?php echo esc_html__("Custom Fields List", "pds-blocks"); ?>
                        <button type="button" class="btn tiny primary square radius-sm px-repeater-add pxi-plus"></button>
                    </h5>
                    <!-- Repeater Items -->
                    <div class="px-repeater-items gpy-15">
                        <!-- Repeater Row -->
                        <div class="px-form-repeater-fields px-group flow-nowrap" data-item-key="0">
                            <!-- Form Control -->
                            <div class="col-4 control-icon pxi-title">
                                <input type="text" name="label" class="form-control radius-sm fs-13" placeholder="<?php echo esc_html__('Label', "pds-blocks");?>">
                            </div>
                            <!-- Form Control -->
                            <div class="col-4 control-icon pxi-link">
                                <input type="text" name="name" class="form-control radius-sm fs-13" placeholder="<?php echo esc_html__('Name', "pds-blocks");?>">
                            </div>
                            <!-- Form Control -->
                            <div class="col-4 control-icon pxi-form-input">
                                <select name="type" class="px-select form-control radius-sm fs-13" data-placeholder="<?php echo esc_html__('Data Type', "pds-blocks");?>">
                                    <option value="text">Text</option>
                                    <option value="date">Date</option>
                                    <option value="time">Time</option>
                                    <option value="email">Email</option>
                                    <option value="number">Numbers</option>
                                    <option value="textarea">Textarea</option>
                                    <option value="select">Select</option>
                                    <option value="media-file">Media File</option>
                                    <option value="multi-select">Multi-Select</option>
                                    <option value="option-radio">Radio button</option>
                                    <option value="option-checkbox">Checkbox</option>
                                    <option value="option-switch">Switch button</option>
                                </select>
                            </div>
                            <!-- // Form Control -->
                        </div>
                        <!-- // Repeater Row -->
                    </div>
                    <!-- // Repeater Items -->
                </div>
                <!-- // Column -->
            </div>
            <!-- // Grid -->
        </div>
        <!-- Footer -->
        <div class="pds-dm-form-foot">
            <button type="button" class="modal-close btn small light radius-sm"><?php echo esc_html__('Cancel', 'pds-blocks'); ?></button>
            <button type="button" class="add-item btn small primary radius-sm"><?php echo esc_html__('Save', 'pds-blocks'); ?></button>
        </div>
    </div>
</div>
