<?php
/*=====> Phenix Custom Spacing Collector <=====//
 * Generates flat CSS classes for custom padding/margin values
 * (values outside the 0-100 / step 5 utility scale).
 * Version: 2.0.0
 */

//=====> Exit if accessed directly <=====//
if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

/*=====> Spacing Collector Class <=====//
 * Collects custom spacing values from Phenix blocks while they render
 * (posts, archives, templates and template parts alike) and prints the
 * CSS in wp_head, plus wp_footer for anything rendered after the head.
 */
if (!class_exists('PDS_Spacing_Collector')) :
class PDS_Spacing_Collector {
    //===> Collected Rules <===//
    private static $rules = [];

    //===> Classes already printed on this page <===//
    private static $printed = [];

    //===> Breakpoints Map (same as src/sass/assets/mixin/_breakpoints.scss) <===//
    private static $breakpoints = [
        'sm' => '500px',
        'md' => '768px',
        'lg' => '1200px',
        'xl' => '1400px',
    ];

    //===> Predefined Range <===//
    private static $utilities_range = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100];

    //=====> Register a Custom Spacing Rule <=====//
    public static function add($property, $direction, $value, $breakpoint = '') {
        //===> Skip if in predefined range <===//
        if (in_array((int)$value, self::$utilities_range, true)) {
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

    //=====> Build CSS Class Name (matches OptionsRenderer: pdt-md-17, mt-md-17, mt--20) <=====//
    private static function build_class($property, $direction, $value, $breakpoint) {
        //===> Prefix <===//
        $prefix = $property === 'padding' ? 'pd' : 'm';

        //===> Direction <===//
        $dirs = ['top' => 't', 'bottom' => 'b', 'start' => 's', 'end' => 'e'];
        $dir = $dirs[$direction] ?? 't';

        //===> Breakpoint Suffix <===//
        $suffix = $breakpoint ? "-{$breakpoint}" : "";

        return $prefix . $dir . $suffix . '-' . (int) $value;
    }

    //=====> Collect from a Block While it Renders <=====//
    public static function collect($block_content, $block) {
        if (!empty($block['blockName']) && strpos($block['blockName'], 'phenix/') === 0) {
            self::extract_spacing($block['attrs'] ?? []);
        }
        return $block_content;
    }

    //=====> Print the Collected CSS (head, then footer for late blocks) <=====//
    public static function output() {
        if (is_admin()) return;

        $pending = array_diff_key(self::$rules, self::$printed);
        if (empty($pending)) return;

        self::$printed += $pending;
        echo '<style class="pds-custom-spacing">' . wp_strip_all_tags(self::build_css($pending)) . '</style>';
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
        ];

        //===> Walk Attribute Groups <===//
        foreach ($attrs as $group_values) {
            if (!is_array($group_values)) continue;

            foreach ($group_values as $key => $value) {
                //===> Key must be exactly prefix or prefix-breakpoint (e.g. "mt", "pdt-md") <===//
                if (!is_numeric($value) || !preg_match('/^(pdt|pdb|pds|pde|mt|mb|ms|me)(?:-(sm|md|lg|xl))?$/', (string) $key, $match)) continue;

                [$property, $direction] = $prefixes[$match[1]];

                //===> Padding can't be negative; margins can <===//
                if ($property === 'padding' && $value < 0) continue;

                self::add($property, $direction, $value, $match[2] ?? '');
            }
        }
    }

    //=====> Build CSS from Rules <=====//
    private static function build_css($rules) {
        $base = [];
        $responsive = [];

        //===> Direction => CSS property suffix <===//
        $sides = ['top' => 'top', 'bottom' => 'bottom', 'start' => 'inline-start', 'end' => 'inline-end'];

        foreach ($rules as $rule) {
            //===> Convert to REM <===//
            $rem = ($rule['value'] / 16) . 'rem';
            $side = $sides[$rule['direction']] ?? 'top';
            $css = ".{$rule['class']}{{$rule['property']}-{$side}:{$rem}}\n";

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
add_action('wp_head', ['PDS_Spacing_Collector', 'output'], 20);
add_action('wp_footer', ['PDS_Spacing_Collector', 'output'], 5);
