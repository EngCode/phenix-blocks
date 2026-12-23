<?php
/*=====> Phenix Custom Spacing Collector <=====//
 * Generates flat CSS classes for custom padding, margin and position values
 * (values outside the 0-100 / step 5 spacing scale and the 0-50 / step 5 position scale).
 * The block editor builds the same rules in the canvas (PhenixBlocks.customSpacing in src/blocks/pds-helpers.js).
 * Version: 2.0.0
 */

//=====> Exit if accessed directly <=====//
if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

/*=====> Spacing Collector Class <=====//
 * Collects custom spacing values from Phenix blocks while they render
 * (posts, archives, templates and template parts alike) and adds the
 * CSS to the page styles in the head, plus the footer for anything rendered after the head.
 */
if (!class_exists('PDS_Spacing_Collector')) :
class PDS_Spacing_Collector {
    //===> Collected Rules <===//
    private static $rules = [];

    //===> Classes already printed on this page <===//
    private static $printed = [];

    //===> Class => the other breakpoint classes of the same side on the same block <===//
    private static $companions = [];

    //===> Breakpoints Map (same as src/sass/assets/mixin/_breakpoints.scss) <===//
    private static $breakpoints = [
        'sm' => '500px',
        'md' => '768px',
        'lg' => '1200px',
        'xl' => '1400px',
    ];

    //===> Predefined Ranges (values with classes in phenix-utils.css) <===//
    private static $utilities_range = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100];
    private static $positions_range = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50];

    //=====> Register a Custom Spacing Rule ($property: padding, margin or position) <=====//
    public static function add($property, $direction, $value, $breakpoint = '', $force = false) {
        //===> Skip if in predefined range (unless printed again to keep the breakpoint order) <===//
        if (!$force && self::on_scale($property, $value)) {
            return null;
        }

        //===> Build the Class Name <===//
        $class = self::build_class($property, $direction, $value, $breakpoint);

        //===> Store if New <===//
        if (!isset(self::$rules[$class])) {
            self::$rules[$class] = [
                'property'   => $property,
                'direction'  => $direction,
                'value'      => (int) $value,
                'breakpoint' => $breakpoint,
                'class'      => $class,
            ];
        }

        return $class;
    }

    //=====> Whether a value has a class in phenix-utils.css <=====//
    private static function on_scale($property, $value) {
        $range = $property === 'position' ? self::$positions_range : self::$utilities_range;
        return in_array((int) $value, $range, true);
    }

    //=====> Build CSS Class Name (matches OptionsRenderer: pdt-md-17, mt--20, pos-top-md--12) <=====//
    private static function build_class($property, $direction, $value, $breakpoint) {
        //===> Direction <===//
        $dirs = ['top' => 't', 'bottom' => 'b', 'start' => 's', 'end' => 'e'];
        if (!isset($dirs[$direction])) $direction = 'top';

        //===> Prefix (pdt, mt, pos-top) <===//
        if ($property === 'position') { $prefix = "pos-{$direction}"; }
        else { $prefix = ($property === 'padding' ? 'pd' : 'm') . $dirs[$direction]; }

        //===> Breakpoint Suffix <===//
        $suffix = $breakpoint ? "-{$breakpoint}" : "";

        return $prefix . $suffix . '-' . (int) $value;
    }

    //=====> Collect from a Block While it Renders <=====//
    public static function collect($block_content, $block) {
        if (!empty($block['blockName']) && strpos($block['blockName'], 'phenix/') === 0) {
            self::extract_spacing($block['attrs'] ?? []);
        }
        return $block_content;
    }

    //=====> Enqueue the Collected CSS (head, then footer for late blocks): inline CSS of a handle that loads after phenix-utils.css <=====//
    public static function output() {
        if (is_admin()) return;

        $pending = array_diff_key(self::$rules, self::$printed);
        if (empty($pending)) return;
        self::$printed += $pending;

        //===> Print the companions again, even if printed before, so the breakpoints keep their order in this sheet <===//
        foreach (array_keys($pending) as $class) {
            foreach (self::$companions[$class] ?? [] as $companion) { $pending[$companion] = self::$rules[$companion]; }
        }

        $handle = doing_action('wp_footer') ? 'pds-custom-spacing-late' : 'pds-custom-spacing';
        $after  = wp_style_is('phenix-utils', 'registered') ? array('phenix-utils') : array();
        wp_register_style($handle, false, $after, PDS_BLOCKS_VERSION);
        wp_enqueue_style($handle);
        wp_add_inline_style($handle, wp_strip_all_tags(self::build_css($pending)));
    }

    //=====> Walk Blocks Recursively (used by tools/tests) <=====//
    public static function walk_blocks($blocks) {
        foreach ($blocks as $block) {
            self::collect('', $block);
            if (!empty($block['innerBlocks'])) {
                self::walk_blocks($block['innerBlocks']);
            }
        }
    }

    //=====> Extract Spacing from Attributes <=====//
    private static function extract_spacing($attrs) {
        //===> Prefix => [property, direction] (longest prefixes first) <===//
        $prefixes = [
            'pdt' => ['padding', 'top'], 'pdb' => ['padding', 'bottom'],
            'pds' => ['padding', 'start'], 'pde' => ['padding', 'end'],
            'mt' => ['margin', 'top'], 'mb' => ['margin', 'bottom'],
            'ms' => ['margin', 'start'], 'me' => ['margin', 'end'],
            'pos-top' => ['position', 'top'], 'pos-bottom' => ['position', 'bottom'],
            'pos-start' => ['position', 'start'], 'pos-end' => ['position', 'end'],
        ];

        //===> Walk Attribute Groups: collect the values of each side (e.g. padding-top) with their breakpoints <===//
        $sides = [];
        foreach ($attrs as $group_values) {
            if (!is_array($group_values)) continue;

            foreach ($group_values as $key => $value) {
                //===> Key must be exactly prefix or prefix-breakpoint (e.g. "mt", "pdt-md", "pos-top-lg") <===//
                if (!is_numeric($value) || !preg_match('/^(pdt|pdb|pds|pde|mt|mb|ms|me|pos-top|pos-bottom|pos-start|pos-end)(?:-(sm|md|lg|xl))?$/', (string) $key, $match)) continue;

                [$property, $direction] = $prefixes[$match[1]];

                //===> Padding can't be negative; margins can <===//
                if ($property === 'padding' && $value < 0) continue;

                $sides[$match[1]][] = [$property, $direction, $value, $match[2] ?? ''];
            }
        }

        //===> A side with a custom value prints all its breakpoint classes, scale ones too:
        // the custom sheet loads after phenix-utils.css, so pdt-12 alone would override pdt-md-20 <===//
        foreach ($sides as $values) {
            $custom = false;
            foreach ($values as $item) { if (!self::on_scale($item[0], $item[2])) $custom = true; }
            if (!$custom) continue;

            $classes = [];
            foreach ($values as $item) { $classes[] = self::add($item[0], $item[1], $item[2], $item[3], true); }
            foreach ($classes as $class) {
                self::$companions[$class] = array_values(array_unique(array_merge(self::$companions[$class] ?? [], array_diff($classes, [$class]))));
            }
        }
    }

    //=====> Build CSS from Rules <=====//
    private static function build_css($rules) {
        $base = [];
        $responsive = [];

        //===> Direction => CSS side (positions: top, bottom, inset-inline-start, inset-inline-end) <===//
        $sides = ['top' => 'top', 'bottom' => 'bottom', 'start' => 'inline-start', 'end' => 'inline-end'];

        foreach ($rules as $rule) {
            //===> Convert to REM <===//
            $rem = ($rule['value'] / 16) . 'rem';
            $side = $sides[$rule['direction']] ?? 'top';
            if ($rule['property'] === 'position') {
                $css_property = strpos($side, 'inline') === 0 ? "inset-{$side}" : $side;
            } else {
                $css_property = "{$rule['property']}-{$side}";
            }
            $css = ".{$rule['class']}{{$css_property}:{$rem}}\n";

            if (empty($rule['breakpoint'])) {
                $base[] = $css;
            } else {
                $responsive[$rule['breakpoint']][] = $css;
            }
        }

        //===> Assemble Output (base first, then breakpoints small to large) <===//
        $output = implode('', $base);
        foreach (self::$breakpoints as $bp => $width) {
            if (empty($responsive[$bp])) continue;
            $output .= "@media (min-width: {$width}) {\n" . implode('', $responsive[$bp]) . "}\n";
        }

        return $output;
    }
}
endif;

//=====> Hooks <=====//
add_filter('render_block', ['PDS_Spacing_Collector', 'collect'], 10, 2);
add_action('wp_enqueue_scripts', ['PDS_Spacing_Collector', 'output'], 9999);
add_action('wp_footer', ['PDS_Spacing_Collector', 'output'], 5);
