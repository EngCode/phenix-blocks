//===> Defaults of the setting object <===//
export const DEFAULTS = {type: 'bar', value: 50, color: 'primary', label: 'value', text: '', size: 0};
export const TYPES = ['bar', 'circle', 'radial'];
export const COLORS = ['primary', 'secondary', 'success', 'danger', 'warning', 'info', 'dark', 'gray'];

//===> Renderer Attributes: only the styling options go through OptionsRenderer <===//
export const styleAttributes = (attributes) => ({...attributes, setting: null});

//===> The data-* attributes progress() reads <===//
export const progressData = (setting = {}) => {
    const values = {...DEFAULTS, ...setting},
          value = Math.min(100, Math.max(0, parseInt(values.value) || 0)),
          data = {
              'data-type'  : TYPES.includes(values.type) ? values.type : 'bar',
              'data-value' : `${value}`,
              'data-color' : `var(--${COLORS.includes(values.color) ? values.color : 'primary'}-color)`,
          };

    //===> Label: the value in %, a text, or none (the circle always shows its value) <===//
    if (values.label === 'value') data['data-label'] = 'value';
    else if (values.label === 'text' && values.text) data['data-label'] = `${values.text}`;

    //===> Size: the bar height or the stroke width, in px <===//
    if (parseInt(values.size) > 0) data['data-size'] = `${parseInt(values.size)}`;

    return data;
};

//===> Circle and Radial fill their width: 200px wide unless Sizes → Max Width is set <===//
export const progressClass = (attributes) => {
    const type = {...DEFAULTS, ...attributes.setting}.type;
    return type !== 'bar' && !attributes.style?.max_size ? 'w-max-200' : '';
};
