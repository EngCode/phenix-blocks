<script setup lang="ts">
//====> A Live Example: the Code Running on Phenix, at the Width the Reader Picks, with the Code to Copy <====//
import { computed, onMounted, ref } from 'vue';
import PhenixFrame from './PhenixFrame.vue';

const props = withDefaults(defineProps<{ code: string; script?: string; blocks?: boolean; calm?: boolean; view?: string; height?: number; title?: string }>(), { view: 'full', height: 0, title: 'Live example' });

const widths: Record<string, number> = { full: 0, phone: 390, tablet: 800, desktop: 1240 };
const views = [['full', 'Fit'], ['phone', 'Phone'], ['tablet', 'Tablet'], ['desktop', 'Desktop']];
const view = ref(props.view), rtl = ref(false);

//===> On a Phone the Example Starts at the Phone's Own Width <===//
onMounted(() => { if (window.innerWidth < 640) view.value = 'full'; });

//===> The Code Comes as UTF-8 in Base64, so No Character of It Meets the Page's Own Markup <===//
const read = (coded = '') => new TextDecoder().decode(Uint8Array.from(atob(coded), letter => letter.charCodeAt(0)));
const html = computed(() => read(props.code)), run = computed(() => read(props.script));
</script>

<template>
    <div class="px-live">
        <div class="px-live-bar">
            <span class="px-live-title">{{ title }}</span>
            <span class="px-live-tools" role="group" aria-label="Preview width">
                <button v-for="[name, label] in views" :key="name" type="button" :aria-pressed="view === name" @click="view = name">{{ label }}</button>
            </span>
            <button type="button" :aria-pressed="rtl" title="Show it right to left" @click="rtl = !rtl">RTL</button>
        </div>
        <div class="px-live-body">
            <PhenixFrame :html="html" :script="run" :title="title" :calm="calm" :rtl="rtl" :width="widths[view]" :min-height="height" />
            <div class="px-live-code">
                <p v-if="blocks">Copy this and paste it into a page in the WordPress editor. It becomes these blocks.</p>
                <slot />
            </div>
        </div>
    </div>
</template>
