<?php
    if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

    //===> Phenix Main Fonts <===//
    $fonts_list = [
        "somar-sans" => "Somar Sans",
        "somar-rounded" => "Somar Rounded",
    ];

    //===> Theme Fonts: the CSS files in the theme's fonts/ folder <===//
    foreach (pds_theme_fonts() as $slug => $font) {
        $fonts_list[$slug] = $font['name'] . ' (' . esc_html__('Theme', 'pds-blocks') . ')';
    }

    //===> Custom Fonts: added below by name and CSS URL <===//
    $custom_fonts = pds_custom_fonts();
    foreach ($custom_fonts as $slug => $font) {
        $fonts_list[$slug] = $font['name'] . ' (' . esc_html__('Custom', 'pds-blocks') . ')';
    }

    //===> Icon Fonts <===//
    $fonts_list_icon = [
        "none" => "None (Disable Icon Font)",
        "ui-icons-straight" => "UI Icons Straight",
        "ui-icons-rounded" => "UI Icons Rounded",
        "fontawesome-6-free" => "Font Awesome v6 Free",
        "fontawesome-7-free" => "Font Awesome v7 Free",
    ];

    //===> Get Current Fonts <===//
    $current_fonts = (array) get_option("pds_fonts");
    $current_fonts['icon'] = (array) get_option("pds_icon_font");

    //===> Get Google Fonts <===//
    if (get_option("pds_gfonts") === "on") {
        $google_fonts = null;
        $api_key = (string) get_option('pds_gfonts_api_key');

        //===> With the site's own API key: the live list, cached for 7 days <===//
        if ($api_key) {
            $cached_fonts = get_transient('pds_google_fonts_list');
            if (is_array($cached_fonts)) {
                $google_fonts = $cached_fonts;
            } else {
                $json_data = wp_remote_get("https://www.googleapis.com/webfonts/v1/webfonts?key=" . urlencode($api_key));
                $json_array = is_wp_error($json_data) ? null : json_decode(wp_remote_retrieve_body($json_data));
                if ($json_array && isset($json_array->items)) {
                    $google_fonts = array();
                    foreach ($json_array->items as $value) { $google_fonts[$value->family] = $value->family; }
                    set_transient('pds_google_fonts_list', $google_fonts, 7 * DAY_IN_SECONDS);
                }
            }
        }

        //===> No key, or the API failed: the bundled list (npm run fonts:google), with no request <===//
        if (!$google_fonts) {
            $bundled = json_decode((string) file_get_contents(PDS_BLOCKS_PATH . 'assets/json/google-fonts.json'), true);
            $google_fonts = is_array($bundled) ? array_combine($bundled, $bundled) : array();
        }

        //===> Merge with Local Fonts <===//
        $fonts_list = array_merge($fonts_list, $google_fonts);
    }
?>
<!-- Grid -->
<div class="row">
    <!-- Column -->
    <div class="col-12 col-md-4 border-reset divider-s">
        <div class="pd-20 border-1 border-alpha-15 border-dashed bg-offwhite-primary radius-sm">
            <!-- Control Label -->
            <label class="mb-10 weight-medium fs-14"><?php echo esc_html__("Primary Font","pds-blocks"); ?> (LTR)</label>
            <!-- Form Control -->
            <div class="control-icon pxi-typography mb-5">
                <select name="pds_fonts[primary]" value="<?php echo esc_attr($current_fonts["primary"]);?>" class="px-select form-control radius-sm fs-13" data-search="1" data-placeholder="<?php echo esc_attr__('Primary Font', 'pds-blocks'); ?>">
                    <?php 
                        foreach ($fonts_list as $key => $value) {
                            $is_selected = "";
                            if ($current_fonts["primary"] === $key) { $is_selected = "selected"; }
                            echo '<option value="' . esc_attr($key) . '"' . selected($is_selected, 'selected', false) . '>' . esc_html($value) . '</option>';
                        }
                    ?>
                </select>
            </div>
            <p class="control-hint mb-20 color-gray fs-12"><?php echo esc_html__("Select a Primary Font for all Headlines and Titles.","pds-blocks");?></p>
    
            <!-- Control Label -->
            <label class="mb-10 weight-medium fs-14"><?php echo esc_html__("Secondary Font","pds-blocks"); ?> (LTR)</label>
            <!-- Form Control -->
            <div class="control-icon pxi-typography mb-5">
                <select name="pds_fonts[secondary]" value="<?php echo esc_attr($current_fonts["secondary"]);?>" class="px-select form-control radius-sm fs-13" data-search="1" data-placeholder="<?php echo esc_attr__('Secondary Font', 'pds-blocks'); ?>">
                    <?php 
                        foreach ($fonts_list as $key => $value) {
                            $is_selected = "";
                            if ($current_fonts["secondary"] === $key) { $is_selected = "selected"; }
                            echo '<option value="' . esc_attr($key) . '"' . selected($is_selected, 'selected', false) . '>' . esc_html($value) . '</option>';
                        }
                    ?>
                </select>
            </div>
            <p class="control-hint color-gray fs-12"><?php echo esc_html__("Select a Secondary Font for all other text on the website.","pds-blocks");?></p>
    
            <!-- Control Label -->
            <label class="mb-10 weight-medium fs-14"><?php echo esc_html__("Style Font","pds-blocks"); ?> (LTR)</label>
            <!-- Form Control -->
            <div class="control-icon pxi-typography mb-5">
                <select name="pds_fonts[style]" class="px-select form-control radius-sm fs-13" data-search="1" data-placeholder="<?php echo esc_attr__('Style Font', 'pds-blocks'); ?>">
                    <?php 
                        foreach ($fonts_list as $key => $value) {
                            $is_selected = "";
                            if (isset($current_fonts["style"]) && $current_fonts["style"] === $key || $current_fonts["primary"] === $key) { $is_selected = "selected"; }
                            echo '<option value="' . esc_attr($key) . '"' . selected($is_selected, 'selected', false) . '>' . esc_html($value) . '</option>';
                        }
                    ?>
                </select>
            </div>
            <p class="control-hint color-gray fs-12"><?php echo esc_html__("Select a Style Font for special cases.","pds-blocks");?></p>
        </div>
    </div>
    <!-- Column -->
    <div class="col-12 col-md-4 border-reset divider-s">
        <div class="pd-20 border-1 border-alpha-15 border-dashed bg-offwhite-primary radius-sm">
            <!-- Control Label -->
            <label class="mb-10 weight-medium fs-14"><?php echo esc_html__("Primary Font","pds-blocks"); ?> (RTL)</label>
            <!-- Form Control -->
            <div class="control-icon pxi-typography mb-5">
                <select name="pds_fonts[primary_rtl]" value="<?php echo esc_attr($current_fonts["primary_rtl"]);?>" class="px-select form-control radius-sm fs-13" data-search="1" data-placeholder="<?php echo esc_attr__('Primary Font', 'pds-blocks'); ?>">
                    <?php 
                        foreach ($fonts_list as $key => $value) {
                            $is_selected = "";
                            if ($current_fonts["primary_rtl"] === $key) { $is_selected = "selected"; }
                            echo '<option value="' . esc_attr($key) . '"' . selected($is_selected, 'selected', false) . '>' . esc_html($value) . '</option>';
                        }
                    ?>
                </select>
            </div>
            <p class="control-hint mb-20 color-gray fs-12"><?php echo esc_html__("Select a Primary Font for all Headlines and Titles.","pds-blocks");?></p>
    
            <!-- Control Label -->
            <label class="mb-10 weight-medium fs-14"><?php echo esc_html__("Secondary Font","pds-blocks"); ?> (RTL)</label>
            <!-- Form Control -->
            <div class="control-icon pxi-typography mb-5">
                <select name="pds_fonts[secondary_rtl]" value="<?php echo esc_attr($current_fonts["secondary_rtl"]);?>" class="px-select form-control radius-sm fs-13" data-search="1" data-placeholder="<?php echo esc_attr__('Secondary Font', 'pds-blocks'); ?>">
                    <?php 
                        foreach ($fonts_list as $key => $value) {
                            $is_selected = "";
                            if ($current_fonts["secondary_rtl"] === $key) { $is_selected = "selected"; }
                            echo '<option value="' . esc_attr($key) . '"' . selected($is_selected, 'selected', false) . '>' . esc_html($value) . '</option>';
                        }
                    ?>
                </select>
            </div>
            <p class="control-hint color-gray fs-12"><?php echo esc_html__("Select a Secondary Font for all other text on the website.","pds-blocks");?></p>
            
            <!-- Control Label -->
            <label class="mb-10 weight-medium fs-14"><?php echo esc_html__("Style Font","pds-blocks"); ?> (RTL)</label>
            <!-- Form Control -->
            <div class="control-icon pxi-typography mb-5">
                <select name="pds_fonts[style_rtl]" class="px-select form-control radius-sm fs-13" data-search="1" data-placeholder="<?php echo esc_attr__('Style Font', 'pds-blocks'); ?>">
                    <?php 
                        foreach ($fonts_list as $key => $value) {
                            $is_selected = "";
                            if (isset($current_fonts["style_rtl"]) && $current_fonts["style_rtl"] === $key || $current_fonts["primary_rtl"] === $key) { $is_selected = "selected"; }
                            echo '<option value="' . esc_attr($key) . '"' . selected($is_selected, 'selected', false) . '>' . esc_html($value) . '</option>';
                        }
                    ?>
                </select>
            </div>
            <p class="control-hint color-gray fs-12"><?php echo esc_html__("Select a Style Font for special cases.","pds-blocks");?></p>
        </div>
    </div>
    <!-- Column -->
    <div class="col-12 col-md-4 border-reset divider-s">
        <!-- Control Label -->
        <label class="mb-10 weight-medium fs-14"><?php echo esc_html__("Icons Font","pds-blocks"); ?></label>
        <!-- Form Control -->
        <div class="control-icon pxi-star-half mb-15">
            <select name="pds_icon_font" value="<?php echo esc_attr(get_option("pds_icon_font"));?>" class="px-select form-control radius-sm fs-13" data-placeholder="<?php echo esc_attr__('Icons Font', 'pds-blocks'); ?>">
                <?php
                    //===> Saved font is selected; old names map like phenix_assets() does; anything else shows the default (fontawesome-7-free) <===//
                    $current_icon_font = (string) get_option("pds_icon_font");
                    $legacy_icon_fonts = array('fontawesome-5' => 'fontawesome-6-free', 'fontawesome-5-free' => 'fontawesome-6-free', 'fontawesome-6' => 'fontawesome-6-free', 'fontawesome-5-pro' => 'fontawesome-6-free', 'fontawesome-6-pro' => 'fontawesome-6-free', 'fontawesome-7-pro' => 'fontawesome-7-free', 'ui-icons' => 'ui-icons-straight');
                    if (isset($legacy_icon_fonts[$current_icon_font])) { $current_icon_font = $legacy_icon_fonts[$current_icon_font]; }
                    if (!isset($fonts_list_icon[$current_icon_font])) { $current_icon_font = "fontawesome-7-free"; }
                    foreach ($fonts_list_icon as $key => $value) {
                        $is_selected = "";
                        if ($key === $current_icon_font) { $is_selected = "selected"; }
                        echo '<option value="' . esc_attr($key) . '"' . selected($is_selected, 'selected', false) . '>' . esc_html($value) . '</option>';
                    }
                ?>
            </select>
        </div>
        <!-- Divider -->
        <div class="pdt-10 mb-10 divider-b"></div>
        <?php
            pds_toggle_controls(array(
                array(
                    "name"  => 'pds_gfonts',
                    "title" => __('Enable Google Fonts', 'pds-blocks'),
                )
            ));
        ?>
    </div>
    <!-- // Column -->

    <!-- Custom Fonts -->
    <div class="col-12 mt-20">
        <div class="pd-20 border-1 border-alpha-15 border-dashed bg-offwhite-primary radius-sm">
            <!-- Headline -->
            <label class="mb-5 weight-medium fs-14"><?php echo esc_html__("Custom Fonts", "pds-blocks"); ?></label>
            <p class="control-hint mb-15 color-gray fs-12"><?php echo esc_html__("Add a font by its name and the URL of a CSS file with its @font-face rules (or a Google Fonts CSS link). The name must match the font-family in that file. Save, then pick it above. Clear a name to remove its font.", "pds-blocks"); ?></p>
            <?php
                //===> Saved Fonts and One Empty Row <===//
                $custom_rows   = array_values($custom_fonts);
                $custom_rows[] = array('name' => '', 'url' => '');
                foreach ($custom_rows as $index => $font) :
            ?>
            <!-- Row -->
            <div class="row gpx-10 mb-10">
                <!-- Form Control -->
                <div class="col-12 col-md-4 control-icon pxi-typography">
                    <input type="text" name="pds_custom_fonts[<?php echo esc_attr($index); ?>][name]" value="<?php echo esc_attr($font['name']); ?>" class="form-control radius-sm fs-13" placeholder="<?php echo esc_attr__('Font Name, e.g. Tajawal', 'pds-blocks'); ?>">
                </div>
                <!-- Form Control -->
                <div class="col-12 col-md-8 control-icon pxi-link">
                    <input type="url" name="pds_custom_fonts[<?php echo esc_attr($index); ?>][url]" value="<?php echo esc_attr($font['url']); ?>" class="form-control radius-sm fs-13" placeholder="https://example.com/fonts/tajawal.css">
                </div>
            </div>
            <?php endforeach; ?>
        </div>
    </div>
    <!-- // Custom Fonts -->
</div>
<!-- // Grid -->
