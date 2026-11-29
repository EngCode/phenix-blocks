<?php
/**
 * SVG upload support: admins only, sanitised on upload.
 * @since Phenix Blocks 2.0.0
 * @return void
*/

if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

if (!class_exists('PDS_SVG_Sanitizer')) :
    class PDS_SVG_Sanitizer {
        //===> Elements kept in uploaded SVG files <===//
        const ALLOWED_TAGS = array(
            'svg', 'g', 'defs', 'symbol', 'use', 'title', 'desc', 'metadata', 'style',
            'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon',
            'text', 'tspan', 'textpath', 'a', 'image', 'switch', 'view',
            'lineargradient', 'radialgradient', 'stop', 'pattern', 'clippath', 'mask', 'marker',
            'filter', 'feblend', 'fecolormatrix', 'fecomponenttransfer', 'fecomposite', 'feconvolvematrix',
            'fediffuselighting', 'fedisplacementmap', 'fedistantlight', 'fedropshadow', 'feflood',
            'fefunca', 'fefuncb', 'fefuncg', 'fefuncr', 'fegaussianblur', 'feimage', 'femerge',
            'femergenode', 'femorphology', 'feoffset', 'fepointlight', 'fespecularlighting',
            'fespotlight', 'fetile', 'feturbulence',
        );

        //=====> Who may upload SVG files <=====//
        public static function userCan() {
            return current_user_can('manage_options') || current_user_can('unfiltered_upload');
        }

        //=====> Add the SVG Mime for Allowed Users <=====//
        public static function mimes($mimes) {
            if (self::userCan()) { $mimes['svg'] = 'image/svg+xml'; }
            return $mimes;
        }

        //=====> Check and Clean an Upload Before WordPress Moves it <=====//
        public static function prefilter($file) {
            $ext = strtolower(pathinfo($file['name'] ?? '', PATHINFO_EXTENSION));
            if ($ext !== 'svg' && $ext !== 'svgz') return $file;

            if ($ext === 'svgz' || !self::userCan()) {
                $file['error'] = __('You are not allowed to upload SVG files.', 'pds-blocks');
                return $file;
            }

            $clean = self::sanitize((string) file_get_contents($file['tmp_name']));
            if ($clean === false) {
                $file['error'] = __('This SVG file could not be read safely and was not uploaded.', 'pds-blocks');
                return $file;
            }

            file_put_contents($file['tmp_name'], $clean);
            return $file;
        }

        //=====> Sanitise SVG Markup, false if it cannot be parsed <=====//
        public static function sanitize($svg) {
            //===> No DTDs or entities (XXE / billion laughs) <===//
            if ($svg === '' || preg_match('/<!(DOCTYPE|ENTITY)/i', $svg)) return false;

            $dom = new DOMDocument();
            $previous = libxml_use_internal_errors(true);
            $loaded = $dom->loadXML($svg, LIBXML_NONET);
            libxml_clear_errors();
            libxml_use_internal_errors($previous);

            if (!$loaded || !$dom->documentElement || strtolower($dom->documentElement->localName) !== 'svg') return false;

            self::cleanNode($dom->documentElement);
            return $dom->saveXML($dom->documentElement);
        }

        //=====> Remove Disallowed Elements and Attributes (recursive) <=====//
        private static function cleanNode($node) {
            foreach (iterator_to_array($node->childNodes) as $child) {
                if ($child->nodeType === XML_PI_NODE) { $node->removeChild($child); continue; }
                if ($child->nodeType !== XML_ELEMENT_NODE) continue;

                if (!in_array(strtolower($child->localName), self::ALLOWED_TAGS, true)) {
                    $node->removeChild($child);
                    continue;
                }
                self::cleanNode($child);
            }

            if ($node->nodeType === XML_ELEMENT_NODE) { self::cleanAttributes($node); }
            if (strtolower($node->localName) === 'style') { self::cleanStyleText($node); }
        }

        //=====> Strip Event Handlers and Unsafe Links <=====//
        private static function cleanAttributes($element) {
            foreach (iterator_to_array($element->attributes) as $attr) {
                $name  = strtolower($attr->localName);
                $value = preg_replace('/[\s\x00-\x1f]+/', '', strtolower($attr->value));

                $is_event = strpos($name, 'on') === 0;
                $is_link  = in_array($name, array('href', 'src', 'action', 'formaction'), true);
                $bad_link = $is_link && !self::isSafeUrl($value, strtolower($element->localName));
                $bad_css  = $name === 'style' && preg_match('/javascript:|expression\(|@import/', $value);

                if ($is_event || $bad_link || $bad_css) { $element->removeAttributeNode($attr); }
            }
        }

        //=====> Allowed link values: local refs, http(s), raster data images on <image> <=====//
        private static function isSafeUrl($value, $tag) {
            if ($value === '' || $value[0] === '#') return true;
            if (preg_match('#^(https?:)?//#', $value) || !preg_match('/^[a-z][a-z0-9+.-]*:/', $value)) return true;
            return in_array($tag, array('image', 'feimage'), true) && preg_match('#^data:image/(png|jpe?g|gif|webp);#', $value);
        }

        //=====> Clean <style> Contents <=====//
        private static function cleanStyleText($style) {
            $css = $style->textContent;
            if (preg_match('/javascript:|expression\(|@import|<\//i', $css)) { $style->textContent = ''; }
        }
    }
endif;
