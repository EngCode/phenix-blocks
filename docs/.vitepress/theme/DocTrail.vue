<script setup lang="ts">
//====> The Path to This Page, above Its Title <====//
import { withBase } from 'vitepress';
import { useTrail } from './trail';

const { trail } = useTrail();
</script>

<template>
    <nav v-if="trail.length > 1" class="px-trail" aria-label="Breadcrumb">
        <ol>
            <li v-for="(item, index) in trail" :key="index">
                <span v-if="index === trail.length - 1" aria-current="page">{{ item.text }}</span>
                <a v-else-if="item.link" :href="withBase(item.link)">{{ item.text }}</a>
                <span v-else>{{ item.text }}</span>
            </li>
        </ol>
    </nav>
</template>
