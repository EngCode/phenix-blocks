<?php if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif; ?>

<!-- Head and List (PB-542) -->
<?php
    pds_data_panel_head('pds_taxonomies', __('Taxonomies', 'pds-blocks'), __('Taxonomies registered by Phenix Blocks, and the post types they group.', 'pds-blocks'), __('Add Taxonomy', 'pds-blocks'));
    pds_data_panel_list('pds_taxonomies', __('No taxonomies yet. Add one to get started.', 'pds-blocks'));
?>

<!-- Taxonomy Form: Add and Edit (Advanced) -->
<div class="px-modal hidden align-center" id="pds_taxonomies_form" role="dialog" aria-modal="true" aria-labelledby="pds_taxonomies_form_title">
    <div class="modal-content pds-dm-form bg-white radius-md collection-form" data-type="pds_taxonomies">
        <!-- Head -->
        <div class="pds-dm-form-head">
            <h4 id="pds_taxonomies_form_title" class="fs-15 mb-0 weight-medium" data-add="<?php echo esc_attr__('Add Taxonomy', 'pds-blocks'); ?>" data-edit="<?php echo esc_attr__('Edit Taxonomy', 'pds-blocks'); ?>"><?php echo esc_html__('Add Taxonomy', 'pds-blocks'); ?></h4>
            <button type="button" class="modal-close pxi-close btn small square bg-transparent" aria-label="<?php echo esc_attr__('Close', 'pds-blocks'); ?>"></button>
        </div>

        <!-- Body -->
        <div class="pds-dm-form-body">
            <!-- Names -->
            <fieldset class="pds-dm-section">
                <legend><?php echo esc_html__('Names', 'pds-blocks'); ?></legend>
                <div class="row gpx-15 gpy-10">
                    <div class="col-12 col-md-6">
                        <label class="pds-dm-label" for="pds_taxonomies_label"><?php echo esc_html__('Label', 'pds-blocks'); ?></label>
                        <input id="pds_taxonomies_label" type="text" name="label" class="form-control small radius-sm fs-13" placeholder="<?php echo esc_attr__('Project Types', 'pds-blocks'); ?>" required>
                    </div>
                    <div class="col-12 col-md-6">
                        <label class="pds-dm-label" for="pds_taxonomies_label_singular"><?php echo esc_html__('Singular Label', 'pds-blocks'); ?></label>
                        <input id="pds_taxonomies_label_singular" type="text" name="label-singular" class="form-control small radius-sm fs-13" placeholder="<?php echo esc_attr__('Project Type', 'pds-blocks'); ?>">
                    </div>
                    <div class="col-12 col-md-6">
                        <label class="pds-dm-label" for="pds_taxonomies_name"><?php echo esc_html__('Name (key)', 'pds-blocks'); ?></label>
                        <input id="pds_taxonomies_name" type="text" name="name" class="form-control small radius-sm fs-13 pds-dm-key" placeholder="project-type" required maxlength="32" pattern="[a-z0-9_\-]+">
                        <p class="pds-dm-help"><?php echo esc_html__('Lowercase letters, numbers, - and _ (32 at most). It cannot change after the taxonomy is saved.', 'pds-blocks'); ?></p>
                    </div>
                    <div class="col-12 col-md-6">
                        <label class="pds-dm-label" for="pds_taxonomies_singular"><?php echo esc_html__('Singular Name', 'pds-blocks'); ?></label>
                        <input id="pds_taxonomies_singular" type="text" name="singular" class="form-control small radius-sm fs-13" placeholder="project-type">
                    </div>
                </div>
            </fieldset>

            <!-- Settings -->
            <fieldset class="pds-dm-section">
                <legend><?php echo esc_html__('Settings', 'pds-blocks'); ?></legend>
                <div class="row gpx-15 gpy-10">
                    <div class="col-12">
                        <label class="pds-dm-label"><?php echo esc_html__('Post Types', 'pds-blocks'); ?></label>
                        <select name="post_types" class="px-select form-control small radius-sm fs-13" data-placeholder="<?php echo esc_attr__('None', 'pds-blocks'); ?>" multiple>
                            <?php
                                //===> Public Post Types, Without Media <===//
                                foreach (get_post_types(array('public' => true), 'objects') as $post_type) {
                                    if ($post_type->name === 'attachment') continue;
                                    echo '<option value="' . esc_attr($post_type->name) . '">' . esc_html($post_type->labels->name) . '</option>';
                                }
                            ?>
                        </select>
                    </div>
                    <div class="col-12 pds-dm-switches">
                        <label class="small option-control" data-type="switch">
                            <input type="checkbox" name="hierarchical" checked /><span class="switch"></span>
                            <span class="fs-13"><?php echo esc_html__('Hierarchical (like categories)', 'pds-blocks'); ?></span>
                        </label>
                        <label class="small option-control" data-type="switch">
                            <input type="checkbox" name="enable" checked /><span class="switch"></span>
                            <span class="fs-13"><?php echo esc_html__('Enabled', 'pds-blocks'); ?></span>
                        </label>
                    </div>
                </div>
            </fieldset>
        </div>

        <!-- Footer -->
        <div class="pds-dm-form-foot">
            <button type="button" class="modal-close btn small light radius-sm"><?php echo esc_html__('Cancel', 'pds-blocks'); ?></button>
            <button type="button" class="add-item btn small primary radius-sm"><?php echo esc_html__('Save', 'pds-blocks'); ?></button>
        </div>
    </div>
</div>
