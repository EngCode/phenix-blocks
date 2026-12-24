<script setup lang="ts">
/**======> Reference By Comment <======
 * ===> 01 - The Page inside the Frame
 * ===> 02 - Frame Height and Scale
*/
//====> A small page with only Phenix in it: its CSS, script, fonts and pictures from /phenix/, away from the docs styles <====//
import { withBase } from 'vitepress';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = withDefaults(defineProps<{ html: string; script?: string; title: string; rtl?: boolean; width?: number; minHeight?: number; padding?: number; still?: boolean; calm?: boolean; fluidBelow?: number }>(), { width: 0, minHeight: 0, padding: 20, fluidBelow: 0 });

const stage = ref<HTMLElement>(), frame = ref<HTMLIFrameElement>(), visible = ref(false), room = ref(0), tall = ref(Math.max(props.minHeight, 120));

/*====> The Page inside the Frame: Phenix as a WordPress Site Loads It <====*/
const asset = (name: string) => withBase(`/phenix/${name}`);
//===> Calm: Entrance Animations Off, so Everything Shows at Once <===//
const fill = (html: string) => (props.calm ? html.replace(/\sdata-(animation|lazy-group|delay|duration)="[^"]*"/g, '') : html).replaceAll('%phenix%/', asset(''));
//===> The Lightbox Window WordPress Prints in the Footer (inc/lightbox.php) <===//
const lightbox = '<div class="px-modal hidden h-max-100vh align-center bg-alpha-75" id="px-lightbox" data-type="lightbox" style="overflow: hidden;"><div class="modal-content bg-transparent radius-sm px-scrollbar w-max-1100 col-md-8" style="max-height: calc(100vh - 50px);"><button class="modal-close fas fa-times btn square ms-15 radius-circle tiny danger position-ab pos-top-10 pos-end-10"></button></div></div>';
const source = ref('');
const build = () => {
    const dir = props.rtl ? '-rtl' : '';
    source.value = `<!doctype html><html lang="${props.rtl ? 'ar' : 'en'}" dir="${props.rtl ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<link rel="stylesheet" href="${asset('css/palette.css')}"><link rel="stylesheet" href="${asset(`css/phenix${dir}.css`)}"><link rel="stylesheet" href="${asset(`css/phenix-utils${dir}.css`)}">
<link rel="stylesheet" href="${asset('webfonts/somar-sans.css')}"><link rel="stylesheet" href="${asset('webfonts/fontawesome-6-free.css')}">
<style>:root,body{--primary-font:"Somar Sans",sans-serif;--secondary-font:"Somar Sans",sans-serif;--style-font:"Somar Sans",sans-serif;--icons-font:"Font Awesome 6 Free"}html{overflow-x:hidden}body{margin:0;padding:${props.padding}px;background:#fff;min-height:0!important;display:flow-root}</style>
</head><body class="${props.rtl ? 'rtl' : ''}">${fill(props.html)}${props.html.includes('px-lightbox') || props.html.includes('data-media') ? lightbox : ''}<script>window.PDS_WP_KEY={site:"",ajax:"",assetsBasePath:"${asset('')}"}<\/script>${props.still ? '' : `<script src="${asset('js/phenix.js')}"><\/script>${props.script ? `<script>window.addEventListener('load', () => { ${props.script}\n });<\/script>` : ''}`}</body></html>`;
};
watch(() => [props.html, props.rtl], ([, rtl], [, before]) => {
    //===> A Still Page Changes in Place, without Loading Again <===//
    const body = frame.value?.contentDocument?.body;
    if (props.still && body && rtl === before) body.innerHTML = fill(props.html);
    else build();
});
build();

/*====> Frame Height and Scale: a Page Wider than Its Place Is Shown Smaller <====*/
const inside = computed(() => room.value < props.fluidBelow ? room.value : props.width || room.value);
const scale = computed(() => room.value && inside.value > room.value ? room.value / inside.value : 1);

let place: ResizeObserver | undefined, content: ResizeObserver | undefined, seen: IntersectionObserver | undefined;
const loaded = () => {
    const doc = frame.value?.contentDocument;
    if (!doc?.body) return;
    const measure = () => { tall.value = Math.max(props.minHeight, Math.ceil(doc.body.getBoundingClientRect().height)); };
    content?.disconnect();
    content = new ResizeObserver(measure);
    content.observe(doc.body);
    measure();
    //===> Links and Forms Don't Leave the Example <===//
    doc.addEventListener('click', event => { if ((event.target as Element).closest?.('a[href]')) event.preventDefault(); });
    doc.addEventListener('submit', event => event.preventDefault());
};

onMounted(() => {
    place = new ResizeObserver(([entry]) => { room.value = Math.floor(entry.contentRect.width); });
    place.observe(stage.value!);
    seen = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) { visible.value = true; seen?.disconnect(); }
    }, { rootMargin: '600px' });
    seen.observe(stage.value!);
});
onBeforeUnmount(() => { place?.disconnect(); content?.disconnect(); seen?.disconnect(); });
</script>

<template>
    <div ref="stage" class="px-stage" :style="{ height: `${Math.ceil(tall * scale)}px` }">
        <iframe v-if="visible && room" ref="frame" :srcdoc="source" :title="title" :style="{ width: `${inside}px`, height: `${tall}px`, transform: scale < 1 ? `scale(${scale})` : 'none', marginLeft: inside < room ? `${(room - inside) / 2}px` : '0' }" @load="loaded"></iframe>
    </div>
</template>
