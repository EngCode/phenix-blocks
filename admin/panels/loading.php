<?php 
    if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;
    $loadingOptions = (array) get_option('pds_loading');
    if (empty($loadingOptions["image"])) { $loadingOptions["image"] = PDS_BLOCKS_URL . 'assets/img/loading.svg'; }
    if(!isset($loadingOptions["size"])) {$loadingOptions["size"] = "3.5rem";}
?>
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

<!-- Scripts: loading screen live preview (plain JS; PxWpUploader comes from admin/scripts.js) -->
<script defer>
    document.addEventListener('DOMContentLoaded', () => {
        const preview = document.querySelector('.loading-preview'),
              on = (selector, event, callback) => document.querySelector(selector)?.addEventListener(event, callback);
        if (!preview) return;

        //====> Image Uploader <====//
        document.querySelectorAll('.px-custom-uploader .uploader-btn').forEach(button => button.addEventListener('click', PxWpUploader));

        //===> Type: image or custom code <===//
        on('#pds_loading_type', 'change', event => {
            const isImage = event.target.value === 'image';
            preview.querySelector('.loading-image')?.classList.toggle('hidden', !isImage);
            preview.querySelector('.loading-code')?.classList.toggle('hidden', isImage);
            document.querySelector('#pds_loading_code')?.classList.toggle('hidden', isImage);
        });

        //===> Text, code and background <===//
        on('#pds_loading_text', 'change', event => preview.querySelector('.loading-text').textContent = event.target.value);
        on('#pds_loading_code textarea', 'change', event => preview.querySelector('.loading-code').innerHTML = event.target.value);
        on('#pds_loading_background input', 'change', event => {
            preview.style.background = event.target.value;
            document.querySelector('#pds_loading_background .btn').style.background = event.target.value;
        });

        //===> Show or hide the text <===//
        on('#pds_loading_showText', 'change', event => preview.querySelector('.loading-text').classList.toggle('hidden', !event.target.checked));
    });
</script>
