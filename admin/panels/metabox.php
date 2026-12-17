<?php
    if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;
?>

<!-- Head and List (PB-542) -->
<?php
    pds_data_panel_head('pds_metabox', __('Custom Fields', 'pds-blocks'), __('Groups of custom fields shown on posts and terms. Each group is a box with its own fields.', 'pds-blocks'), __('Add Field Group', 'pds-blocks'));
    pds_data_panel_list('pds_metabox', __('No field groups yet. Add one to get started.', 'pds-blocks'));
?>

<!-- Field Group Builder (PB-545): a full-screen form, group settings on the side and the fields list in the main area -->
<div class="px-modal hidden align-center" id="pds_metabox_form" role="dialog" aria-modal="true" aria-labelledby="pds_metabox_form_title">
    <div class="modal-content pds-dm-form is-full bg-white radius-md collection-form" data-type="pds_metabox">
        <!-- Head -->
        <div class="pds-dm-form-head">
            <h4 id="pds_metabox_form_title" class="fs-15 mb-0 weight-medium" data-add="<?php echo esc_attr__('Add Field Group', 'pds-blocks'); ?>" data-edit="<?php echo esc_attr__('Edit Field Group', 'pds-blocks'); ?>"><?php echo esc_html__('Add Field Group', 'pds-blocks'); ?></h4>
            <button type="button" class="modal-close pxi-close btn small square bg-transparent" aria-label="<?php echo esc_attr__('Close', 'pds-blocks'); ?>"></button>
        </div>

        <!-- Body -->
        <div class="pds-dm-form-body pds-fb-layout">
            <!-- Fields List: rendered by admin/field-builder.js -->
            <?php
                $pds_fb_post_types = array();
                foreach (get_post_types(array('public' => true), 'objects') as $post_type) {
                    if ($post_type->name !== 'attachment') $pds_fb_post_types[] = array($post_type->name, $post_type->labels->name);
                }
            ?>
            <div class="pds-fb" data-field-builder data-post-types="<?php echo esc_attr(wp_json_encode($pds_fb_post_types)); ?>">
                <div class="pds-fb-head">
                    <h5 class="pds-fb-title"><?php echo esc_html__('Fields', 'pds-blocks'); ?> <span class="pds-dm-chip is-count pds-fb-count">0</span></h5>
                    <button type="button" class="pds-fb-add btn small primary radius-sm pxi-plus"><?php echo esc_html__('Add Field', 'pds-blocks'); ?></button>
                </div>
                <ol class="pds-fb-list reset-list"></ol>
                <p class="pds-fb-empty"><?php echo esc_html__('No fields yet. Add the first one.', 'pds-blocks'); ?></p>
            </div>

            <!-- Group Settings -->
            <aside class="pds-fb-aside">
                <!-- Names -->
                <fieldset class="pds-dm-section">
                    <legend><?php echo esc_html__('Group', 'pds-blocks'); ?></legend>
                    <label class="pds-dm-label" for="pds_metabox_label"><?php echo esc_html__('Group Title', 'pds-blocks'); ?></label>
                    <input type="text" id="pds_metabox_label" name="label" class="form-control radius-sm fs-13" required>
                    <label class="pds-dm-label" for="pds_metabox_name"><?php echo esc_html__('Group Key', 'pds-blocks'); ?></label>
                    <input type="text" id="pds_metabox_name" name="name" class="form-control radius-sm fs-13 pds-dm-key" required pattern="[a-z0-9_\-]+" maxlength="40">
                    <p class="pds-dm-help"><?php echo esc_html__('Lowercase letters, numbers, - and _. It cannot change after the group is saved.', 'pds-blocks'); ?></p>
                    <div class="pds-dm-switches">
                        <label class="small option-control" data-type="switch">
                            <input type="checkbox" name="enable" checked><span class="switch"></span>
                            <span class="fs-13"><?php echo esc_html__('Enabled', 'pds-blocks'); ?></span>
                        </label>
                    </div>
                </fieldset>

                <!-- Location -->
                <fieldset class="pds-dm-section">
                    <legend><?php echo esc_html__('Show On', 'pds-blocks'); ?></legend>
                    <label class="pds-dm-label"><?php echo esc_html__('Screens', 'pds-blocks'); ?></label>
                    <select name="datatype" class="px-select form-control radius-sm fs-13" data-placeholder="<?php echo esc_attr__('Screens', 'pds-blocks'); ?>" multiple>
                        <option value="post_types" selected data-default><?php echo esc_html__('Posts', 'pds-blocks'); ?></option>
                        <option value="taxonomies"><?php echo esc_html__('Terms', 'pds-blocks'); ?></option>
                    </select>
                    <label class="pds-dm-label"><?php echo esc_html__('Post Types', 'pds-blocks'); ?></label>
                    <select name="post_types" class="px-select form-control radius-sm fs-13" data-placeholder="<?php echo esc_attr__('Post Types', 'pds-blocks'); ?>" multiple>
                        <?php
                            foreach (get_post_types(array('public' => true), 'objects') as $post_type) {
                                if ($post_type->name === 'attachment') continue;
                                echo '<option value="'.esc_attr($post_type->name).'">'.esc_html($post_type->labels->name).'</option>';
                            }
                        ?>
                    </select>
                    <label class="pds-dm-label"><?php echo esc_html__('Taxonomies', 'pds-blocks'); ?></label>
                    <select name="taxonomies" class="px-select form-control radius-sm fs-13" data-placeholder="<?php echo esc_attr__('Taxonomies', 'pds-blocks'); ?>" multiple>
                        <?php
                            foreach (get_taxonomies(array('public' => true), 'objects') as $taxonomy) {
                                if ($taxonomy->name === 'post_format') continue;
                                echo '<option value="'.esc_attr($taxonomy->name).'">'.esc_html($taxonomy->labels->name).'</option>';
                            }
                        ?>
                    </select>
                    <label class="pds-dm-label" for="pds_metabox_position"><?php echo esc_html__('Box Position', 'pds-blocks'); ?></label>
                    <select id="pds_metabox_position" name="position" class="form-control radius-sm fs-13">
                        <option value="side" selected data-default><?php echo esc_html__('Sidebar', 'pds-blocks'); ?></option>
                        <option value="normal"><?php echo esc_html__('Under the content', 'pds-blocks'); ?></option>
                        <option value="advanced"><?php echo esc_html__('Under the content, after other boxes', 'pds-blocks'); ?></option>
                    </select>
                    <p class="pds-dm-help"><?php echo esc_html__('Where the box sits on post screens. Term screens list the fields under the term form.', 'pds-blocks'); ?></p>
                </fieldset>
            </aside>
        </div>

        <!-- Footer -->
        <div class="pds-dm-form-foot">
            <button type="button" class="modal-close btn small light radius-sm"><?php echo esc_html__('Cancel', 'pds-blocks'); ?></button>
            <button type="button" class="add-item btn small primary radius-sm"><?php echo esc_html__('Save', 'pds-blocks'); ?></button>
        </div>
    </div>
</div>
