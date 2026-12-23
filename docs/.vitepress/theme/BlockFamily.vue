<script setup lang="ts">
//====> The Block Family: the Parent Block and Its Parts as a Tree, with This Page Marked <====//
import { computed } from 'vue';
import FamilyBranch from './FamilyBranch.vue';
import { useTrail } from './trail';

const { link, trail } = useTrail();
//===> The Family Starts at the First Page of the Path That Has Children <===//
const parent = computed(() => trail.value.slice(1).find(item => item.link && item.items?.length));
</script>

<template>
    <aside v-if="parent" class="px-family" aria-label="Blocks inside each other">
        <p>{{ parent.link === link ? 'This block and the blocks inside it' : `Part of the ${parent.text} block` }}</p>
        <ul><FamilyBranch :item="parent" :current="link" /></ul>
    </aside>
</template>
