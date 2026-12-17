<?php
    if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

    //===> Theme Part and Card Options (PB-545): read from the theme's template-parts JSON files, shown read-only <===//
    $pds_parts_meta = (array) get_option('templates_meta', array());
?>
<!-- Head -->
<div class="pds-dm-head">
    <div class="pds-dm-head-text">
        <h3 class="fs-16 mb-5 weight-medium"><?php echo esc_html__('Theme Part Options', 'pds-blocks'); ?></h3>
        <p class="fs-13 mb-0 color-gray"><?php
            /* translators: %s: the template-parts folder */
            printf(esc_html__('Options of the Theme Part and Card blocks, read from the JSON file next to each part in the theme\'s %s folder (name, options, features). Edit them in that file; this list updates when the Data Manager opens.', 'pds-blocks'), '<code>template-parts</code>');
        ?></p>
    </div>
</div>

<?php if (empty($pds_parts_meta)) : ?>
    <!-- Empty State -->
    <p class="pds-dm-empty"><?php echo esc_html__('The active theme has no template-parts JSON files.', 'pds-blocks'); ?></p>
<?php else : ?>
    <!-- Parts List -->
    <ul class="reset-list pds-dm-list pds-parts-list">
        <?php foreach ($pds_parts_meta as $pds_part_name => $pds_part) :
            $pds_part     = (array) $pds_part;
            $pds_options  = is_array($pds_part['options'] ?? null) ? $pds_part['options'] : array();
            $pds_features = is_array($pds_part['features'] ?? null) ? $pds_part['features'] : array();
        ?>
        <li class="pds-dm-row">
            <div class="pds-dm-row-main">
                <span class="pds-dm-icon pxi-box" aria-hidden="true"></span>
                <div class="pds-dm-title">
                    <strong class="item-label"><?php echo esc_html($pds_part_name); ?></strong>
                    <code class="item-name">template-parts/<?php echo esc_html($pds_part_name); ?>.json</code>
                </div>
                <div class="pds-dm-meta">
                    <span class="pds-dm-chip is-count"><?php echo esc_html(sprintf(_n('%d option', '%d options', count($pds_options), 'pds-blocks'), count($pds_options))); ?></span>
                    <?php foreach ($pds_features as $pds_feature) : if (!is_scalar($pds_feature)) continue; ?>
                        <span class="pds-dm-chip"><?php echo esc_html($pds_feature); ?></span>
                    <?php endforeach; ?>
                </div>
            </div>
            <?php if ($pds_options) : ?>
            <!-- Options Table -->
            <table class="pds-parts-options">
                <thead><tr>
                    <th scope="col"><?php echo esc_html__('Option', 'pds-blocks'); ?></th>
                    <th scope="col"><?php echo esc_html__('Type', 'pds-blocks'); ?></th>
                    <th scope="col"><?php echo esc_html__('Default', 'pds-blocks'); ?></th>
                </tr></thead>
                <tbody>
                <?php foreach ($pds_options as $pds_key => $pds_option) :
                    $pds_option = is_array($pds_option) ? $pds_option : array('value' => $pds_option);
                    $pds_value  = $pds_option['value'] ?? '';
                ?>
                    <tr>
                        <td><code><?php echo esc_html($pds_key); ?></code></td>
                        <td><?php echo esc_html(is_scalar($pds_option['type'] ?? null) ? $pds_option['type'] : 'text'); ?></td>
                        <td class="pds-parts-value"><?php echo esc_html(is_scalar($pds_value) ? (string) $pds_value : wp_json_encode($pds_value)); ?></td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
            <?php endif; ?>
        </li>
        <?php endforeach; ?>
    </ul>
<?php endif; ?>
