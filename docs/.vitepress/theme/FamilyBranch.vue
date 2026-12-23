<script setup lang="ts">
//====> One Block of the Family Tree and Its Children <====//
import { withBase } from 'vitepress';
import type { Item } from './trail';

defineOptions({ name: 'FamilyBranch' });
defineProps<{ item: Item; current: string }>();
</script>

<template>
    <li>
        <strong v-if="item.link === current" aria-current="page">{{ item.text }}</strong>
        <a v-else :href="withBase(item.link || '')">{{ item.text }}</a>
        <ul v-if="item.items?.length"><FamilyBranch v-for="child in item.items" :key="child.link" :item="child" :current="current" /></ul>
    </li>
</template>
