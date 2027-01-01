<?php
/**
 * Plugin Name: WTZ Auto-Blog SEO Bridge
 * Description: Lets the GitHub auto-blog agent set the Yoast SEO / Rank Math meta description and focus keyword through the REST API.
 * Version: 1.0.0
 *
 * Install: upload this file to wp-content/mu-plugins/ (create the folder if it does not exist). No activation needed.
 */

if (!defined('ABSPATH')) exit;

add_action('init', function () {
    $keys = [
        '_yoast_wpseo_metadesc', '_yoast_wpseo_focuskw',   // Yoast SEO
        'rank_math_description', 'rank_math_focus_keyword', // Rank Math
    ];
    foreach ($keys as $key) {
        register_post_meta('post', $key, [
            'type'          => 'string',
            'single'        => true,
            'show_in_rest'  => true,
            'auth_callback' => function () { return current_user_can('edit_posts'); },
            'sanitize_callback' => 'sanitize_text_field',
        ]);
    }
});
