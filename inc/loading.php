<?php
    /**
     * Page loader overlay (printed on wp_body_open by pds_loader_template()).
     * CSS-first: the overlay fades out by itself after a short time even if no script runs,
     * and a tiny script in the head (pds_loader_failsafe()) removes it as soon as the DOM is ready.
     * @since Phenix Blocks 2.0.0
    */
    if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

    //===> Define Elements <===//
    $loading_opts = (array) get_option('pds_loading');
    $background   = !empty($loading_opts['background']) ? $loading_opts['background'] : 'var(--body-bg, #fff)';
    $size         = !empty($loading_opts['size']) ? $loading_opts['size'] : '3.5rem';
    $image        = !empty($loading_opts['image']) ? $loading_opts['image'] : PDS_BLOCKS_URL . 'assets/img/loading.svg';
    $type         = isset($loading_opts['type']) ? $loading_opts['type'] : 'image';
    $show_text    = isset($loading_opts['showText']) && $loading_opts['showText'] === 'on';
    $progress     = isset($loading_opts['progressBar']) && $loading_opts['progressBar'] === 'on';
?>
<div class="px-page-loader pds-page-loader" aria-hidden="true" style="background: <?php echo esc_attr($background); ?>;">
    <div class="px-page-loader-content">
        <?php if ($type === 'code') : ?>
            <?php echo wp_kses_post($loading_opts['code'] ?? ''); ?>
        <?php else : ?>
            <img class="spinner" src="<?php echo esc_url($image); ?>" alt="" style="width: <?php echo esc_attr($size); ?>; height: auto;" />
        <?php endif; ?>

        <?php if ($show_text && !empty($loading_opts['text'])) : ?>
            <p class="px-page-loader-text"><?php echo esc_html($loading_opts['text']); ?></p>
        <?php endif; ?>

        <?php if ($progress) : ?>
            <div class="px-page-loader-progress"></div>
        <?php endif; ?>
    </div>
</div>
