<script setup lang="ts">
import { computed, provide } from 'vue'
// 包装画布中的单个题目组件，把该题在 coms 中的下标注入给内部所有后代组件。
// PicItem 上传图片时通过它精确定位"这张图属于哪道题"，
// 不再依赖"当前选中的是哪道题"（点击上传框本身不会触发题目选中）。
const props = defineProps<{ comIndex: number }>()
provide('comIndex', computed(() => props.comIndex))
</script>

<template>
  <slot />
</template>
