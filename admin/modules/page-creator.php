<?php
/**
 * Phenix Blocks Admin Controls
 * @since Phenix WP 1.0
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//====> Default Options <====//
if (!function_exists('pds_add_admin_page')) :
    /**
     * Admin page with tabs (WordPress admin markup, styled by pds-admin.css under .pds-admin-page; no Phenix)
     * Panels may still use the Phenix layout class names: pds-admin.css styles the ones the plugin uses, inside .pds-admin-page only.
     * @since Phenix Blocks 1.0
     * @return string
    */

    function pds_add_admin_page($page_title, $page_description, $form_page, $tabs_list, $submit_button) {
        //===> Start Data <===//
        ob_start();
        $has_form = isset($submit_button) && $submit_button;
?>
<!-- Phenix Admin -->
<div class="wrap pds-ui pds-admin-page" data-tabs="1">
    <h1 class="pds-admin-title"><?php echo esc_html($page_title); ?></h1>

    <?php if ($has_form) : ?><form method="post" action="options.php" id="pds-form" class="pds-form"><?php else : ?><div class="pds-admin-body"><?php endif; ?>
        <?php
            //===> Hidden Inputs Handler for WP Options Register <===//
            settings_fields($form_page);
            do_settings_sections($form_page);
        ?>
        <!-- Tabs Navigation -->
        <nav class="nav-tab-wrapper pds-tabs-nav" role="tablist">
            <?php foreach ($tabs_list as $index => $tab) : ?>
                <a href="#<?php echo esc_attr($tab['slug']); ?>" id="<?php echo esc_attr($tab['slug']); ?>-tab" class="nav-tab<?php echo $index === 0 ? ' nav-tab-active' : ''; ?>" data-tab="<?php echo esc_attr($tab['slug']); ?>" role="tab" aria-controls="<?php echo esc_attr($tab['slug']); ?>" aria-selected="<?php echo $index === 0 ? 'true' : 'false'; ?>">
                    <?php if (!empty($tab['icon'])) : ?><i class="<?php echo esc_attr($tab['icon']); ?>" aria-hidden="true"></i><?php endif; ?>
                    <?php echo esc_html($tab['title']); ?>
                </a>
            <?php endforeach; ?>
        </nav>
        <!-- Panels Group -->
        <div class="pds-tabs-panels">
            <?php
                foreach ($tabs_list as $index => $tab) {
                    $content = $tab['content'];
                    //===> Panel Start <===//
                    echo '<div class="pds-tab-panel" id="' . esc_attr($tab['slug']) . '" role="tabpanel" aria-labelledby="' . esc_attr($tab['slug']) . '-tab"' . ($index === 0 ? '' : ' hidden') . '>';
                    //===> Panel Description <===//
                    if (isset($tab['description'])) {
                        echo '<p class="pds-tab-description">' . esc_html($tab['description']) . '</p>';
                    }
                    //===> Panel End <===//
                    echo $content() . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the panel callbacks return the plugin's own templates, escaped where they print values
                }
            ?>
        </div>
        <!-- // Panels Group -->
        <?php if ($has_form) : ?>
            <?php submit_button(__('Save Changes', 'pds-blocks')); ?>
        </form>
        <?php else : ?>
        </div>
        <?php endif; ?>
</div>
<!-- // Phenix Admin -->
<?php
        //===> Stop Data <===//
        return ob_get_clean();
    }
endif;
