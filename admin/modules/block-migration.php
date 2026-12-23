<?php
/**
 * Block Migration (PB-111): Design System → Block Migration
 *
 * Posts Query and Taxonomies blocks saved before PB-504/PB-505, and Breadcrumbs saved before their wrapper was saved,
 * are still drawn by the deprecated PHP options renderer. The editor converts them when a page is opened; this screen
 * converts every one at once. It lists them first (a dry run), then the browser converts each block with the blocks'
 * own deprecations (the same code the editor runs) and saves the content through the REST API, which keeps a revision.
 * Templates and template parts that still come from the theme's files are only converted when asked: saving one
 * makes a customised copy in the database, as the Site Editor does.
 * @since Phenix Blocks 2.0.0-alpha.2
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//====> The Blocks the Migration Converts <====//
if (!function_exists('pds_block_migration_pattern')) :
    /**
     * Regex for a block saved in the old form: self-closing Posts Query, Taxonomies or Breadcrumb (no saved markup)
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return string
    */
    function pds_block_migration_pattern() {
        return '#<!--\s+wp:phenix/(query|taxonomies|breadcrumb)(\s+\{(?:(?!-->)[\s\S])*?\})?\s+/-->#';
    }
endif;

//====> Find the Content That Holds Old Blocks <====//
if (!function_exists('pds_block_migration_items')) :
    /**
     * Posts of every type (not trashed, not revisions), templates and template parts that hold old blocks
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return array of {kind, id, title, type, rest, blocks: {name: count}, theme_file, edit}
    */
    function pds_block_migration_items() {
        global $wpdb;
        $items = array();
        $pattern = pds_block_migration_pattern();

        $count = function ($content) use ($pattern) {
            $found = array();
            if (preg_match_all($pattern, (string) $content, $matches)) {
                foreach ($matches[1] as $name) $found[$name] = ($found[$name] ?? 0) + 1;
            }
            return $found;
        };

        //===> Posts, Pages, Patterns, Custom Types (templates are read below) <===//
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- one scan of post content on an admin screen; WP_Query cannot search post_content with LIKE on several block names
        $rows = $wpdb->get_results(
            "SELECT ID, post_type, post_title, post_content FROM {$wpdb->posts}
             WHERE post_status NOT IN ('trash', 'auto-draft', 'inherit')
             AND post_type NOT IN ('revision', 'wp_template', 'wp_template_part')
             AND (post_content LIKE '%wp:phenix/query%' OR post_content LIKE '%wp:phenix/taxonomies%' OR post_content LIKE '%wp:phenix/breadcrumb%')"
        );

        foreach ((array) $rows as $row) {
            $found = $count($row->post_content);
            if (!$found) continue;
            $type = get_post_type_object($row->post_type);
            $items[] = array(
                'kind'       => 'post',
                'id'         => (int) $row->ID,
                'title'      => $row->post_title !== '' ? $row->post_title : '#'.$row->ID,
                'type'       => $type ? $type->labels->singular_name : $row->post_type,
                'rest'       => $type && $type->show_in_rest ? ($type->rest_namespace ?: 'wp/v2').'/'.($type->rest_base ?: $row->post_type).'/'.(int) $row->ID : '',
                'blocks'     => $found,
                'theme_file' => false,
                'edit'       => get_edit_post_link((int) $row->ID, 'raw'),
            );
        }

        //===> Templates and Template Parts (database copies and the theme's files) <===//
        if (function_exists('get_block_templates')) {
            foreach (array('wp_template' => 'templates', 'wp_template_part' => 'template-parts') as $template_type => $rest_base) {
                foreach (get_block_templates(array(), $template_type) as $template) {
                    $found = $count($template->content);
                    if (!$found) continue;
                    $items[] = array(
                        'kind'       => 'template',
                        'id'         => $template->id,
                        'title'      => $template->title ?: $template->slug,
                        'type'       => $template_type === 'wp_template' ? __('Template', 'pds-blocks') : __('Template Part', 'pds-blocks'),
                        'rest'       => 'wp/v2/'.$rest_base.'/'.$template->id,
                        'blocks'     => $found,
                        'theme_file' => $template->source === 'theme',
                        'edit'       => admin_url('site-editor.php?postType='.$template_type.'&postId='.rawurlencode($template->id).'&canvas=edit'),
                    );
                }
            }
        }

        return $items;
    }
endif;

//====> Admin Screen <====//
if (!function_exists('pds_block_migration_page')) :
    /**
     * Design System → Block Migration: the list of old blocks, and the button that converts them (admin/block-migration.js)
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return void
    */
    function pds_block_migration_page() {
        if (!current_user_can('manage_options')) return;
        $items = pds_block_migration_items();
        $names = array('query' => __('Posts Query', 'pds-blocks'), 'taxonomies' => __('Taxonomies', 'pds-blocks'), 'breadcrumb' => __('Breadcrumb', 'pds-blocks'));
        ?>
        <div class="wrap pds-ui pds-admin-page">
            <h1 class="pds-admin-title"><?php esc_html_e('Block Migration', 'pds-blocks'); ?></h1>
            <div class="pds-admin-body">
                <p><?php esc_html_e('Posts Query and Taxonomies blocks saved before Phenix Blocks 1.7.0 / 2.0.0-alpha.2, and Breadcrumbs saved without their wrapper, are still drawn by the old PHP options renderer, which is removed in 2.0.0. Convert them here, or open and save each page in the editor. Each converted item keeps a revision.', 'pds-blocks'); ?></p>
                <?php if (!$items) : ?>
                    <p><strong><?php esc_html_e('Nothing to convert: no old blocks were found.', 'pds-blocks'); ?></strong></p>
                <?php else : ?>
                    <table class="widefat striped" id="pds-migration-list">
                        <thead><tr>
                            <th><?php esc_html_e('Title', 'pds-blocks'); ?></th>
                            <th><?php esc_html_e('Type', 'pds-blocks'); ?></th>
                            <th><?php esc_html_e('Old Blocks', 'pds-blocks'); ?></th>
                            <th><?php esc_html_e('Status', 'pds-blocks'); ?></th>
                        </tr></thead>
                        <tbody>
                        <?php foreach ($items as $index => $item) :
                            $list = array();
                            foreach ($item['blocks'] as $name => $total) $list[] = $names[$name].' × '.(int) $total;
                        ?>
                            <tr data-index="<?php echo (int) $index; ?>">
                                <td><a href="<?php echo esc_url($item['edit']); ?>"><?php echo esc_html($item['title']); ?></a></td>
                                <td><?php echo esc_html($item['type']); ?><?php if ($item['theme_file']) echo ' <em>('.esc_html__('theme file', 'pds-blocks').')</em>'; ?></td>
                                <td><?php echo esc_html(implode(', ', $list)); ?></td>
                                <td class="pds-migration-status"><?php echo $item['rest'] === '' ? esc_html__('Not in the REST API: open it in the editor', 'pds-blocks') : '—'; ?></td>
                            </tr>
                        <?php endforeach; ?>
                        </tbody>
                    </table>
                    <p>
                        <label><input type="checkbox" id="pds-migration-theme-files" /> <?php esc_html_e('Also convert templates that come from the theme\'s files (saves a customised copy, as the Site Editor does)', 'pds-blocks'); ?></label>
                    </p>
                    <p>
                        <button type="button" class="button button-primary" id="pds-migration-run"><?php esc_html_e('Convert All', 'pds-blocks'); ?></button>
                        <span id="pds-migration-summary" role="status"></span>
                    </p>
                    <?php wp_print_inline_script_tag((string) wp_json_encode(array_values($items), JSON_HEX_TAG | JSON_HEX_AMP), array('type' => 'application/json', 'id' => 'pds-migration-items')); ?>
                <?php endif; ?>
            </div>
        </div>
        <?php
    }
endif;

//====> Menu Entry <====//
if (!function_exists('pds_block_migration_menu')) :
    /**
     * Design System → Block Migration
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return void
    */
    function pds_block_migration_menu() {
        add_submenu_page('pds-admin', __('Block Migration', 'pds-blocks'), __('Block Migration', 'pds-blocks'), 'manage_options', 'pds-block-migration', 'pds_block_migration_page');
    }

    add_action('admin_menu', 'pds_block_migration_menu', 100);
endif;

//====> Scripts: the Block Types and Their Deprecations, Without the Editor <====//
if (!function_exists('pds_block_migration_scripts')) :
    /**
     * On the Block Migration screen: the core blocks, every Phenix block's editor script (with its deprecations)
     * and admin/block-migration.js
     * @since Phenix Blocks 2.0.0-alpha.2
     * @return void
    */
    function pds_block_migration_scripts($hook) {
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- reads the admin page slug to load scripts; no action is taken
        if (!isset($_GET['page']) || sanitize_key(wp_unslash($_GET['page'])) !== 'pds-block-migration') return;

        $handles = array('wp-blocks', 'wp-block-library', 'wp-api-fetch', 'wp-dom-ready', 'pds-blocks-logic', 'pds-blocks-legacy', 'pds-blocks-data');
        foreach (WP_Block_Type_Registry::get_instance()->get_all_registered() as $name => $block_type) {
            if (strpos($name, 'phenix/') === 0) $handles = array_merge($handles, (array) $block_type->editor_script_handles);
        }

        wp_enqueue_script('pds-block-migration', plugin_dir_url(__DIR__).'block-migration.js', array_values(array_unique($handles)), PDS_BLOCKS_VERSION, true);
        wp_set_script_translations('pds-block-migration', 'pds-blocks');
    }

    add_action('admin_enqueue_scripts', 'pds_block_migration_scripts');
endif;
