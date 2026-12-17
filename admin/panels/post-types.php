<?php if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif; ?>

<!-- Head and List (PB-542) -->
<?php
    pds_data_panel_head('pds_types', __('Post Types', 'pds-blocks'), __('Post types registered by Phenix Blocks. Turn one off to stop registering it; its posts stay in the database.', 'pds-blocks'), __('Add Post Type', 'pds-blocks'));
    pds_data_panel_list('pds_types', __('No post types yet. Add one to get started.', 'pds-blocks'));
?>

<!-- Post Type Form: Add and Edit (Advanced) -->
<div class="px-modal hidden align-center" id="pds_types_form" role="dialog" aria-modal="true" aria-labelledby="pds_types_form_title">
    <div class="modal-content pds-dm-form bg-white radius-md collection-form" data-type="pds_types">
        <!-- Head -->
        <div class="pds-dm-form-head">
            <h4 id="pds_types_form_title" class="fs-15 mb-0 weight-medium" data-add="<?php echo esc_attr__('Add Post Type', 'pds-blocks'); ?>" data-edit="<?php echo esc_attr__('Edit Post Type', 'pds-blocks'); ?>"><?php echo esc_html__('Add Post Type', 'pds-blocks'); ?></h4>
            <button type="button" class="modal-close pxi-close btn small square bg-transparent" aria-label="<?php echo esc_attr__('Close', 'pds-blocks'); ?>"></button>
        </div>

        <!-- Body -->
        <div class="pds-dm-form-body">
            <!-- Names -->
            <fieldset class="pds-dm-section">
                <legend><?php echo esc_html__('Names', 'pds-blocks'); ?></legend>
                <div class="row gpx-15 gpy-10">
                    <div class="col-12 col-md-6">
                        <label class="pds-dm-label" for="pds_types_label"><?php echo esc_html__('Label', 'pds-blocks'); ?></label>
                        <input id="pds_types_label" type="text" name="label" class="form-control small radius-sm fs-13" placeholder="<?php echo esc_attr__('Projects', 'pds-blocks'); ?>" required>
                    </div>
                    <div class="col-12 col-md-6">
                        <label class="pds-dm-label" for="pds_types_label_singular"><?php echo esc_html__('Singular Label', 'pds-blocks'); ?></label>
                        <input id="pds_types_label_singular" type="text" name="label-singular" class="form-control small radius-sm fs-13" placeholder="<?php echo esc_attr__('Project', 'pds-blocks'); ?>">
                    </div>
                    <div class="col-12 col-md-6">
                        <label class="pds-dm-label" for="pds_types_name"><?php echo esc_html__('Name (key)', 'pds-blocks'); ?></label>
                        <input id="pds_types_name" type="text" name="name" class="form-control small radius-sm fs-13 pds-dm-key" placeholder="projects" required maxlength="20" pattern="[a-z0-9_\-]+">
                        <p class="pds-dm-help"><?php echo esc_html__('Lowercase letters, numbers, - and _ (20 at most). It cannot change after the post type is saved.', 'pds-blocks'); ?></p>
                    </div>
                    <div class="col-12 col-md-6">
                        <label class="pds-dm-label" for="pds_types_singular"><?php echo esc_html__('Singular Name', 'pds-blocks'); ?></label>
                        <input id="pds_types_singular" type="text" name="singular" class="form-control small radius-sm fs-13" placeholder="project">
                    </div>
                </div>
            </fieldset>

            <!-- Settings -->
            <fieldset class="pds-dm-section">
                <legend><?php echo esc_html__('Settings', 'pds-blocks'); ?></legend>
                <div class="row gpx-15 gpy-10">
                    <div class="col-12 col-md-6">
                        <label class="pds-dm-label" for="pds_types_rewrite"><?php echo esc_html__('URL Slug', 'pds-blocks'); ?></label>
                        <input id="pds_types_rewrite" type="text" name="rewrite" class="form-control small radius-sm fs-13" placeholder="projects">
                    </div>
                    <div class="col-12 col-md-6">
                        <label class="pds-dm-label" for="pds_types_menu_icon"><?php echo esc_html__('Menu Icon', 'pds-blocks'); ?></label>
                        <input id="pds_types_menu_icon" type="text" name="menu_icon" class="form-control small radius-sm fs-13" placeholder="portfolio">
                        <p class="pds-dm-help"><?php echo esc_html__('A Dashicons name without "dashicons-".', 'pds-blocks'); ?></p>
                    </div>
                    <div class="col-12">
                        <label class="pds-dm-label"><?php echo esc_html__('Taxonomies', 'pds-blocks'); ?></label>
                        <select name="taxonomies" class="px-select form-control small radius-sm fs-13" data-placeholder="<?php echo esc_attr__('None', 'pds-blocks'); ?>" multiple>
                            <?php
                                //===> Public Taxonomies, Without Post Formats <===//
                                foreach (get_taxonomies(array('public' => true), 'objects') as $taxonomy) {
                                    if ($taxonomy->name === 'post_format') continue;
                                    echo '<option value="' . esc_attr($taxonomy->name) . '">' . esc_html($taxonomy->labels->name) . '</option>';
                                }
                            ?>
                        </select>
                    </div>
                    <div class="col-12">
                        <label class="pds-dm-label"><?php echo esc_html__('Template', 'pds-blocks'); ?></label>
                        <select name="template" class="px-select form-control small radius-sm fs-13" data-placeholder="<?php echo esc_attr__('Default', 'pds-blocks'); ?>">
                            <option value=""><?php echo esc_html__('Default', 'pds-blocks'); ?></option>
                            <?php
                                //===> Editor Patterns and the Inserter's Registered Patterns (PB-315) <===//
                                foreach (pds_get_template_choices() as $value => $title) {
                                    echo '<option value="' . esc_attr($value) . '">' . esc_html($title) . '</option>';
                                }
                            ?>
                        </select>
                        <p class="pds-dm-help"><?php echo esc_html__('The blocks a new post starts with.', 'pds-blocks'); ?></p>
                    </div>
                    <div class="col-12 pds-dm-switches">
                        <label class="small option-control" data-type="switch">
                            <input type="checkbox" name="hierarchical" /><span class="switch"></span>
                            <span class="fs-13"><?php echo esc_html__('Hierarchical (parent and child posts)', 'pds-blocks'); ?></span>
                        </label>
                        <label class="small option-control" data-type="switch">
                            <input type="checkbox" name="disable-editor" /><span class="switch"></span>
                            <span class="fs-13"><?php echo esc_html__('Classic editor', 'pds-blocks'); ?></span>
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
