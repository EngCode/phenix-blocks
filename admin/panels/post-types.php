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
                    <div class="col-12">
                        <label class="pds-dm-label"><?php echo esc_html__('Taxonomies', 'pds-blocks'); ?></label>
                        <select name="taxonomies" class="px-select form-control small radius-sm fs-13" data-placeholder="<?php echo esc_attr__('Tags', 'pds-blocks'); ?>" multiple>
                            <?php
                                //===> Public Taxonomies, Without Post Formats <===//
                                foreach (get_taxonomies(array('public' => true), 'objects') as $taxonomy) {
                                    if ($taxonomy->name === 'post_format') continue;
                                    echo '<option value="' . esc_attr($taxonomy->name) . '">' . esc_html($taxonomy->labels->name) . '</option>';
                                }
                            ?>
                        </select>
                        <p class="pds-dm-help"><?php echo esc_html__('None picked uses Tags.', 'pds-blocks'); ?></p>
                    </div>
                    <div class="col-12 col-md-6">
                        <label class="pds-dm-label" for="pds_types_menu_icon"><?php echo esc_html__('Menu Icon', 'pds-blocks'); ?></label>
                        <input id="pds_types_menu_icon" type="text" name="menu_icon" class="form-control small radius-sm fs-13" placeholder="category" data-icon-picker>
                    </div>
                    <div class="col-12 col-md-6">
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
                    <div class="col-12 pds-dm-switches is-grid">
                        <label class="small option-control" data-type="switch">
                                                    <input type="checkbox" name="enable" checked /><span class="switch"></span>
                                                    <span class="fs-13"><?php echo esc_html__('Enabled', 'pds-blocks'); ?></span>
                                                </label>
                        <label class="small option-control" data-type="switch">
                                                    <input type="checkbox" name="hierarchical" /><span class="switch"></span>
                                                    <span class="fs-13"><?php echo esc_html__('Hierarchical (parent and child posts)', 'pds-blocks'); ?></span>
                                                </label>
                    </div>
                </div>
            </fieldset>

            <!-- Editor (collapsed: options most items keep at their defaults) -->
            <details class="pds-dm-more">
                <summary><span class="pds-dm-more-title"><?php echo esc_html__('Editor', 'pds-blocks'); ?></span><span class="pds-dm-more-hint"><?php echo esc_html__('Supports, template lock, classic editor', 'pds-blocks'); ?></span></summary>
                <div class="row gpx-15 gpy-10">
                    <div class="col-12">
                        <label class="pds-dm-label"><?php echo esc_html__('Supports', 'pds-blocks'); ?></label>
                        <select name="supports" class="px-select form-control small radius-sm fs-13" data-placeholder="<?php echo esc_attr__('None', 'pds-blocks'); ?>" multiple>
                            <?php
                                //===> Post Type Features; the ones registered before PB-543 are on by default <===//
                                $supports = array(
                                    'title'           => array(__('Title', 'pds-blocks'), true),
                                    'editor'          => array(__('Content', 'pds-blocks'), true),
                                    'thumbnail'       => array(__('Featured Image', 'pds-blocks'), true),
                                    'excerpt'         => array(__('Excerpt', 'pds-blocks'), true),
                                    'revisions'       => array(__('Revisions', 'pds-blocks'), true),
                                    'comments'        => array(__('Comments', 'pds-blocks'), true),
                                    'page-attributes' => array(__('Page Attributes (order, parent)', 'pds-blocks'), true),
                                    'author'          => array(__('Author', 'pds-blocks'), false),
                                    'trackbacks'      => array(__('Trackbacks', 'pds-blocks'), false),
                                    'custom-fields'   => array(__('Custom Fields', 'pds-blocks'), false),
                                    'post-formats'    => array(__('Post Formats', 'pds-blocks'), false),
                                );
                                foreach ($supports as $value => $support) {
                                    echo '<option value="' . esc_attr($value) . '"' . ($support[1] ? ' selected data-default' : '') . '>' . esc_html($support[0]) . '</option>';
                                }
                            ?>
                        </select>
                    </div>
                    <div class="col-12 col-md-6">
                        <label class="pds-dm-label" for="pds_types_template_lock"><?php echo esc_html__('Template Lock', 'pds-blocks'); ?></label>
                        <select id="pds_types_template_lock" name="template_lock" class="form-control small radius-sm fs-13">
                            <option value=""><?php echo esc_html__('None', 'pds-blocks'); ?></option>
                            <option value="insert"><?php echo esc_html__('No adding or removing', 'pds-blocks'); ?></option>
                            <option value="all"><?php echo esc_html__('No changes to the layout', 'pds-blocks'); ?></option>
                            <option value="contentOnly"><?php echo esc_html__('Content only', 'pds-blocks'); ?></option>
                        </select>
                    </div>
                    <div class="col-12 pds-dm-switches is-grid">
                        <label class="small option-control" data-type="switch">
                                                    <input type="checkbox" name="disable-editor" /><span class="switch"></span>
                                                    <span class="fs-13"><?php echo esc_html__('Classic editor', 'pds-blocks'); ?></span>
                                                </label>
                    </div>
                </div>
            </details>

            <!-- URLs (collapsed: options most items keep at their defaults) -->
            <details class="pds-dm-more">
                <summary><span class="pds-dm-more-title"><?php echo esc_html__('URLs', 'pds-blocks'); ?></span><span class="pds-dm-more-hint"><?php echo esc_html__('Slugs, archive, feeds', 'pds-blocks'); ?></span></summary>
                <div class="row gpx-15 gpy-10">
                    <div class="col-12 col-md-6">
                        <label class="pds-dm-label" for="pds_types_rewrite"><?php echo esc_html__('URL Slug', 'pds-blocks'); ?></label>
                        <input id="pds_types_rewrite" type="text" name="rewrite" class="form-control small radius-sm fs-13" placeholder="projects">
                        <p class="pds-dm-help"><?php echo esc_html__('Empty uses the name.', 'pds-blocks'); ?></p>
                    </div>
                    <div class="col-12 col-md-6">
                        <label class="pds-dm-label" for="pds_types_archive_slug"><?php echo esc_html__('Archive Slug', 'pds-blocks'); ?></label>
                        <input id="pds_types_archive_slug" type="text" name="archive_slug" class="form-control small radius-sm fs-13" placeholder="projects">
                        <p class="pds-dm-help"><?php echo esc_html__('Empty uses the URL slug.', 'pds-blocks'); ?></p>
                    </div>
                    <div class="col-12 pds-dm-switches is-grid">
                        <label class="small option-control" data-type="switch">
                                                    <input type="checkbox" name="has_archive" checked /><span class="switch"></span>
                                                    <span class="fs-13"><?php echo esc_html__('Archive page', 'pds-blocks'); ?></span>
                                                </label>
                        <label class="small option-control" data-type="switch">
                                                    <input type="checkbox" name="with_front" checked /><span class="switch"></span>
                                                    <span class="fs-13"><?php echo esc_html__('Start with the permalink base', 'pds-blocks'); ?></span>
                                                </label>
                        <label class="small option-control" data-type="switch">
                                                    <input type="checkbox" name="feeds" checked /><span class="switch"></span>
                                                    <span class="fs-13"><?php echo esc_html__('RSS feeds', 'pds-blocks'); ?></span>
                                                </label>
                        <label class="small option-control" data-type="switch">
                                                    <input type="checkbox" name="pages" checked /><span class="switch"></span>
                                                    <span class="fs-13"><?php echo esc_html__('Paged archives', 'pds-blocks'); ?></span>
                                                </label>
                    </div>
                </div>
            </details>

            <!-- Visibility (collapsed: options most items keep at their defaults) -->
            <details class="pds-dm-more">
                <summary><span class="pds-dm-more-title"><?php echo esc_html__('Visibility', 'pds-blocks'); ?></span><span class="pds-dm-more-hint"><?php echo esc_html__('Public, admin, menus, REST API', 'pds-blocks'); ?></span></summary>
                <div class="row gpx-15 gpy-10">
                    <div class="col-12 pds-dm-switches is-grid">
                        <label class="small option-control" data-type="switch">
                                                    <input type="checkbox" name="public" checked /><span class="switch"></span>
                                                    <span class="fs-13"><?php echo esc_html__('Public', 'pds-blocks'); ?></span>
                                                </label>
                        <label class="small option-control" data-type="switch">
                                                    <input type="checkbox" name="publicly_queryable" checked /><span class="switch"></span>
                                                    <span class="fs-13"><?php echo esc_html__('Front-end pages (single and archive)', 'pds-blocks'); ?></span>
                                                </label>
                        <label class="small option-control" data-type="switch">
                                                    <input type="checkbox" name="exclude_from_search" /><span class="switch"></span>
                                                    <span class="fs-13"><?php echo esc_html__('Hide from site search', 'pds-blocks'); ?></span>
                                                </label>
                        <label class="small option-control" data-type="switch">
                                                    <input type="checkbox" name="show_ui" checked /><span class="switch"></span>
                                                    <span class="fs-13"><?php echo esc_html__('Admin screens', 'pds-blocks'); ?></span>
                                                </label>
                        <label class="small option-control" data-type="switch">
                                                    <input type="checkbox" name="show_in_menu" checked /><span class="switch"></span>
                                                    <span class="fs-13"><?php echo esc_html__('In the admin menu', 'pds-blocks'); ?></span>
                                                </label>
                        <label class="small option-control" data-type="switch">
                                                    <input type="checkbox" name="show_in_nav_menus" checked /><span class="switch"></span>
                                                    <span class="fs-13"><?php echo esc_html__('Available in menus', 'pds-blocks'); ?></span>
                                                </label>
                        <label class="small option-control" data-type="switch">
                                                    <input type="checkbox" name="show_in_admin_bar" checked /><span class="switch"></span>
                                                    <span class="fs-13"><?php echo esc_html__('In the admin bar "New" menu', 'pds-blocks'); ?></span>
                                                </label>
                        <label class="small option-control" data-type="switch">
                                                    <input type="checkbox" name="show_in_rest" checked /><span class="switch"></span>
                                                    <span class="fs-13"><?php echo esc_html__('REST API (needed for the block editor)', 'pds-blocks'); ?></span>
                                                </label>
                    </div>
                </div>
            </details>

            <!-- Admin (collapsed: options most items keep at their defaults) -->
            <details class="pds-dm-more">
                <summary><span class="pds-dm-more-title"><?php echo esc_html__('Admin', 'pds-blocks'); ?></span><span class="pds-dm-more-hint"><?php echo esc_html__('Menu position, permissions, REST base', 'pds-blocks'); ?></span></summary>
                <div class="row gpx-15 gpy-10">
                    <div class="col-12 col-md-6">
                        <label class="pds-dm-label" for="pds_types_menu_position"><?php echo esc_html__('Menu Position', 'pds-blocks'); ?></label>
                        <input id="pds_types_menu_position" type="number" name="menu_position" class="form-control small radius-sm fs-13" placeholder="17" min="0" max="200" step="1">
                        <p class="pds-dm-help"><?php echo esc_html__('5 is below Posts, 20 below Pages, 60 below Appearance.', 'pds-blocks'); ?></p>
                    </div>
                    <div class="col-12 col-md-6">
                        <label class="pds-dm-label" for="pds_types_capability_type"><?php echo esc_html__('Permissions Like', 'pds-blocks'); ?></label>
                        <select id="pds_types_capability_type" name="capability_type" class="form-control small radius-sm fs-13">
                            <option value="post" selected data-default><?php echo esc_html__('Posts', 'pds-blocks'); ?></option>
                            <option value="page"><?php echo esc_html__('Pages', 'pds-blocks'); ?></option>
                        </select>
                        <p class="pds-dm-help"><?php echo esc_html__('Who can edit it: the roles that can edit posts, or pages.', 'pds-blocks'); ?></p>
                    </div>
                    <div class="col-12 col-md-6">
                        <label class="pds-dm-label" for="pds_types_rest_base"><?php echo esc_html__('REST Base', 'pds-blocks'); ?></label>
                        <input id="pds_types_rest_base" type="text" name="rest_base" class="form-control small radius-sm fs-13" placeholder="projects">
                        <p class="pds-dm-help"><?php echo esc_html__('Empty uses the name: /wp-json/wp/v2/(name).', 'pds-blocks'); ?></p>
                    </div>
                    <div class="col-12">
                        <label class="pds-dm-label" for="pds_types_description"><?php echo esc_html__('Description', 'pds-blocks'); ?></label>
                        <textarea id="pds_types_description" name="description" rows="2" class="form-control small radius-sm fs-13"></textarea>
                    </div>
                    <div class="col-12 pds-dm-switches is-grid">
                        <label class="small option-control" data-type="switch">
                                                    <input type="checkbox" name="can_export" checked /><span class="switch"></span>
                                                    <span class="fs-13"><?php echo esc_html__('Included in Tools → Export', 'pds-blocks'); ?></span>
                                                </label>
                        <label class="small option-control" data-type="switch">
                                                    <input type="checkbox" name="delete_with_user" /><span class="switch"></span>
                                                    <span class="fs-13"><?php echo esc_html__('Delete with its author', 'pds-blocks'); ?></span>
                                                </label>
                    </div>
                </div>
            </details>
        </div>

        <!-- Footer -->
        <div class="pds-dm-form-foot">
            <button type="button" class="modal-close btn small light radius-sm"><?php echo esc_html__('Cancel', 'pds-blocks'); ?></button>
            <button type="button" class="add-item btn small primary radius-sm"><?php echo esc_html__('Save', 'pds-blocks'); ?></button>
        </div>
    </div>
</div>
