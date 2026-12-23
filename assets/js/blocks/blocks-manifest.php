<?php
// This file is generated. Do not modify it manually.
return array(
	'accordion' => array(
		'apiVersion' => 3,
		'name' => 'phenix/accordion',
		'version' => '2.0.0',
		'title' => 'Accordion',
		'category' => 'phenix-blocks',
		'description' => 'Questions and answers, one item open at a time: Accordion Items, each with a Trigger and a Content, all with the Group and Text options.',
		'keywords' => array(
			'faq',
			'collapse',
			'toggle',
			'questions'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'align' => array(
				'full'
			),
			'alignWide' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'visibility' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'div'
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'layout' => array(
				'type' => 'string',
				'default' => ''
			),
			'hover' => array(
				'type' => 'boolean',
				'default' => false
			)
		),
		'example' => array(
			'innerBlocks' => array(
				array(
					'name' => 'phenix/accordion-item',
					'attributes' => array(
						'open' => true
					),
					'innerBlocks' => array(
						array(
							'name' => 'phenix/accordion-trigger',
							'attributes' => array(
								'content' => 'How long does a project take?',
								'open' => true
							)
						),
						array(
							'name' => 'phenix/accordion-content',
							'attributes' => array(
								'open' => true
							),
							'innerBlocks' => array(
								array(
									'name' => 'phenix/text',
									'attributes' => array(
										'content' => 'Most projects take four to eight weeks.'
									)
								)
							)
						)
					)
				),
				array(
					'name' => 'phenix/accordion-item',
					'innerBlocks' => array(
						array(
							'name' => 'phenix/accordion-trigger',
							'attributes' => array(
								'content' => 'Do you offer support?'
							)
						),
						array(
							'name' => 'phenix/accordion-content'
						)
					)
				)
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'accordion-content' => array(
		'apiVersion' => 3,
		'name' => 'phenix/accordion-content',
		'version' => '2.0.0',
		'title' => 'Accordion Content',
		'category' => 'phenix-blocks',
		'description' => 'The content of an Accordion Item, shown when its trigger is clicked: a Group with the full options and any blocks inside.',
		'parent' => array(
			'phenix/accordion-item'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'reusable' => false,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'visibility' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'div'
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'open' => array(
				'type' => 'boolean',
				'default' => false
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'accordion-item' => array(
		'apiVersion' => 3,
		'name' => 'phenix/accordion-item',
		'version' => '2.0.0',
		'title' => 'Accordion Item',
		'category' => 'phenix-blocks',
		'description' => 'One item of an Accordion: a Group holding its Trigger and its Content.',
		'ancestor' => array(
			'phenix/accordion'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'reusable' => false,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'visibility' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'div'
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'open' => array(
				'type' => 'boolean',
				'default' => false
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'accordion-trigger' => array(
		'apiVersion' => 3,
		'name' => 'phenix/accordion-trigger',
		'version' => '2.0.0',
		'title' => 'Accordion Trigger',
		'category' => 'phenix-blocks',
		'description' => 'The title of an Accordion Item that opens its content: a Text with the full text options and an icon.',
		'parent' => array(
			'phenix/accordion-item'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'reusable' => false,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'type' => array(
				'type' => 'string',
				'default' => 'headline'
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'h3'
			),
			'content' => array(
				'type' => 'string',
				'default' => ''
			),
			'setting' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					'hasIcon' => true,
					'icon' => 'fas fa-plus'
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'open' => array(
				'type' => 'boolean',
				'default' => false
			)
		),
		'usesContext' => array(
			'postId',
			'postType',
			'phenix/userId',
			'phenix/termId'
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'breadcrumb' => array(
		'apiVersion' => 3,
		'name' => 'phenix/breadcrumb',
		'version' => '1.0.0',
		'title' => 'Breadcrumb',
		'category' => 'phenix-blocks',
		'description' => 'The links from the home page to the page being viewed. The items come from the site; the separator, the home link and the styling are set here.',
		'keywords' => array(
			'breadcrumb',
			'page head',
			'navigation'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			),
			'setting' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'button' => array(
		'apiVersion' => 3,
		'name' => 'phenix/button',
		'version' => '1.0.0',
		'title' => 'Button',
		'category' => 'phenix-blocks',
		'description' => '',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'anchor' => false,
			'ariaLabel' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'className' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			),
			'isLink' => array(
				'type' => 'boolean',
				'default' => false
			),
			'inNewTab' => array(
				'type' => 'boolean',
				'default' => false
			),
			'iconLabel' => array(
				'type' => 'boolean',
				'default' => false
			),
			'iconEnd' => array(
				'type' => 'boolean',
				'default' => false
			),
			'label' => array(
				'type' => 'string',
				'default' => 'Button'
			),
			'url' => array(
				'type' => 'string',
				'default' => '#none'
			),
			'type' => array(
				'type' => 'string',
				'default' => 'btn'
			),
			'icon' => array(
				'type' => 'string',
				'default' => 'fas fa-icons'
			),
			'size' => array(
				'type' => 'string',
				'default' => 'normal'
			),
			'outline' => array(
				'type' => 'string',
				'default' => ''
			),
			'data_id' => array(
				'type' => 'string',
				'default' => ''
			),
			'data_modal' => array(
				'type' => 'string',
				'default' => ''
			),
			'isLightBox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'lightbox_src' => array(
				'type' => 'boolean',
				'default' => false
			),
			'lightbox_type' => array(
				'type' => 'string',
				'default' => 'image'
			),
			'states' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'usesContext' => array(
			'postId',
			'postType',
			'phenix/userId',
			'phenix/termId'
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'card' => array(
		'apiVersion' => 3,
		'name' => 'phenix/card',
		'version' => '1.0.0',
		'title' => 'Card',
		'category' => 'phenix-blocks',
		'description' => 'The card of a query block, repeated for each item (each user in Users Query, each post in Posts Query, each term in Taxonomies). Bind its blocks to Phenix Data to show the item\'s fields. Outside a query block it shows the current post.',
		'usesContext' => array(
			'phenix/usersQuery',
			'phenix/usersTemplatePart',
			'phenix/postsQuery',
			'phenix/postsTemplatePart',
			'phenix/taxonomiesQuery',
			'phenix/taxonomiesTemplatePart',
			'postId',
			'postType'
		),
		'supports' => array(
			'html' => false,
			'reusable' => false,
			'renaming' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'container' => array(
		'apiVersion' => 3,
		'name' => 'phenix/container',
		'version' => '1.0.0',
		'title' => 'Container',
		'keywords' => array(
			'pds',
			'pds-blocks',
			'section',
			'group',
			'wrapper',
			'container'
		),
		'category' => 'phenix-blocks',
		'description' => '',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'ariaLabel' => true,
			'align' => array(
				'full'
			),
			'alignWide' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'visibility' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'div'
			),
			'size' => array(
				'type' => 'string',
				'default' => ''
			),
			'isSection' => array(
				'type' => 'boolean',
				'default' => false
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'custom-code' => array(
		'apiVersion' => 3,
		'name' => 'phenix/custom-code',
		'version' => '1.0.0',
		'title' => 'Custom Code',
		'category' => 'phenix-blocks',
		'description' => 'Inject Custom HTML/CSS/JavaScript code into your page',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			),
			'type' => array(
				'type' => 'string',
				'default' => 'html'
			),
			'code' => array(
				'type' => 'string',
				'default' => ''
			),
			'print_in' => array(
				'type' => 'string',
				'default' => ''
			),
			'code_preview' => array(
				'type' => 'boolean',
				'default' => false
			),
			'dev_preview' => array(
				'type' => 'boolean',
				'default' => false
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'grid-column' => array(
		'apiVersion' => 3,
		'name' => 'phenix/column',
		'version' => '0.1.0',
		'title' => 'Grid Column',
		'keywords' => array(
			'pds',
			'pds-blocks',
			'column',
			'group',
			'wrapper',
			'row',
			'flex',
			'layout',
			'grid'
		),
		'category' => 'phenix-blocks',
		'description' => '',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'align' => array(
				'full'
			),
			'alignWide' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'visibility' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'div'
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			),
			'size' => array(
				'type' => 'string',
				'default' => '0'
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'grid-row' => array(
		'apiVersion' => 3,
		'name' => 'phenix/row',
		'version' => '0.1.0',
		'title' => 'Grid Row',
		'keywords' => array(
			'pds',
			'pds-blocks',
			'section',
			'group',
			'wrapper',
			'row',
			'flex',
			'layout',
			'grid'
		),
		'category' => 'phenix-blocks',
		'description' => '',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'align' => array(
				'full'
			),
			'alignWide' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'slider' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'group' => array(
		'apiVersion' => 3,
		'name' => 'phenix/group',
		'version' => '0.1.0',
		'title' => 'Group',
		'keywords' => array(
			'pds',
			'pds-blocks',
			'group',
			'wrapper',
			'container'
		),
		'category' => 'phenix-blocks',
		'description' => 'Flexbox Container to Group the Elements Together from Phenix Blocks.',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'align' => array(
				'full'
			),
			'alignWide' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'visibility' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'div'
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'icon-element' => array(
		'apiVersion' => 3,
		'name' => 'phenix/icon-element',
		'version' => '1.0.0',
		'title' => 'Icon Element',
		'category' => 'phenix-blocks',
		'description' => '',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'type' => array(
				'type' => 'string',
				'default' => 'font'
			),
			'setting' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'usesContext' => array(
			'postId',
			'postType',
			'phenix/userId',
			'phenix/termId'
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'language-button' => array(
		'apiVersion' => 3,
		'name' => 'phenix/language-button',
		'version' => '2.0.0',
		'title' => 'Language Button',
		'category' => 'phenix-blocks',
		'description' => 'The button of a Languages dropdown: shows the current language and opens the list. The Button options, with the name or code and the flag.',
		'parent' => array(
			'phenix/languages'
		),
		'usesContext' => array(
			'phenix/languages'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'reusable' => false,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'className' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'isLink' => array(
				'type' => 'boolean',
				'default' => false
			),
			'iconLabel' => array(
				'type' => 'boolean',
				'default' => false
			),
			'iconEnd' => array(
				'type' => 'boolean',
				'default' => false
			),
			'label' => array(
				'type' => 'string',
				'default' => 'Language'
			),
			'url' => array(
				'type' => 'string',
				'default' => ''
			),
			'type' => array(
				'type' => 'string',
				'default' => 'btn'
			),
			'icon' => array(
				'type' => 'string',
				'default' => 'fas fa-icons'
			),
			'size' => array(
				'type' => 'string',
				'default' => 'normal'
			),
			'outline' => array(
				'type' => 'string',
				'default' => ''
			),
			'states' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'show' => array(
				'type' => 'string',
				'default' => 'name'
			),
			'flag' => array(
				'type' => 'boolean',
				'default' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'language-link' => array(
		'apiVersion' => 3,
		'name' => 'phenix/language-link',
		'version' => '2.0.0',
		'title' => 'Language Link',
		'category' => 'phenix-blocks',
		'description' => 'A link to the page in another language, repeated for every language: the Button options, with the name or code and the flag.',
		'parent' => array(
			'phenix/language-list'
		),
		'usesContext' => array(
			'phenix/languages'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'reusable' => false,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'className' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'isLink' => array(
				'type' => 'boolean',
				'default' => true
			),
			'iconLabel' => array(
				'type' => 'boolean',
				'default' => false
			),
			'iconEnd' => array(
				'type' => 'boolean',
				'default' => false
			),
			'label' => array(
				'type' => 'string',
				'default' => 'Language'
			),
			'url' => array(
				'type' => 'string',
				'default' => '#none'
			),
			'type' => array(
				'type' => 'string',
				'default' => 'btn'
			),
			'icon' => array(
				'type' => 'string',
				'default' => 'fas fa-icons'
			),
			'size' => array(
				'type' => 'string',
				'default' => 'normal'
			),
			'outline' => array(
				'type' => 'string',
				'default' => ''
			),
			'states' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'show' => array(
				'type' => 'string',
				'default' => 'name'
			),
			'flag' => array(
				'type' => 'boolean',
				'default' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'language-list' => array(
		'apiVersion' => 3,
		'name' => 'phenix/language-list',
		'version' => '2.0.0',
		'title' => 'Language List',
		'category' => 'phenix-blocks',
		'description' => 'The list of a Languages block: a Group holding the Language Link, and any other blocks.',
		'parent' => array(
			'phenix/languages'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'reusable' => false,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'visibility' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'div'
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'languages' => array(
		'apiVersion' => 3,
		'name' => 'phenix/languages',
		'version' => '2.0.0',
		'title' => 'Languages',
		'category' => 'phenix-blocks',
		'description' => 'A language switcher: a dropdown or a list of links to the same page in the other languages, from Polylang, WPML, TranslatePress or your own list.',
		'keywords' => array(
			'language',
			'switcher',
			'translation',
			'polylang',
			'wpml'
		),
		'providesContext' => array(
			'phenix/languages' => 'languages'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'align' => array(
				'full'
			),
			'alignWide' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'visibility' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'div'
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'layout' => array(
				'type' => 'string',
				'default' => 'dropdown'
			),
			'languages' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'example' => array(
			'innerBlocks' => array(
				array(
					'name' => 'phenix/language-button',
					'attributes' => array(
						'size' => 'small'
					)
				),
				array(
					'name' => 'phenix/language-list',
					'innerBlocks' => array(
						array(
							'name' => 'phenix/language-link',
							'attributes' => array(
								'size' => 'small'
							)
						)
					)
				)
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'logical-block' => array(
		'apiVersion' => 3,
		'name' => 'phenix/logical-block',
		'version' => '1.0.0',
		'title' => 'Logic Content',
		'category' => 'phenix-blocks',
		'description' => 'Show and Hide Blocks with Logical Conditions',
		'supports' => array(
			'html' => false,
			'inserter' => false,
			'renaming' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'logic' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'logo' => array(
		'apiVersion' => 3,
		'name' => 'phenix/logo',
		'version' => '0.1.0',
		'title' => 'Phenix Logo',
		'category' => 'phenix-blocks',
		'description' => 'Main Logo Block for Phenix Header.',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			),
			'site_title' => array(
				'type' => 'string',
				'default' => ''
			),
			'logo' => array(
				'type' => 'string',
				'default' => ''
			),
			'size' => array(
				'type' => 'string',
				'default' => '42px'
			),
			'width' => array(
				'type' => 'string',
				'default' => ''
			),
			'site_link' => array(
				'type' => 'string',
				'default' => '#none'
			),
			'logo_id' => array(
				'type' => 'number',
				'default' => 0
			),
			'favicon_id' => array(
				'type' => 'number',
				'default' => 0
			),
			'fevicon' => array(
				'type' => 'string',
				'default' => ''
			),
			'responsive' => array(
				'type' => 'boolean',
				'default' => false
			),
			'use_fevicon' => array(
				'type' => 'boolean',
				'default' => false
			),
			'mobile_logo' => array(
				'type' => 'string',
				'default' => ''
			),
			'mobile_logo_id' => array(
				'type' => 'number',
				'default' => 0
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'map' => array(
		'apiVersion' => 3,
		'name' => 'phenix/map',
		'version' => '2.0.0',
		'title' => 'Google Maps',
		'category' => 'phenix-blocks',
		'description' => 'A Google map, with optional locations beside it that move the map when clicked. No API key needed.',
		'keywords' => array(
			'map',
			'google',
			'location',
			'address',
			'branches'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'align' => array(
				'full'
			),
			'alignWide' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'visibility' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'div'
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'example' => array(
			'innerBlocks' => array(
				array(
					'name' => 'phenix/map-view',
					'attributes' => array(
						'address' => 'Cairo, Egypt'
					)
				)
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'map-location' => array(
		'apiVersion' => 3,
		'name' => 'phenix/map-location',
		'version' => '2.0.0',
		'title' => 'Map Location',
		'category' => 'phenix-blocks',
		'description' => 'A location of a Google Maps block: a Group that shows its address on the map when clicked. The address can come from a custom field.',
		'ancestor' => array(
			'phenix/map'
		),
		'usesContext' => array(
			'postId',
			'postType',
			'phenix/userId',
			'phenix/termId'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'reusable' => false,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'visibility' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'div'
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'address' => array(
				'type' => 'string',
				'default' => ''
			),
			'zoom' => array(
				'type' => 'string',
				'default' => ''
			),
			'states' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'map-view' => array(
		'apiVersion' => 3,
		'name' => 'phenix/map-view',
		'version' => '2.0.0',
		'title' => 'Map View',
		'category' => 'phenix-blocks',
		'description' => 'The map of a Google Maps block: address or coordinates, zoom, map or satellite, and ratio.',
		'ancestor' => array(
			'phenix/map'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'reusable' => false,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'visibility' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'div'
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'address' => array(
				'type' => 'string',
				'default' => ''
			),
			'zoom' => array(
				'type' => 'string',
				'default' => '14'
			),
			'mapType' => array(
				'type' => 'string',
				'default' => ''
			),
			'ratio' => array(
				'type' => 'string',
				'default' => '16x9'
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'media-element' => array(
		'apiVersion' => 3,
		'name' => 'phenix/media-element',
		'version' => '1.0.0',
		'title' => 'Multimedia',
		'category' => 'phenix-blocks',
		'description' => '',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'main' => array(
				'type' => 'string',
				'default' => 'px-media'
			),
			'setting' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'url' => array(
				'type' => 'string',
				'default' => '#none'
			),
			'isLightBox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'lightbox_src' => array(
				'type' => 'boolean',
				'default' => false
			),
			'lightbox_type' => array(
				'type' => 'string',
				'default' => 'image'
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'usesContext' => array(
			'postId',
			'postType',
			'phenix/userId',
			'phenix/termId'
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'menu-item' => array(
		'apiVersion' => 3,
		'name' => 'phenix/menu-item',
		'version' => '1.0.0',
		'title' => 'Menu Item',
		'category' => 'phenix-blocks',
		'description' => 'A link in a Dynamic Menu set to Custom Items. Menu Items inside it make a dropdown.',
		'parent' => array(
			'phenix/navigation',
			'phenix/menu-item'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'reusable' => false,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'label' => array(
				'type' => 'string',
				'default' => ''
			),
			'url' => array(
				'type' => 'string',
				'default' => ''
			),
			'inNewTab' => array(
				'type' => 'boolean',
				'default' => false
			),
			'icon' => array(
				'type' => 'string',
				'default' => ''
			),
			'submenu' => array(
				'type' => 'boolean',
				'default' => false
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'navigation' => array(
		'apiVersion' => 3,
		'name' => 'phenix/navigation',
		'version' => '0.1.0',
		'title' => 'Dynamic Menu',
		'category' => 'phenix-blocks',
		'description' => '',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'align' => array(
				'full'
			),
			'alignWide' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			),
			'menu_type' => array(
				'type' => 'string',
				'default' => 'classic'
			),
			'items_source' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'nav'
			),
			'menu_id' => array(
				'type' => 'string',
				'default' => ''
			),
			'arrow_icon' => array(
				'type' => 'string',
				'default' => 'fas fa-angle-down'
			),
			'responsive' => array(
				'type' => 'boolean',
				'default' => false
			),
			'collapse' => array(
				'type' => 'string',
				'default' => 'md'
			),
			'toggle' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'dropdown' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'mobile_mode' => array(
				'type' => 'string',
				'default' => 'dropdown'
			),
			'effect' => array(
				'type' => 'string',
				'default' => 'slide'
			),
			'direction' => array(
				'type' => 'string',
				'default' => 'vertical'
			),
			'hover' => array(
				'type' => 'boolean',
				'default' => false
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'items_icon_op' => array(
				'type' => 'boolean',
				'default' => false
			),
			'count_badge' => array(
				'type' => 'boolean',
				'default' => false
			),
			'items_icon' => array(
				'type' => 'string',
				'default' => 'fas fa-link'
			),
			'items_count' => array(
				'type' => 'string',
				'default' => '8'
			),
			'post_type' => array(
				'type' => 'string',
				'default' => 'post'
			),
			'withTerms' => array(
				'type' => 'boolean',
				'default' => false
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'page-head' => array(
		'apiVersion' => 3,
		'name' => 'phenix/page-head',
		'version' => '0.1.0',
		'title' => 'Page Head',
		'category' => 'phenix-blocks',
		'description' => 'Page Title and Breadcrumb.',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'align' => array(
				'full'
			),
			'alignWide' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			),
			'mode' => array(
				'type' => 'string',
				'default' => 'title-breadcrumb'
			),
			'setting' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'popup' => array(
		'apiVersion' => 3,
		'name' => 'phenix/popup',
		'version' => '0.1.0',
		'title' => 'Popup/Modal',
		'category' => 'phenix-blocks',
		'description' => '',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'align' => array(
				'full'
			),
			'alignWide' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			),
			'align' => array(
				'type' => 'string',
				'default' => 'full'
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'setting' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'progress' => array(
		'apiVersion' => 3,
		'name' => 'phenix/progress',
		'version' => '1.0.0',
		'title' => 'Progress',
		'category' => 'phenix-blocks',
		'description' => 'A progress bar, circle or radial meter that fills when it scrolls into view. Runs on the Phenix progress script.',
		'keywords' => array(
			'progress',
			'bar',
			'skill',
			'meter',
			'circle'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'setting' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'example' => array(
			'attributes' => array(
				'setting' => array(
					'value' => 70
				)
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'query' => array(
		'apiVersion' => 3,
		'name' => 'phenix/query',
		'version' => '2.0.0',
		'title' => 'Posts Query',
		'category' => 'phenix-blocks',
		'description' => 'Lists posts with a Grid Row and a Card inside it, repeated for each post, or a theme card template.',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'align' => array(
				'full'
			),
			'alignWide' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'providesContext' => array(
			'phenix/postsQuery' => 'query',
			'phenix/postsTemplatePart' => 'template_part'
		),
		'attributes' => array(
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			),
			'query' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'template_part' => array(
				'type' => 'string',
				'default' => ''
			),
			'part_options' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'slider' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'tab-button' => array(
		'apiVersion' => 3,
		'name' => 'phenix/tab-button',
		'version' => '2.0.0',
		'title' => 'Tab Button',
		'category' => 'phenix-blocks',
		'description' => 'A button of a Tabs block: the Button options, with hover and active colors. It opens its panel.',
		'parent' => array(
			'phenix/tabs-navigation'
		),
		'usesContext' => array(
			'postId',
			'postType',
			'phenix/userId',
			'phenix/termId'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'reusable' => false,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'className' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'isLink' => array(
				'type' => 'boolean',
				'default' => true
			),
			'iconLabel' => array(
				'type' => 'boolean',
				'default' => false
			),
			'iconEnd' => array(
				'type' => 'boolean',
				'default' => false
			),
			'label' => array(
				'type' => 'string',
				'default' => 'Tab'
			),
			'url' => array(
				'type' => 'string',
				'default' => ''
			),
			'type' => array(
				'type' => 'string',
				'default' => 'btn'
			),
			'icon' => array(
				'type' => 'string',
				'default' => 'fas fa-icons'
			),
			'size' => array(
				'type' => 'string',
				'default' => 'normal'
			),
			'outline' => array(
				'type' => 'string',
				'default' => ''
			),
			'states' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'tab-panel' => array(
		'apiVersion' => 3,
		'name' => 'phenix/tab-panel',
		'version' => '2.0.0',
		'title' => 'Tab Panel',
		'category' => 'phenix-blocks',
		'description' => 'One panel of a Tabs block: a Group with the full options, opened by its button.',
		'parent' => array(
			'phenix/tabs-panels'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'reusable' => false,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'visibility' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'div'
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'isActive' => array(
				'type' => 'boolean',
				'default' => false
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'tabs' => array(
		'apiVersion' => 3,
		'name' => 'phenix/tabs',
		'version' => '2.0.0',
		'title' => 'Tabs',
		'category' => 'phenix-blocks',
		'description' => 'Panels shown one at a time from a row of buttons. Each part (navigation, buttons, panels) has its own options. Runs on the Phenix tabs script.',
		'keywords' => array(
			'tabs',
			'panels',
			'switcher',
			'vertical tabs'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'reusable' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'visibility' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'div'
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'layout' => array(
				'type' => 'string',
				'default' => ''
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js',
		'example' => array(
			'innerBlocks' => array(
				array(
					'name' => 'phenix/tabs-navigation',
					'attributes' => array(
						'isFlexbox' => true
					),
					'innerBlocks' => array(
						array(
							'name' => 'phenix/tab-button',
							'attributes' => array(
								'label' => 'Design',
								'url' => '#tab-design'
							)
						),
						array(
							'name' => 'phenix/tab-button',
							'attributes' => array(
								'label' => 'Build',
								'url' => '#tab-build'
							)
						)
					)
				),
				array(
					'name' => 'phenix/tabs-panels',
					'innerBlocks' => array(
						array(
							'name' => 'phenix/tab-panel',
							'attributes' => array(
								'id' => 'tab-design',
								'isActive' => true
							),
							'innerBlocks' => array(
								array(
									'name' => 'phenix/text',
									'attributes' => array(
										'content' => 'We start with the layout and the content.'
									)
								)
							)
						),
						array(
							'name' => 'phenix/tab-panel',
							'attributes' => array(
								'id' => 'tab-build'
							)
						)
					)
				)
			)
		)
	),
	'tabs-navigation' => array(
		'apiVersion' => 3,
		'name' => 'phenix/tabs-navigation',
		'version' => '2.0.0',
		'title' => 'Tabs Navigation',
		'category' => 'phenix-blocks',
		'description' => 'The wrapper of the tab buttons: a Group with the full layout and styling options, and a column size in a side layout.',
		'parent' => array(
			'phenix/tabs'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'reusable' => false,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'visibility' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'div'
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'size' => array(
				'type' => 'string',
				'default' => ''
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'tabs-panels' => array(
		'apiVersion' => 3,
		'name' => 'phenix/tabs-panels',
		'version' => '2.0.0',
		'title' => 'Tabs Panels',
		'category' => 'phenix-blocks',
		'description' => 'The wrapper of the tab panels, with a column size to line up with the navigation in a side layout.',
		'parent' => array(
			'phenix/tabs'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'reusable' => false,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'visibility' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'div'
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'size' => array(
				'type' => 'string',
				'default' => ''
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'taxonomies' => array(
		'apiVersion' => 3,
		'name' => 'phenix/taxonomies',
		'version' => '2.0.0',
		'title' => 'Taxonomies',
		'category' => 'phenix-blocks',
		'description' => 'Lists the terms of a taxonomy with a Grid Row and a Card inside it, repeated for each term, or a theme card template.',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'align' => array(
				'full'
			),
			'alignWide' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'providesContext' => array(
			'phenix/taxonomiesQuery' => 'query',
			'phenix/taxonomiesTemplatePart' => 'template_part'
		),
		'attributes' => array(
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'query' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'template_part' => array(
				'type' => 'string',
				'default' => ''
			),
			'part_options' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'slider' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'text' => array(
		'apiVersion' => 3,
		'name' => 'phenix/text',
		'version' => '1.0.0',
		'title' => 'Text Element',
		'keywords' => array(
			'pds',
			'pds-blocks',
			'inline',
			'headline',
			'paragraph',
			'title',
			'text'
		),
		'category' => 'phenix-blocks',
		'description' => 'Text elements for Headlines/Titles and Paragraphs or Lists.',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'type' => array(
				'type' => 'string',
				'default' => 'paragraph'
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'p'
			),
			'content' => array(
				'type' => 'string',
				'default' => ''
			),
			'setting' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'usesContext' => array(
			'postId',
			'postType',
			'phenix/userId',
			'phenix/termId'
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'text-list-item' => array(
		'apiVersion' => 3,
		'name' => 'phenix/text-list-item',
		'version' => '1.0.0',
		'title' => 'List Item',
		'keywords' => array(
			'pds',
			'pds-blocks',
			'inline',
			'li'
		),
		'category' => 'phenix-blocks',
		'description' => 'Text <li> element for Lists.',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'li'
			),
			'content' => array(
				'type' => 'string',
				'default' => ''
			),
			'setting' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'theme-part' => array(
		'apiVersion' => 3,
		'name' => 'phenix/theme-part',
		'version' => '0.1.0',
		'title' => 'Theme Part',
		'category' => 'phenix-blocks',
		'description' => 'Pull a Dynamic Template Part From Current Theme.',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'align' => array(
				'full'
			),
			'alignWide' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			),
			'part_name' => array(
				'type' => 'string',
				'default' => '_placeholder'
			),
			'part_options' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'template_meta' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'timer' => array(
		'apiVersion' => 3,
		'name' => 'phenix/timer',
		'version' => '2.0.0',
		'title' => 'Countdown Timer',
		'category' => 'phenix-blocks',
		'description' => 'Counts down to a date and time, or up as a stopwatch: Timer Units, each with a number and a label, all with the Group and Text options.',
		'keywords' => array(
			'countdown',
			'timer',
			'stopwatch',
			'clock',
			'offer'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'align' => array(
				'full'
			),
			'alignWide' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'visibility' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'div'
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => true
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					'align' => 'align-center-x'
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'type' => array(
				'type' => 'string',
				'default' => 'countdown'
			),
			'date' => array(
				'type' => 'string',
				'default' => ''
			),
			'time' => array(
				'type' => 'string',
				'default' => '00:00'
			),
			'message' => array(
				'type' => 'string',
				'default' => ''
			)
		),
		'example' => array(
			'attributes' => array(
				'date' => '2030-01-01'
			),
			'innerBlocks' => array(
				array(
					'name' => 'phenix/timer-unit',
					'innerBlocks' => array(
						array(
							'name' => 'phenix/timer-number',
							'attributes' => array(
								'unit' => 'days'
							)
						),
						array(
							'name' => 'phenix/timer-label',
							'attributes' => array(
								'content' => 'Days'
							)
						)
					)
				),
				array(
					'name' => 'phenix/timer-unit',
					'innerBlocks' => array(
						array(
							'name' => 'phenix/timer-number',
							'attributes' => array(
								'unit' => 'hours'
							)
						),
						array(
							'name' => 'phenix/timer-label',
							'attributes' => array(
								'content' => 'Hours'
							)
						)
					)
				),
				array(
					'name' => 'phenix/timer-unit',
					'innerBlocks' => array(
						array(
							'name' => 'phenix/timer-number',
							'attributes' => array(
								'unit' => 'minutes'
							)
						),
						array(
							'name' => 'phenix/timer-label',
							'attributes' => array(
								'content' => 'Minutes'
							)
						)
					)
				),
				array(
					'name' => 'phenix/timer-unit',
					'innerBlocks' => array(
						array(
							'name' => 'phenix/timer-number',
							'attributes' => array(
								'unit' => 'seconds'
							)
						),
						array(
							'name' => 'phenix/timer-label',
							'attributes' => array(
								'content' => 'Seconds'
							)
						)
					)
				)
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'timer-label' => array(
		'apiVersion' => 3,
		'name' => 'phenix/timer-label',
		'version' => '2.0.0',
		'title' => 'Timer Label',
		'category' => 'phenix-blocks',
		'description' => 'The label of a Timer Unit (Days, Hours, …): a Text with the full text options.',
		'ancestor' => array(
			'phenix/timer'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'reusable' => false,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'type' => array(
				'type' => 'string',
				'default' => 'paragraph'
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'p'
			),
			'content' => array(
				'type' => 'string',
				'default' => ''
			),
			'setting' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'usesContext' => array(
			'postId',
			'postType',
			'phenix/userId',
			'phenix/termId'
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'timer-number' => array(
		'apiVersion' => 3,
		'name' => 'phenix/timer-number',
		'version' => '2.0.0',
		'title' => 'Timer Number',
		'category' => 'phenix-blocks',
		'description' => 'The number of a Timer Unit, filled every second by the timer: a Text with the full text options.',
		'ancestor' => array(
			'phenix/timer'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'reusable' => false,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'type' => array(
				'type' => 'string',
				'default' => 'paragraph'
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'p'
			),
			'content' => array(
				'type' => 'string',
				'default' => '00'
			),
			'setting' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'unit' => array(
				'type' => 'string',
				'default' => 'seconds'
			)
		),
		'usesContext' => array(
			'postId',
			'postType',
			'phenix/userId',
			'phenix/termId'
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'timer-unit' => array(
		'apiVersion' => 3,
		'name' => 'phenix/timer-unit',
		'version' => '2.0.0',
		'title' => 'Timer Unit',
		'category' => 'phenix-blocks',
		'description' => 'One unit of a Countdown Timer (days, hours, minutes or seconds): a Group holding its number and its label.',
		'ancestor' => array(
			'phenix/timer'
		),
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'reusable' => false,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'htmlAttributes' => array(
				'type' => 'array'
			),
			'visibility' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'tagName' => array(
				'type' => 'string',
				'default' => 'div'
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'user-template' => array(
		'apiVersion' => 3,
		'name' => 'phenix/user-template',
		'version' => '1.0.0',
		'title' => 'User Template',
		'category' => 'phenix-blocks',
		'parent' => array(
			'phenix/users-query'
		),
		'description' => 'The card of Users Query blocks saved before the Card block. Change it to a Card from the block toolbar.',
		'usesContext' => array(
			'phenix/usersQuery',
			'phenix/usersTemplatePart'
		),
		'supports' => array(
			'html' => false,
			'inserter' => false,
			'reusable' => false,
			'renaming' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'attributes' => array(
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	),
	'users-query' => array(
		'apiVersion' => 3,
		'name' => 'phenix/users-query',
		'version' => '2.0.0',
		'title' => 'Users Query',
		'category' => 'phenix-blocks',
		'description' => 'Lists site users with a Grid Row and a Card inside it, repeated for each user, or a theme card template.',
		'supports' => array(
			'html' => false,
			'renaming' => true,
			'align' => array(
				'full'
			),
			'alignWide' => true,
			'__experimentalOnEnter' => true,
			'__experimentalMetadata' => true,
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'providesContext' => array(
			'phenix/usersQuery' => 'query',
			'phenix/usersTemplatePart' => 'template_part'
		),
		'attributes' => array(
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'id' => array(
				'type' => 'string',
				'default' => ''
			),
			'query' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'template_part' => array(
				'type' => 'string',
				'default' => ''
			),
			'part_options' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'isFlexbox' => array(
				'type' => 'boolean',
				'default' => false
			),
			'flexbox' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'typography' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'responsive' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'slider' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'preview' => array(
				'type' => 'boolean',
				'default' => false
			)
		),
		'example' => array(
			'attributes' => array(
				'preview' => true
			)
		),
		'textdomain' => 'pds-blocks',
		'editorScript' => 'file:./index.js'
	)
);
