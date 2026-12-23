/**
 * Design System → Loading Screen: live preview (plain JS; PxWpUploader comes from admin/scripts.js)
 * @since Phenix Blocks 2.0.0-alpha.2
*/
document.addEventListener('DOMContentLoaded', () => {
    const preview = document.querySelector('.loading-preview'),
          on = (selector, event, callback) => document.querySelector(selector)?.addEventListener(event, callback);
    if (!preview) return;

    //====> Image Uploader <====//
    document.querySelectorAll('.px-custom-uploader .uploader-btn').forEach(button => button.addEventListener('click', PxWpUploader));

    //===> Type: image or custom code <===//
    on('#pds_loading_type', 'change', event => {
        const isImage = event.target.value === 'image';
        preview.querySelector('.loading-image')?.classList.toggle('hidden', !isImage);
        preview.querySelector('.loading-code')?.classList.toggle('hidden', isImage);
        document.querySelector('#pds_loading_code')?.classList.toggle('hidden', isImage);
    });

    //===> Text, code and background <===//
    on('#pds_loading_text', 'change', event => preview.querySelector('.loading-text').textContent = event.target.value);
    on('#pds_loading_code textarea', 'change', event => preview.querySelector('.loading-code').innerHTML = event.target.value);
    on('#pds_loading_background input', 'change', event => {
        preview.style.background = event.target.value;
        document.querySelector('#pds_loading_background .btn').style.background = event.target.value;
    });

    //===> Show or hide the text <===//
    on('#pds_loading_showText', 'change', event => preview.querySelector('.loading-text').classList.toggle('hidden', !event.target.checked));
});
