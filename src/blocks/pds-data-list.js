/*
 * Phenix Blocks
 * Version  : 1.0
 * License  : MIT
 * Copyright: 2022 Abdullah.Ramadan
*/

//===> Define Translation Function <===//
const __trans = (str, domain) => {
    if (window.wp.i18n.__) {
        return window.wp.i18n.__(str, domain);
    } else {
        return str;
    };
};

//===> Attach Data to Phenix Object <===//
window.PhenixBlocks.dataLists = {
    button : {
        types : [
            { label: __trans("Default", "pds-blocks"), value: 'btn' },
            { label: __trans("Text/Icon", "pds-blocks"), value: 'btn btn-icon' },
            { label: __trans("Icon Only", "pds-blocks"), value: 'btn square tooltip-bottom' },
        ],
    
        sizes : [
            { label: __trans("XS", "pds-blocks"), value: 'tiny' },
            { label: __trans("SM", "pds-blocks"), value: 'small' },
            { label: __trans("MD", "pds-blocks"), value: 'medium' },
            { label: __trans("LG", "pds-blocks"), value: 'large' },
            { label: __trans("XL", "pds-blocks"), value: 'xlarge' },
        ],
    },

    lightbox : {
        types : [
            { label: __trans("Image", "pds-blocks"),  value: 'image' },
            { label: __trans("Video", "pds-blocks"),  value: 'video' },
            { label: __trans("Embed", "pds-blocks"),  value: 'embed' },
        ],
    },

    container_tags : [
        { "label": "Div", "value": "div"},
        { "label": "Main", "value": "main"},
        { "label": "Aside", "value": "aside"},
        { "label": "Header", "value": "header"},
        { "label": "Footer", "value": "footer"},
        { "label": "Article", "value": "article"},
        { "label": "Section", "value": "section"},
    ],

    nav_tags : [
        { "label": "Div", "value": "div"},
        { "label": "Nav", "value": "nav"},
        { "label": "Main", "value": "main"},
        { "label": "Aside", "value": "aside"},
    ],

    html_tags : [
        { "label": "Div", "value": "div"},
        { "label": "Main", "value": "main"},
        { "label": "Aside", "value": "aside"},
        { "label": "Article", "value": "article"},
        { "label": "Section", "value": "section"},
        { "label": "Span", "value": "span"},
        { "label": __trans("Headline L1", "pds-blocks"), "value": "h1"},
        { "label": __trans("Headline L2", "pds-blocks"), "value": "h2"},
        { "label": __trans("Headline L3", "pds-blocks"), "value": "h3"},
        { "label": __trans("List Wrapper", "pds-blocks"), "value": "ul"},
    ],

    container_sizes : [
        { label: __trans("None", "pds-blocks"),  value: '' },
        { label: 'SM',  value: 'container-sm' },
        { label: 'MD', value: 'container-md' },
        { label: 'LG', value: 'container' },
        { label: 'XL',  value: 'container-xl' },
        { label: __trans("Full", "pds-blocks"),  value: 'container-fluid' },
    ],

    media_options: {
        types : [
            { "label": __trans("Image", "pds-blocks"), "value": "image"},
            { "label": __trans("Video", "pds-blocks"), "value": "embed"},
            { "label": "iFrame", "value": "iframe"},
            { "label": "3D Viewer", "value": "3d-viewer"},
        ],
    
        embeds : [
            { "label": __trans("Video", "pds-blocks"), "value": "video"},
            { "label": "YouTube", "value": "youtube"},
            { "label": "Vimeo", "value": "vimeo"},
            { "label": __trans("Others", "pds-blocks"), "value": "other"},
        ],
    
        size : [
            { "label": __trans("Default", "pds-blocks"), "value": ""},
            { "label": __trans("R-None", "pds-blocks"), "value": "none"},
            { "label": "R-1x1", "value": "1x1"},
            { "label": "R-3x1", "value": "3x1"},
            { "label": "R-1x3", "value": "1x3"},
            { "label": "R-4x3", "value": "4x3"},
            { "label": "R-3x4", "value": "3x4"},
            { "label": "R-16x9", "value": "16x9"},
            { "label": "R-9x16", "value": "9x16"},
            { "label": "R-16x10", "value": "16x10"},
            { "label": "R-10x16", "value": "10x16"},
            { "label": "R-16x11", "value": "16x11"},
            { "label": "R-11x16", "value": "11x16"},
            { "label": "R-16x14", "value": "16x14"},
            { "label": "R-14x16", "value": "14x16"},
            { "label": "R-21x9", "value": "21x9"},
            { "label": "R-21x8", "value": "21x8"},
            { "label": "R-9x21", "value": "9x21"},
            { "label": __trans("Other", "pds-blocks"), "value": "custom"},
        ],
    },

    queries : {
        orderBy : [
            { label: __trans('Default', 'pds-blocks'), value: '' },
            { label: __trans('Date', 'pds-blocks'), value: 'date' },
            { label: __trans('ID', 'pds-blocks'), value: 'ID' },
            { label: __trans('Author', 'pds-blocks'), value: 'author' },
            { label: __trans('Title', 'pds-blocks'), value: 'title' },
            { label: __trans('Modified', 'pds-blocks'), value: 'modified' },
            { label: __trans('Random', 'pds-blocks'), value: 'rand' },
            { label: __trans('Comment Count', 'pds-blocks'), value: 'comment_count' },
            { label: __trans('Menu Order', 'pds-blocks'), value: 'menu_order' },
            { label: __trans('Meta Value', 'pds-blocks'), value: 'meta_value' },
            { label: __trans('Meta Value Num', 'pds-blocks'), value: 'meta_value_num' },
            { label: __trans('Post__In', 'pds-blocks'), value: 'post__in' },
            { label: __trans('None', 'pds-blocks'), value: 'none' },
        ],

        taxOrderBy : [
            { label: __trans('Default', 'pds-blocks'), value: '' },
            { label: __trans('Name', 'pds-blocks'), value: 'name' },
            { label: __trans('ID', 'pds-blocks'), value: 'id' },
            { label: __trans('Count', 'pds-blocks'), value: 'count' },
            { label: __trans('Slug', 'pds-blocks'), value: 'slug' },
            { label: __trans('Term Group', 'pds-blocks'), value: 'term_group' },
            { label: __trans('Term Order', 'pds-blocks'), value: 'term_order' },
        ],

        usersOrderBy : [
            { label: __trans('Default', 'pds-blocks'), value: '' },
            { label: __trans('ID', 'pds-blocks'), value: 'ID' },
            { label: __trans('Login', 'pds-blocks'), value: 'login' },
            { label: __trans('Email', 'pds-blocks'), value: 'email' },
            { label: __trans('URL', 'pds-blocks'), value: 'url' },
            { label: __trans('Registered', 'pds-blocks'), value: 'registered' },
            { label: __trans('Display Name', 'pds-blocks'), value: 'display_name' },
        ]
    },

    textElements: {
        types: [
            { "label": __trans("Headline", "pds-blocks"), "value": "headline"},
            { "label": __trans("Paragraph", "pds-blocks"), "value": "paragraph"},
            { "label": "Span", "value": "span"},
            { "label": __trans("List Bullets", "pds-blocks"), "value": "list"},
            { "label": __trans("List Numbers", "pds-blocks"), "value": "list-numbers"},
            { "label": __trans("List Custom", "pds-blocks"), "value": "list-custom"},
        ],

        headlines: [
            { "label": "H1", "value": "h1"},
            { "label": "H2", "value": "h2"},
            { "label": "H3", "value": "h3"},
            { "label": "H4", "value": "h4"},
            { "label": "H5", "value": "h5"},
            { "label": "H6", "value": "h6"},
        ],
    },

    palette: {
        colors : {
            main : [
                "pxi-reset tx-align-center",
                "bg-inherit",
                "bg-transparent",
                "bg-primary",
                "bg-primary-dark",
                "bg-secondary",
                "bg-secondary-dark",
                "bg-gray",
                "bg-dark",
                "bg-white",
            ],

            status: [
                "bg-success",
                "bg-danger",
                "bg-warning",
                "bg-info",

                "bg-offwhite-primary",
                "bg-offwhite-secondary",
                "bg-offwhite-info",
                "bg-offwhite-success",
                "bg-offwhite-danger",
                "bg-offwhite-warning",
            ],

            offwhite: [
                "bg-offwhite-smoke",
                "bg-offwhite-gray",
                "bg-offwhite-snow",
                "bg-offwhite-honeydew",
                "bg-offwhite-aliceblue",
                "bg-offwhite-ghost",
                "bg-offwhite-seashell",
                "bg-offwhite-beige",
                "bg-offwhite-oldlace",
                "bg-offwhite-floral",
                "bg-offwhite-antique",
                "bg-offwhite-linen",
                "bg-offwhite-lavenderblush",
            ],
            
            brands: [
                "bg-facebook",
                "bg-twitter",
                "bg-youtube",
                "bg-instagram",
                "bg-snapchat",
                "bg-whatsapp",
                "bg-pinterest",
                "bg-linkedin",
                "bg-behance",
                "bg-dribbble",
                "bg-flicker",
            ],

            darkAlpha: [
                "bg-alpha-05",
                "bg-alpha-10",
                "bg-alpha-15",
                "bg-alpha-25",
                "bg-alpha-50",
                "bg-alpha-75",
            ],

            lightAlpha: [
                "bg-revert-05",
                "bg-revert-10",
                "bg-revert-15",
                "bg-revert-25",
                "bg-revert-50",
                "bg-revert-75",
            ],

            components: [
                "bg-component-lvl-1",
                "bg-component-lvl-2",
                "bg-component-lvl-3"
            ]
        },

        gradients: [
            "bg-grade-primary",
            "bg-grade-primary-dark",
            "bg-grade-primary-purple",
            "bg-grade-primary-offwhite",
            
            "bg-grade-secondary",
            "bg-grade-secondary-dark",
            "bg-grade-secondary-offwhite",
            
            "bg-grade-ice",
            "bg-grade-fire",
            "bg-grade-water",
            "bg-grade-danger",
            "bg-grade-purple",
            "bg-grade-silver",
            "bg-grade-warning",
            "bg-grade-success",
            "bg-grade-silver-2nd",
            
            "bg-grade-danger-purple",
            "bg-grade-primary-secondary",
            "bg-grade-primary-secondary-2nd",

            "bg-grade-offwhite-red",
            "bg-grade-offwhite-blue",
            "bg-grade-offwhite-green",
            "bg-grade-offwhite-yellow",
            "bg-grade-offwhite-silver",
            "bg-grade-offwhite-info",
            "bg-grade-offwhite-purple",
            "bg-grade-offwhite-danger",
            "bg-grade-offwhite-yellow-2nd",
            "bg-grade-offwhite-blue-2nd ",
            "bg-grade-offwhite-blue-3rd",
            "bg-grade-offwhite-blue-4th",

            "bg-grade-alpha-dark",
            "bg-grade-alpha-darker",
            "bg-grade-alpha-light",
            "bg-grade-alpha-lighter",
        ],

        rotation: [
            'bg-grade-0',
            'bg-grade-45',
            'bg-grade-90',
            'bg-grade-120',
            'bg-grade-120n',
            'bg-grade-90n',
            'bg-grade-45n',
            'bg-grade-180',
        ],
        
        variables: {
            main : [
                "pxi-reset tx-align-center",
                "var(--white)",
                "var(--inherit)",
                "var(--transparent)",
                "var(--wp--preset--color--gray)",
                "var(--wp--preset--color--dark)",
                "var(--wp--preset--color--primary)",
                "var(--wp--preset--color--secondary)",
                "var(--wp--preset--color--primary-hvr)",
                "var(--wp--preset--color--primary-txt)",
                "var(--wp--preset--color--primary-dark)",
                "var(--wp--preset--color--secondary-hvr)",
                "var(--wp--preset--color--secondary-txt)",
                "var(--wp--preset--color--secondary-dark)",
                "var(--wp--preset--color--primary-offwhite)",
                "var(--wp--preset--color--secondary-offwhite)",
            ],

            status: [
                "var(--wp--preset--color--info)",
                "var(--wp--preset--color--success)",
                "var(--wp--preset--color--danger)",
                "var(--wp--preset--color--warning)",
                "var(--wp--preset--color--disable)",
                "var(--wp--preset--color--info-offwhite)",
                "var(--wp--preset--color--success-offwhite)",
                "var(--wp--preset--color--danger-offwhite)",
            ],

            brands: [
                "var(--facebook-color)",
                "var(--twitter-color)",
                "var(--youtube-color)",
                "var(--instagram-color)",
                "var(--whatsapp-color)",
                "var(--pinterest-color)",
                "var(--linkedin-color)",
                "var(--behance-color)",
                "var(--dribbble-color)",
                "var(--flicker-color)",
                "var(--snapchat-color)",
                "var(--google-red-color)",
            ],

            darkAlpha: [
                "var(--wp--preset--color--alpha-05)",
                "var(--wp--preset--color--alpha-10)",
                "var(--wp--preset--color--alpha-15)",
                "var(--wp--preset--color--alpha-25)",
                "var(--wp--preset--color--alpha-50)",
                "var(--wp--preset--color--alpha-75)"
            ],

            lightAlpha: [
                "var(--wp--preset--color--revert-05)",
                "var(--wp--preset--color--revert-10)",
                "var(--wp--preset--color--revert-15)",
                "var(--wp--preset--color--revert-25)",
                "var(--wp--preset--color--revert-50)",
                "var(--wp--preset--color--revert-75)"
            ],

            components: [
                "var(--wp--preset--color--component-bg-lvl-1)",
                "var(--wp--preset--color--component-tx-lvl-1)",
                "var(--wp--preset--color--component-bg-lvl-2)",
                "var(--wp--preset--color--component-tx-lvl-2)",
                "var(--wp--preset--color--component-bg-lvl-3)",
                "var(--wp--preset--color--component-tx-lvl-3)"
            ]
        },
        
        get placeholder() {return PhenixBlocks.placeholder('21x9');},
    },

    paletteText: {
        main: [
            "color-inherit",
            "color-transparent",
            "color-primary",
            "color-primary-dark",
            "color-secondary",
            "color-secondary-dark",
            "color-gray",
            "color-dark",
            "color-white",
            "pxi-reset tx-align-center"
        ],

        status: [
            "color-success",
            "color-danger",
            "color-warning",
            "color-info",
        ],

        social: [
            "color-facebook",
            "color-twitter",
            "color-youtube",
            "color-instagram",
            "color-snapchat",
            "color-whatsapp",
            "color-pinterest",
            "color-linkedin",
            "color-behance",
            "color-dribbble",
            "color-flicker",
        ],

        components: [
            "color-component-lvl-1",
            "color-component-lvl-2",
            "color-component-lvl-3"
        ]
    },

    animations: {
        entrance: {
            "Fading Entrances" : [
                { "label": __trans("None", "pds-blocks"), "value": ""},
                { "label": "fadeIn", "value": "fadeIn"},
                { "label": "fadeInBlur", "value": "fadeInBlur"},
                { "label": "fadeInUp", "value": "fadeInUp"},
                { "label": "fadeInUpBlur", "value": "fadeInUpBlur"},
                { "label": "fadeInDown", "value": "fadeInDown"},
                { "label": "fadeInStart", "value": "fadeInStart"},
                { "label": "fadeInEnd", "value": "fadeInEnd"},
                { "label": "fadeInTopStart", "value": "fadeInTopStart"},
                { "label": "fadeInTopEnd", "value": "fadeInTopEnd"},
                { "label": "fadeInBottomStart", "value": "fadeInBottomStart"},
                { "label": "fadeInBottomEnd", "value": "fadeInBottomEnd"},
                { "label": "fadeInUpBig", "value": "fadeInUpBig"},
                { "label": "fadeInDownBig", "value": "fadeInDownBig"},
                { "label": "fadeInStartBig", "value": "fadeInStartBig"},
                { "label": "fadeInEndBig", "value": "fadeInEndBig"},
            ],

            "Back Entrances" : [
                { "label": "backInUp", "value": "backInUp"},
                { "label": "backInStart", "value": "backInStart"},
                { "label": "backInEnd", "value": "backInEnd"},
                { "label": "backInDown", "value": "backInDown"},
            ],
            
            "Bouncing Entrances" : [
                { "label": "bounceIn", "value": "bounceIn"},
                { "label": "bounceInUp", "value": "bounceInUp"},
                { "label": "bounceInStart", "value": "bounceInStart"},
                { "label": "bounceInEnd", "value": "bounceInEnd"},
                { "label": "bounceInDown", "value": "bounceInDown"},
            ],

            "Flippers Entrances" : [
                { "label": "flipInX", "value": "flipInX"},
                { "label": "flipInY", "value": "flipInY"},
            ],

            "Lightspeed Entrances" : [
                { "label": "lightSpeedInStart", "value": "lightSpeedInStart"},
                { "label": "lightSpeedInEnd", "value": "lightSpeedInEnd"},
            ],

            "Rotating Entrances" : [
                { "label": "rotateIn", "value": "rotateIn"},
                { "label": "rotateFull", "value": "rotateFull"},
                { "label": "rotateInDownStart", "value": "rotateInDownStart"},
                { "label": "rotateInDownEnd", "value": "rotateInDownEnd"},
                { "label": "rotateInUpStart", "value": "rotateInUpStart"},
                { "label": "rotateInUpEnd", "value": "rotateInUpEnd"},
            ],

            "Zooming Entrances" : [
                { "label": "zoomIn", "value": "zoomIn"},
                { "label": "zoomInDown", "value": "zoomInDown"},
                { "label": "zoomInStart", "value": "zoomInStart"},
                { "label": "zoomInEnd", "value": "zoomInEnd"},
                { "label": "zoomInUp", "value": "zoomInUp"},
            ],

            "Sliding Entrances" : [
                { "label": "slideInDown", "value": "slideInDown"},
                { "label": "slideInStart", "value": "slideInStart"},
                { "label": "slideInEnd", "value": "slideInEnd"},
                { "label": "slideInUp", "value": "slideInUp"},
            ],

            "Specials Entrances" : [
                { "label": "fullWidth", "value": "fullWidth"},
                { "label": "fullHeight", "value": "fullHeight"},
                { "label": "fullHeightVH", "value": "fullHeightVH"},
                { "label": "hinge", "value": "hinge"},
                { "label": "jackInTheBox", "value": "jackInTheBox"},
                { "label": "rollIn", "value": "rollIn"},
            ],

            "Attention seekers" : [
                { "label": "bounce", "value": "bounce"},
                { "label": "flash", "value": "flash"},
                { "label": "pulse", "value": "pulse"},
                { "label": "flip", "value": "flip"},
                { "label": "rubberBand", "value": "rubberBand"},
                { "label": "shakeX", "value": "shakeX"},
                { "label": "shakeY", "value": "shakeY"},
                { "label": "headShake", "value": "headShake"},
                { "label": "swing", "value": "swing"},
                { "label": "tada", "value": "tada"},
                { "label": "wobble", "value": "wobble"},
                { "label": "jello", "value": "jello"},
                { "label": "heartBeat", "value": "heartBeat"},
            ],
        },

        exit: {
            "Fading Exits" : [
                { "label": "fadeOut", "value": "fadeOut"},
                { "label": "fadeOutUp", "value": "fadeOutDown"},
                { "label": "fadeOutDown", "value": "fadeOutDown"},
                { "label": "fadeOutStart", "value": "fadeOutStart"},
                { "label": "fadeOutEnd", "value": "fadeOutEnd"},
                { "label": "fadeOutTopStart", "value": "fadeOutTopStart"},
                { "label": "fadeOutTopEnd", "value": "fadeOutTopEnd"},
                { "label": "fadeOutBottomStart", "value": "fadeOutBottomStart"},
                { "label": "fadeOutBottomEnd", "value": "fadeOutBottomEnd"},
                { "label": "fadeOutUpBig", "value": "fadeOutUpBig"},
                { "label": "fadeOutDownBig", "value": "fadeOutDownBig"},
                { "label": "fadeOutStartBig", "value": "fadeOutStartBig"},
                { "label": "fadeOutEndBig", "value": "fadeOutEndBig"},
            ],

            "Back Exits" : [
                { "label": "backOutUp", "value": "backOutUp"},
                { "label": "backOutStart", "value": "backOutStart"},
                { "label": "backOutEnd", "value": "backOutEnd"},
                { "label": "backOutDown", "value": "backOutDown"},
            ],

            "Bouncing Exits" : [
                { "label": "bounceOut", "value": "bounceOut"},
                { "label": "bounceOutUp", "value": "bounceOutUp"},
                { "label": "bounceOutStart", "value": "bounceOutStart"},
                { "label": "bounceOutEnd", "value": "bounceOutEnd"},
                { "label": "bounceOutDown", "value": "bounceOutDown"},
            ],

            "Flippers Exits" : [
                { "label": "flipOutX", "value": "flipOutX"},
                { "label": "flipOutY", "value": "flipOutY"},
            ],

            "Lightspeed Exits" : [
                { "label": "lightSpeedOutStart", "value": "lightSpeedOutStart"},
                { "label": "lightSpeedOutEnd", "value": "lightSpeedOutEnd"},
            ],

            "Rotating Exits" : [
                { "label": "rotateOut", "value": "rotateOut"},
                { "label": "rotateOutDownStart", "value": "rotateOutDownStart"},
                { "label": "rotateOutDownEnd", "value": "rotateOutDownEnd"},
                { "label": "rotateOutUpStart", "value": "rotateOutUpStart"},
                { "label": "rotateOutUpEnd", "value": "rotateOutUpEnd"},
            ],

            "Zooming Exits" : [
                { "label": "zoomOut", "value": "zoomOut"},
                { "label": "zoomOutDown", "value": "zoomOutDown"},
                { "label": "zoomOutStart", "value": "zoomOutStart"},
                { "label": "zoomOutEnd", "value": "zoomOutEnd"},
                { "label": "zoomOutUp", "value": "zoomOutUp"},
            ],

            "Sliding Exits" : [
                { "label": "slideOutDown", "value": "slideOutDown"},
                { "label": "slideOutStart", "value": "slideOutStart"},
                { "label": "slideOutEnd", "value": "slideOutEnd"},
                { "label": "slideOutUp", "value": "slideOutUp"},
            ],

            "Specials Exits" : [
                { "label": "rollOut", "value": "rollOut"},
            ],
        },
    },

    effects: {
        hover : {
            "Default": [{ "label": __trans("None", "pds-blocks"), "value": ""}],

            "Background" : [
                { "label": "Gradient-Left", "value": "pds-hvr-gradient-move"},
                { "label": "Gradient-Right", "value": "pds-hvr-gradient-move-revert"},
                { "label": __trans("Gradient-Rotate", "pds-blocks"), "value": "bg-hvr-gradient-rotation"},
            ],

            "Scale Up" : [
                { "label": "Grow-05%", "value": "pds-hvr-scale-05"},
                { "label": "Grow-10%", "value": "pds-hvr-scale-10"},
                { "label": "Grow-15%", "value": "pds-hvr-scale-15"},
                { "label": "Grow-25%", "value": "pds-hvr-scale-25"},
            ],

            "Shrink Down" : [
                { "label": "Shrink-05%", "value": "pds-hvr-scale--05"},
                { "label": "Shrink-10%", "value": "pds-hvr-scale--10"},
                { "label": "Shrink-15%", "value": "pds-hvr-scale--15"},
                { "label": "Shrink-25%", "value": "pds-hvr-scale--25"},
            ],

            "Animate CSS" : [
                { "label": "Floating", "value": "pds-hvr-floating"},
                { "label": "Shaking", "value": "pds-hvr-ringing"},
                { "label": "Bounce", "value": "pds-hvr-bounce"},
                { "label": "Flash", "value": "pds-hvr-flash"},
                { "label": "Pulse", "value": "pds-hvr-pulse"},
                { "label": "RubberBand", "value": "pds-hvr-rubberBand"},
                { "label": "ShakeX", "value": "pds-hvr-shakeX"},
                { "label": "ShakeY", "value": "pds-hvr-shakeY"},
                { "label": "Tada", "value": "pds-hvr-tada"},
                { "label": "Jello", "value": "pds-hvr-jello"},
            ],
        },

        animations : {
            "Default": [{ "label": __trans("None", "pds-blocks"), "value": ""}],

            "Moving" : [
                { "label": __trans("Floating", "pds-blocks"), "value": "pds-animate-floating"},
                { "label": __trans("Ringing", "pds-blocks"), "value": "pds-animate-ringing"},
            ],

            "Background" : [
                { "label": __trans("Gradient Rotation", "pds-blocks"), "value": "bg-animated-gradient-rotation"},
                { "label": __trans("Zooming", "pds-blocks"), "value": "bg-animated-zoom"},
                { "label": __trans("Animate-X", "pds-blocks"), "value": "bg-animated-x"},
                { "label": __trans("Animate-Y", "pds-blocks"), "value": "bg-animated-y"},
            ],
        },

        shadows : {
            "Default": [{ "label": __trans("None", "pds-blocks"), "value": ""}],
            
            "Standard" : [
                { "label": "DP-1", "value": "bx-shadow-dp-1"},
                { "label": "DP-2", "value": "bx-shadow-dp-2"},
                { "label": "DP-3", "value": "bx-shadow-dp-3"},
                { "label": "DP-4", "value": "bx-shadow-dp-4"},
                { "label": "DP-5", "value": "bx-shadow-dp-5"},
                { "label": "DP-1Y", "value": "bx-shadow-dp-1y"},
                { "label": "DP-2Y", "value": "bx-shadow-dp-2y"},
            ],

            "Glass Effects" : [
                { "label": __trans("Tiny", "pds-blocks"), "value": "bx-shadow-gls-dp-1"},
                { "label": __trans("Small", "pds-blocks"), "value": "bx-shadow-gls-dp-2"},
                { "label": __trans("Medium", "pds-blocks"), "value": "bx-shadow-gls-dp-3"},
            ],

            "TailWind" : [
                { "label": __trans("Standard", "pds-blocks"), "value": "bx-shadow-tw"},
                { "label": __trans("Small", "pds-blocks"), "value": "bx-shadow-tw-sm"},
                { "label": __trans("Medium", "pds-blocks"), "value": "bx-shadow-tw-md"},
                { "label": __trans("Large", "pds-blocks"), "value": "bx-shadow-tw-lg"},
                { "label": "xLarge", "value": "bx-shadow-tw-xl"},
                { "label": __trans("Huge", "pds-blocks"), "value": "bx-shadow-tw-xxl"},
            ],
        },

        other_effects : {
            "Default": [{ "label": __trans("None", "pds-blocks"), "value": ""}],
            
            "Flexbox Effects" : [
                { "label": __trans("ShrinkOn", "pds-blocks"), "value": "flex-shrink-on"},
                { "label": __trans("ShrinkOff", "pds-blocks"), "value": "flex-shrink-off "},
                { "label": __trans("GrowOn", "pds-blocks"), "value": "flex-grow-on"},
                { "label": __trans("GrowOff", "pds-blocks"), "value": "flex-grow-off"},
            ],
            
            "Scroll Effects" : [
                { "label": __trans("Marquee Slider", "pds-blocks"), "value": "px-marquee"},
                { "label": __trans("Marquee Reverse", "pds-blocks"), "value": "px-marquee-reverse"},
                { "label": __trans("Snap Scroll Y", "pds-blocks"), "value": "px-section-snap"},
                { "label": __trans("Snap Scroll X", "pds-blocks"), "value": "px-section-snap-x"},
                { "label": __trans("Snap Item", "pds-blocks"), "value": "px-section-snap-item"},
                { "label": __trans("Snap Disable", "pds-blocks"), "value": "no-snap"},
            ],
        },
    },

    component_sizes : [
        { label: __trans("Default", "pds-blocks"), value: '' },
        { label: __trans("Tiny", "pds-blocks"), value: 'tiny' },
        { label: __trans("Small", "pds-blocks"), value: 'small' },
        { label: __trans("Normal", "pds-blocks"), value: 'medium' },
        { label: __trans("Large", "pds-blocks"), value: 'large' },
        { label: __trans("xLarge", "pds-blocks"), value: 'xlarge' },
    ],

    sizes_range : {
        //===> Define Width Sizes <===//
        width_range : [50, 75, 100, 125, 150, 200, 225, 250, 275, 300, 320, 360, 390, 768 ,570 ,480 ,420, "auto", "fluid"],
        max_width_range : [1920, 1600, 1400, 1366, 1200, 1100, 768, 640, 570, 480, 420, 390, 360, 320, 280, 260, 200, 180],
        //===> Define Height Sizes <===//
        height_range : ["auto", "25%", "50%", "75%", "100%", "120%", "150%", "175%", "200%", "25vh", "50vh", "75vh", "100vh"],
        max_height_range : ["auto", "25%", "50%", "75%", "100%", "25vh", "50vh", "75vh", "100vh"],
        //===> Define Font Sizes <===//
        font_sizes: [10, 11, 12 ,13 ,14 ,15 ,16 ,17 ,18 ,19 ,20 ,22 ,24 ,25 ,26 ,28 ,30, "h1", "h2", "h3", "h4", "h5", "h6"],
    },

    styles: {
        zindex_options : [
            { "label": __trans("Default", "pds-blocks"), "value": ""},
            { "label": "Level.1", "value": "z-index-1"},
            { "label": "Level.2", "value": "z-index-2"},
            { "label": "Level.3", "value": "z-index-3"},
            { "label": "Level.4", "value": "z-index-4"},
            { "label": "Level.5", "value": "z-index-5"},
            { "label": "Level.6", "value": "z-index-6"},
            { "label": "Level.7", "value": "z-index-7"},
            { "label": "Level.8", "value": "z-index-8"},
            { "label": "Level.9", "value": "z-index-9"},
            { "label": "Level.10", "value": "z-index-10"},
            { "label": __trans("Lvl.Header", "pds-blocks"), "value": "z-index-header"},
            { "label": __trans("Lvl.Popups", "pds-blocks"), "value": "z-index-modal"},
            { "label": __trans("Lvl.Dropdowns", "pds-blocks"), "value": "z-index-dropdown"},
        ],

        position_options: [
            { "label": __trans("Default", "pds-blocks"), "value": ""},
            { "label": __trans("Fixed", "pds-blocks"), "value": "position-fx"},
            { "label": __trans("Static", "pds-blocks"), "value": "position-none"},
            { "label": __trans("Sticky", "pds-blocks"), "value": "position-st"},
            { "label": __trans("Absolute", "pds-blocks"), "value": "position-ab"},
            { "label": __trans("Relative", "pds-blocks"), "value": "position-rv"},
            { "label": __trans("Sticky(S)", "pds-blocks"), "value": "sticky-absolute"},
        ],

        preset_positions: [
            { "label": __trans("Default", "pds-blocks"), "value": ""},
            { "label": __trans("Fill Area", "pds-blocks"), "value": "position-full"},
            { "label": __trans("Centered", "pds-blocks"), "value": "pos-center"},
            { "label": __trans("Centered Y", "pds-blocks"), "value": "pos-center-y"},
            { "label": __trans("Centered X", "pds-blocks"), "value": "pos-center-x"},
            { "label": __trans("After Area Y ", "pds-blocks"), "value": "pos-after-y"},
            { "label": __trans("Before Area Y", "pds-blocks"), "value": "pos-before-y"},
            { "label": __trans("After Area X", "pds-blocks"), "value": "pos-after-x"},
            { "label": __trans("Before Area X", "pds-blocks"), "value": "pos-before-x"},
        ],

        radius_sizes: [
            { label: __trans("None", "pds-blocks"), value: '' },
            { label: __trans("Tiny", "pds-blocks"), value: 'radius-sm' },
            { label: __trans("Small", "pds-blocks"), value: 'radius-md' },
            { label: __trans("Medium", "pds-blocks"), value: 'radius-lg' },
            { label: __trans("Large", "pds-blocks"), value: 'radius-xl' },
            { label: __trans("xLarge", "pds-blocks"), value: 'radius-xxl' },
            { label: __trans("Circle", "pds-blocks"), value: 'radius-circle' },
            { label: __trans("Rounded", "pds-blocks"), value: 'radius-height' },
            { label: __trans("Section", "pds-blocks"), value: 'radius-section' },
            { label: __trans("Section@X2", "pds-blocks"), value: 'radius-section-x2' },
            { label: __trans("Section@X5", "pds-blocks"), value: 'radius-section-x5' },
        ],

        radius_directions: [
            { label: __trans("Default", "pds-blocks"), value: '' },
            { label: __trans("Top", "pds-blocks"), value: 'radius-top' },
            { label: __trans("Bottom", "pds-blocks"), value: 'radius-bottom' },
            { label: __trans("Start", "pds-blocks"), value: 'radius-start' },
            { label: __trans("End", "pds-blocks"), value: 'radius-end' },
            { label: __trans("Top/Start", "pds-blocks"), value: 'radius-top-start' },
            { label: __trans("Bottom/Start", "pds-blocks"), value: 'radius-bottom-start' },
            { label: __trans("Top/End", "pds-blocks"), value: 'radius-top-end' },
            { label: __trans("Bottom/End", "pds-blocks"), value: 'radius-bottom-end' },
        ],

        display_options: {
            "Mobile Screens" : [
                { "label": __trans("Flex", "pds-blocks"), "value": "display-flex"},
                { "label": __trans("Grid", "pds-blocks"), "value": "display-grid"},
                { "label": __trans("Block", "pds-blocks"), "value": "display-block"},
                { "label": __trans("Flexbox", "pds-blocks"), "value": "flexbox"},
                { "label": __trans("Inline-Block", "pds-blocks"), "value": "inline-block"},
                { "label": "Hidden SM <i class='pxi-arrow-up'><i>", "value": "hidden"},
                { "label": "Hidden SM <i class='pxi-arrow-down'><i>", "value": "hidden-sm-down"},
            ],
            "Tablet Screens" : [
                { "label": __trans("Flex MD", "pds-blocks"), "value": "display-md-flex"},
                { "label": __trans("Grid MD", "pds-blocks"), "value": "display-md-grid"},
                { "label": __trans("Block MD", "pds-blocks"), "value": "display-md-block"},
                { "label": "Hidden MD <i class='pxi-arrow-up'><i>", "value": "hidden-md-up"},
                { "label": "Hidden MD <i class='pxi-arrow-down'><i>", "value": "hidden-md-down"},
                { "label": __trans("Inline-Block MD", "pds-blocks"), "value": "inline-block-md"},
            ],
            "Laptop Screens" : [
                { "label": __trans("Flex LG", "pds-blocks"), "value": "display-lg-flex"},
                { "label": __trans("Grid LG", "pds-blocks"), "value": "display-lg-grid"},
                { "label": __trans("Block LG", "pds-blocks"), "value": "display-lg-block"},
                { "label": "Hidden LG <i class='pxi-arrow-up'><i>", "value": "hidden-lg-up"},
                { "label": "Hidden LG <i class='pxi-arrow-down'><i>", "value": "hidden-lg-down"},
                { "label": __trans("Inline-Block LG", "pds-blocks"), "value": "inline-block-lg"},
            ],
            "Desktop Screens" : [
                { "label": __trans("Flex XL", "pds-blocks"), "value": "display-xl-flex"},
                { "label": __trans("Grid XL", "pds-blocks"), "value": "display-xl-grid"},
                { "label": __trans("Block XL", "pds-blocks"), "value": "display-xl-block"},
                { "label": "Hidden XL <i class='pxi-arrow-up'><i>", "value": "hidden-xl-up"},
                { "label": "Hidden XL <i class='pxi-arrow-down'><i>", "value": "hidden-xl-down"},
                { "label": __trans("Inline-Block XG", "pds-blocks"), "value": "inline-block-xl"},
            ],
        },

        support_options: [
            { label: __trans("Margin", "pds-blocks"), value: 'enable-margin' },
            { label: __trans("Padding", "pds-blocks"), value: 'enable-padding' },
            { label: __trans("Border", "pds-blocks"), value: 'enable-border' },
            { label: __trans("Radius", "pds-blocks"), value: 'enable-radius' },
            { label: __trans("Display", "pds-blocks"), value: 'enable-display' },
            { label: __trans("Position", "pds-blocks"), value: 'enable-position' },
            { label: __trans("Animations", "pds-blocks"), value: 'enable-animations' },
            { label: __trans("Effects", "pds-blocks"), value: 'enable-effects' },
            { label: __trans("Marquee", "pds-blocks"), value: 'enable-marquee' },
        ],

        background_options: {
            sizes : [
                { label:__trans("Default", "pds-blocks"), value:"" },
                { label:"all-100", value:"bgs-100" },
                { label:"all-auto", value:"bgs-auto"},
                { label:"width-25", value:"bgw-25"},
                { label:"width-50", value:"bgw-50"},
                { label:"width-75", value:"bgw-75"},
                { label:"width-90", value:"bgw-90"},
                { label:"width-100", value:"bgw-100"},
                { label:"height-25", value:"bgh-25"},
                { label:"height-50", value:"bgh-50"},
                { label:"height-75", value:"bgh-75"},
                { label:"height-90", value:"bgh-90"},
                { label:"height-100", value:"bgh-100"},
            ],
        
            repeat : [
                { label:__trans("Default", "pds-blocks"), value:"" },
                { label:"repeat", value: "bgr"},
                { label:"repeat-x", value: "bgr-x"},
                { label:"repeat-y", value: "bgr-y"},
                { label:"repeat-none", value: "bgr-n"},
            ],
        
            positions : [
                { label:__trans("Default", "pds-blocks"), value:"" },
                { label:"top-start", value: "bgp-ts"},
                { label:"top-center", value: "bgp-tc"},
                { label:"top-end", value: "bgp-te"},
                { label:"center-start", value: "bgp-cs"},
                { label:"center-center", value: "bgp-cc"},
                { label:"center-end", value: "bgp-ce"},
                { label:"bottom-start", value: "bgp-bs"},
                { label:"bottom-center", value: "bgp-bc"},
                { label:"bottom-end", value: "bgp-be"},
            ],
    
            animations : [
                { label:__trans("None", "pds-blocks"), value:"" },
                { label:__trans("Animated X", "pds-blocks"), value: "bg-animated-x"},
                { label:__trans("Animated Y", "pds-blocks"), value: "bg-animated-y"},
                { label:__trans("BG Zooming", "pds-blocks"), value: "bg-animated-zoom"},
                { label:__trans("BG Rotation", "pds-blocks"), value: "bg-animated-gradient-rotation"},
            ],

            overlay : [
                { label:__trans("None", "pds-blocks"), value: ""},
                { label:__trans("Dark", "pds-blocks"), value: "overlay-dark"},
                { label:__trans("Light", "pds-blocks"), value: "overlay-light"},
                { label:__trans("Custom", "pds-blocks"), value: "overlay-custom"},
            ],
        },

        border_styles: [
            {"label": __trans("Default", "pds-blocks"),  "value": ""},
            {"label": __trans("Solid", "pds-blocks"), "value": "border-solid"},
            {"label": __trans("Dashed", "pds-blocks"), "value": "border-dashed"},
            {"label": __trans("Dotted", "pds-blocks"), "value": "border-dotted "}
        ]
    },

    typography: {
        //===> Weights List <===//
        weights: [
            { "label": __trans("Default", "pds-blocks"),  "value": ""},
            { "label": __trans("Thin", "pds-blocks"),  "value": "weight-thin"},
            { "label": __trans("Light", "pds-blocks"),  "value": "weight-light"},
            { "label": __trans("Extra Light", "pds-blocks"),  "value": "weight-xlight"},
            { "label": __trans("Normal", "pds-blocks"),  "value": "weight-normal"},
            { "label": __trans("Medium", "pds-blocks"),  "value": "weight-medium"},
            { "label": __trans("Semi-Bold", "pds-blocks"),  "value": "weight-bold"},
            { "label": __trans("Bold", "pds-blocks"),  "value": "weight-strong"},
            { "label": __trans("Heavy", "pds-blocks"),  "value": "weight-xbold"},
            { "label": __trans("Black", "pds-blocks"),  "value": "weight-black"}
        ],

        //===> Lineheight List <===//
        lineheight: [
            { "label": __trans("Default", "pds-blocks"),  "value": ""},
            { "label": "100%",  "value": "lineheight-100"},
            { "label": "120%",  "value": "lineheight-120"},
            { "label": "130%",  "value": "lineheight-130"},
            { "label": "150%",  "value": "lineheight-150"},
            { "label": "160%",  "value": "lineheight-160"},
            { "label": "170%",  "value": "lineheight-170"},
            { "label": "180%",  "value": "lineheight-180"},
            { "label": "inherit", "value": "lineheight-inherit"},
        ],

        shadows: {
            "Standard" : [
                { "label": __trans("None", "pds-blocks"),  "value": ""},
                { "label": "DP-1", "value": "tx-shadow-dp-1"},
                { "label": "DP-2", "value": "tx-shadow-dp-2"},
                { "label": "DP-3", "value": "tx-shadow-dp-3"},
                { "label": "DP-4", "value": "tx-shadow-dp-4"},
                { "label": "DP-5", "value": "tx-shadow-dp-5"},
                { "label": "DP-1Y", "value": "tx-shadow-dp-1y"},
            ],

            "TailWind" : [
                { "label": __trans("Standard", "pds-blocks"), "value": "tx-shadow-tw"},
                { "label": __trans("Small", "pds-blocks"), "value": "tx-shadow-tw-sm"},
                { "label": __trans("Medium", "pds-blocks"), "value": "tx-shadow-tw-md"},
                { "label": __trans("Large", "pds-blocks"), "value": "tx-shadow-tw-lg"},
                { "label": "xLarge", "value": "tx-shadow-tw-xl"},
                { "label": "TW-2XL", "value": "tx-shadow-tw-2xl"},
            ],
        },

        families: [
            { "label": __trans("Default", "pds-blocks"),  "value": ""},
            { "label": __trans("Primary", "pds-blocks"),  "value": "primary-font"},
            { "label": __trans("Secondary", "pds-blocks"),  "value": "secondary-font"},
            { "label": __trans("Style", "pds-blocks"),  "value": "style-font"},
        ],
    },
};