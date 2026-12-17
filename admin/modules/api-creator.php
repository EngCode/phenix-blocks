<?php
/**
 * Phenix Blocks Admin Controls
 * @since Phenix WP 1.0
 * @return void
*/
if (!defined('ABSPATH')) : die('You are not allowed to call this page directly.'); endif;

//====> Default Options <====//
if (!function_exists('pds_add_api')) :
    /**
     * Register a REST route under pds-blocks/v2 with one callback for reading and one for writing
     * @since Phenix Blocks 1.0
     * @return void
    */

    function pds_add_api($options) {
        /*===> Options List 
          **** api_slug,
          **** api_props,
          **** get_method,
          **** set_method,
          **** read_prem,
          **** write_prem
        <===*/

        //=> read_prem  : who can read (GET); falls back to write_prem when it's not set.
        //=> write_prem : who can write (POST/PUT/PATCH).
        //=> Example: is_user_logged_in (logged-in users), __return_true (everyone).
        $read_prem = isset($options['read_prem']) ? $options['read_prem'] : $options['write_prem'];

        //===> Register Options <===//
        register_rest_route('pds-blocks/v2', $options['api_slug'], array(
            //===> [Reading] Mode <===//
            array(
                'methods'  => WP_REST_Server::READABLE,
                'callback' => $options['get_method'],
                //====> Set Access Permission <====//
                'permission_callback' => $read_prem,
                
            ),
            //===> [Creating] Mode <===//
            array(
                'methods'  => WP_REST_Server::CREATABLE,
                'callback' => $options['set_method'],
                'args'     => $options['api_props'],
                //====> Set Access Permission <====//
                'permission_callback' => $options['write_prem'],
            ),
            //===> [Editing] Mode <===//
            array(
                'methods'  => WP_REST_Server::EDITABLE,
                'callback' => $options['set_method'],
                'args'     => $options['api_props'],
                //====> Set Access Permission <====//
                'permission_callback' => $options['write_prem'],
            )
        ));
    }
endif;