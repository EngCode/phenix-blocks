<?php 
    if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;
    $loadingOptions = (array) get_option('pds_loading');
    if (empty($loadingOptions["image"])) { $loadingOptions["image"] = PDS_BLOCKS_URL . 'assets/img/loading.svg'; }
    if(!isset($loadingOptions["size"])) {$loadingOptions["size"] = "3.5rem";}
?>
<!-- Grid -->
<div class="row gpx-md-40 gpx-lg-50">
    <!-- Column -->
    <div class="col-12 col-md-4 w-max-320 divider-e">
        <h3 class="fs-16 mb-10"><?php echo esc_html__("Core Optimization", "pds-blocks");?></h3>
        <?php
            echo pds_toggle_controls(array(
                array(
                    "name"  => 'pds_cdn',
                    "title" => 'Phenix CDN',
                ),
                array(
                    "name"  => 'pds_admin_style',
                    "title" => 'Admin UI Style',
                ),
                array(
                    "name"  => 'jquery_remove',
                    "title" => 'Remove jQuery',
                ),
                array(
                    "name"  => 'head_cleaner',
                    "title" => 'Header Optimizer',
                ),
                array(
                    "name"  => 'blocks_optimizer',
                    "title" => 'GB Blocks Optimizer',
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

        <h3 class="fs-16 mb-10 mt-30"><?php echo esc_html__("Plugins Optimization", "pds-blocks");?></h3>
        <?php
            echo pds_toggle_controls(array(
                array(
                    "name"  => 'wpc7_cleaner',
                    "title" => 'Contact Form 7',
                ),
                array(
                    "name"  => 'newsletter_css',
                    "title" => 'Newsletter CSS',
                ),
                array(
                    "name"  => 'pds_woo_status',
                    "title" => 'Enable WooCommerce',
                ),
                array(
                    "name"  => 'pds_woo_js',
                    "title" => 'WooCommerce JS',
                ),
                array(
                    "name"  => 'pds_woo_css',
                    "title" => 'WooCommerce CSS',
                ),
            ));

            if (!class_exists('WooCommerce')) {
                echo '<p class="fs-12 color-gray mt-5">' . esc_html__("WooCommerce isn't active, so the WooCommerce options have no effect.", "pds-blocks") . '</p>';
            }
        ?>

        <h3 class="fs-16 mb-10 mt-30"><?php echo esc_html__("Updates", "pds-blocks");?></h3>
        <?php
            echo pds_toggle_controls(array(
                array(
                    "name"  => 'pds_update_prerelease',
                    "title" => __('Include pre-releases (alpha, beta)', 'pds-blocks'),
                    "value" => class_exists('PDS_Updater') && PDS_Updater::includePrereleases(),
                ),
            ));
            if (current_user_can('update_plugins')) {
                echo '<p class="fs-12 color-gray mt-5">' . esc_html__('Updates come from the plugin\'s GitHub releases (1.x only).', 'pds-blocks') . ' <a href="' . esc_url(wp_nonce_url(admin_url('admin-post.php?action=pds_check_updates'), 'pds_check_updates')) . '">' . esc_html__('Check for updates now', 'pds-blocks') . '</a></p>';
            }
        ?>
    </div>
    <!-- Column -->
    <div class="col col-12 col-md-8">
        <!-- Loading Screen -->
        <h3 class="fs-16 mb-10"><?php echo esc_html__("Loading Screen", "pds-blocks");?></h3>
        <?php echo pds_toggle_controls(array(array("name" => 'pds_loading_enable', "title" => __('Enable Loading Screen', 'pds-blocks')))); ?>
        <p class="fs-12 color-gray mb-15"><?php echo esc_html__("Shows a full-screen overlay until the page is ready. It always disappears after 2.5 seconds, and never shows in the editor.", "pds-blocks"); ?></p>
        <div class="row gpy-30">
            <!-- Preview -->
            <div class="col-12 col-md-5 col-xl-6">
                <div class="loading-preview mb-5 position-rv tx-align-center border-1 border-solid border-alpha-15" style="padding-bottom: 60%; background: <?php echo esc_attr($loadingOptions["background"]); ?>;">
                    <div class="loading-content position-ab pos-center">
                        <!-- Image -->
                        <img class="loading-image <?php if ($loadingOptions["type"] == "code") { echo esc_attr("hidden"); } ?>" width="50" src="<?php echo esc_attr($loadingOptions["image"]); ?>" alt="<?php echo esc_html__('Loading', "pds-blocks");?>" />
                        <!-- Code -->
                        <div class="loading-code <?php if ($loadingOptions["type"] == "image") { echo esc_attr("hidden"); } ?>">
                            <?php echo wp_kses_post($loadingOptions["code"]); ?>
                        </div>
                        <!-- Paragraph -->
                        <p class="loading-text <?php if(isset($loadingOptions["showText"]) && $loadingOptions["showText"] !== "on") { echo esc_attr("hidden"); } ?>" style="margin-bottom: 0; font-size: 13px; padding: 10px 5px;"><?php echo esc_html($loadingOptions["text"]); ?></p>
                    </div>
                </div>
                <!-- Note -->
                <p class="fs-12 color-gray"><?php echo esc_html__("Loading Screen Live Preview." ,"pds-blocks"); ?></p>
            </div>
            <!-- Controls -->
            <div class="col-12 col-md-7 col-xl-6">
                <div class="pd-25 radius-sm bg-alpha-05">
                    <!-- Type and Image -->
                    <label class="fs-14 weight-strong mb-5"><?php echo esc_html__("Type", "pds-blocks"); ?></label>
                    <div class="row gpx-10 flow-nowrap">
                        <!-- Loading Type -->
                        <div class="col">
                            <select id="pds_loading_type" name="pds_loading[type]" value="<?php echo esc_attr( $loadingOptions["type"] ); ?>" class="mb-20 px-select form-control small radius-sm">
                                <option value="image" <?php selected(isset($loadingOptions["type"]) ? $loadingOptions["type"] : 'image', 'image'); ?>>Image</option>
                                <option value="code" <?php selected(isset($loadingOptions["type"]) ? $loadingOptions["type"] : 'image', 'code'); ?>>Custom Code</option>
                            </select>
                        </div>
                        <!-- Image Uploader -->
                        <div class="col-auto px-custom-uploader">
                            <button type="button" class="uploader-btn btn <?php if ($loadingOptions["type"] == "image") {echo esc_attr( "primary");} else {echo esc_attr( "gray");} ?> small radius-sm"><?php echo esc_html__("Change Image", "pds-blocks"); ?></button>
                            <input id="pds_loading_image" type="hidden" name="pds_loading[image]" class="uploader-input" value="<?php echo esc_attr($loadingOptions["image"]); ?>" />
                        </div>
                    </div>

                    <!-- Text and Background -->
                    <div class="row gpx-10">
                        <!-- Loading Text -->
                        <div class="col-4">
                            <label class="fs-14 weight-strong mb-5"><?php echo esc_html__("Text", "pds-blocks"); ?></label>
                            <input id="pds_loading_text" name="pds_loading[text]" value="<?php echo esc_attr($loadingOptions["text"]); ?>" type="text" class="form-control small radius-sm mb-10" />
                        </div>
                        <!-- Loading Text -->
                        <div class="col-4">
                            <label class="fs-14 weight-strong mb-5"><?php echo esc_html__("Size", "pds-blocks"); ?></label>
                            <input id="pds_loading_size" name="pds_loading[size]" value="<?php echo esc_attr($loadingOptions["size"]); ?>" type="text" class="form-control small radius-sm mb-10" />
                        </div>
                        <!-- Loading Background -->
                        <div class="col-4" id="pds_loading_background">
                            <label class="fs-14 weight-strong mb-5"><?php echo esc_html__("Background", "pds-blocks"); ?></label>
                            <div class="px-group flexbox flow-nowrap mb-10">
                                <span class="btn square small border-1 border-solid border-alpha-15" style="background: <?php echo esc_attr($loadingOptions["background"]); ?>"></span>
                                <input name="pds_loading[background]" value="<?php echo esc_attr($loadingOptions["background"]); ?>" type="text" class="form-control small radius-sm col-8 col" />
                            </div>
                        </div>
                    </div>

                    <!-- Group -->
                    <div class="flexbox align-between">
                        <!-- Switch Button -->
                        <label class="mb-0 small fs-14 option-control flexbox align-center-y weight-medium pds-5" data-type="switch">
                            <input id="pds_loading_showText" type="checkbox" name="pds_loading[showText]" <?php if (isset($loadingOptions["showText"]) && $loadingOptions["showText"] === "on") {echo 'checked';} ?> />
                            <span class="switch"></span>
                            <span class="me-5"><?php echo esc_html__("Show Loading Text", "pds-blocks"); ?></span>
                        </label>
                        <!-- Switch Button -->
                        <label class="mb-0 small fs-14 option-control flexbox align-center-y weight-medium pds-5" data-type="switch">
                            <input id="pds_loading_theme" type="checkbox" name="pds_loading[theme]" <?php if (isset($loadingOptions["theme"]) && $loadingOptions["theme"] === "on") {echo 'checked';} ?> />
                            <span class="switch"></span>
                            <span class="me-5"><?php echo esc_html__("Custom Loading", "pds-blocks"); ?></span>
                        </label>
                        <!-- Switch Button -->
                        <label class="mb-0 small fs-14 option-control flexbox align-center-y weight-medium pds-5" data-type="switch">
                            <input id="pds_loading_progressBar" type="checkbox" name="pds_loading[progressBar]" <?php if (isset($loadingOptions["progressBar"]) && $loadingOptions["progressBar"] === "on") {echo 'checked';} ?> />
                            <span class="switch"></span>
                            <span class="me-5"><?php echo esc_html__("Show Progress Bar", "pds-blocks"); ?></span>
                        </label>
                    </div>
                    <!-- // Group -->

                    <!-- Loading Code -->
                    <div id="pds_loading_code" class="<?php if ($loadingOptions["type"] == "image") : ?>hidden<?php endif; ?>">
                        <label class="fs-14 weight-strong mb-5"><?php echo esc_html__("Custom Code", "pds-blocks"); ?></label>
                        <textarea name="pds_loading[code]" class="form-control radius-sm">
                            <?php echo wp_kses_post($loadingOptions["code"]); ?>
                        </textarea>
                    </div>
                    <!-- Loading Code -->
                </div>
            </div>
            <!-- // Controls -->
        </div>

        <!-- Other Options -->
        <div class="pdt-20 divider-t">
            <h3 class="fs-16 mb-10"><?php echo esc_html__("Other Options", "pds-blocks");?></h3>
            <!-- Row -->
            <div class="row gpy-20">
                <!-- Column -->
                <div class="col-4">
                    <!-- Control Label -->
                    <label class="mb-10 weight-medium fs-14"><?php echo esc_html__("Post Excerpt Length","pds-blocks"); ?></label>
                    <!-- Form Control -->
                    <input type="number" class="form-control radius-sm fs-13" name="excerpt_length" value="<?php echo get_option("excerpt_length") ? esc_attr(get_option("excerpt_length")) : 175; ?>" />
                </div>
                <!-- // Column -->
            </div>
        </div>

        <!-- Image Sizes -->
        <div class="pdt-20 mt-20 divider-t">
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
                <div class="col-6 col-md-4">
                    <label class="small option-control flexbox align-center-y fs-14" data-type="checkbox">
                        <input type="checkbox" name="pds_image_sizes[]" value="<?php echo esc_attr($size_name); ?>" <?php checked(in_array($size_name, $allowed_sizes, true)); ?> />
                        <span class="checkbox"></span>
                        <span class="ms-5"><?php echo esc_html($size_name); ?> <small class="color-gray">(<?php echo esc_html((int) $size_data['width'] . '×' . (int) $size_data['height']); ?>)</small></span>
                    </label>
                </div>
                <?php endforeach; ?>
            </div>
        </div>
    </div>
    <!-- // Column -->
</div>
<!-- // Grid -->

<!-- Scripts -->
<script defer>
    document.addEventListener('DOMContentLoaded', ready => {
        //====> Phenix Uploader <====//
        Phenix('.px-custom-uploader .uploader-btn').on("click", PxWpUploader);

        //===> Loading Live Preview <===//
        Phenix('#pds_loading_type').on("change", isChanged => {
            //===> Get the Value <===//
            let value = isChanged.target.value;

            //===> Check if the Value is "image" <===//
            if(value == "image") {
                //===> Show the Image Controls <===//
                Phenix(".loading-preview .loading-image").removeClass("hidden");
                Phenix(".loading-preview .loading-code, #pds_loading_code").addClass("hidden");
            } else {
                //===> Show the Code Controls <===//
                Phenix(".loading-preview .loading-image").addClass("hidden");
                Phenix(".loading-preview .loading-code, #pds_loading_code").removeClass("hidden");
            }
        });

        Phenix('#pds_loading_text').on("change", isChanged => {
            //===> Get the Value <===//
            let value = isChanged.target.value;
            //===> Change the Preview <===//
            document.querySelector(".loading-preview .loading-text").innerHTML = value;
        });

        Phenix('#pds_loading_code textarea').on("change", isChanged => {
            //===> Get the Value <===//
            let value = isChanged.target.value;
            //===> Change the Preview <===//
            document.querySelector(".loading-preview .loading-code").innerHTML = value;
        });

        Phenix('#pds_loading_background input').on("change", isChanged => {
            //===> Get the Value <===//
            let value = isChanged.target.value;
            //===> Change the Preview <===//
            document.querySelector(".loading-preview").style.background = value;
            document.querySelector("#pds_loading_background .btn").style.background = value;
        });

        Phenix('#pds_loading_showText').on("change", isChanged => {
            //===> Get the Value <===//
            let checked = isChanged.target.checked;
            //===> Change the Preview <===//
            if (checked === false) {
                document.querySelector(".loading-preview .loading-text").classList.add("hidden");
            } else {
                document.querySelector(".loading-preview .loading-text").classList.remove("hidden");
            }
        });
    });
</script>