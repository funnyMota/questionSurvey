<script setup lang="ts">
import { useEditorStore } from '@/stores/useEditor';
import EditPannel from '@/components/SurveyComs/Edititems/EditPannel.vue';


import { computed, provide } from 'vue'
import { ElMessage } from 'element-plus';
import type { PicLink, Status, TextProps, OptionsProps } from '@/types'
import { isPicLink, IsTypeStatus } from '@/types';
import { changeEditorIsShowStatus } from '@/utils'

const store = useEditorStore();
const currentCom = computed(() => store.coms[store.currentComponentIndex] as Status)


const updateStatus = (configKey: string, payload?: number | string | boolean | object) => {
  switch (configKey) {
    case 'type': {
      if (typeof payload === 'number' && IsTypeStatus(currentCom.value.status)) {
        //切换其他编辑器的显示状态
        changeEditorIsShowStatus(currentCom.value.status, payload);
        store.setCurrentStatus(currentCom.value.status[configKey] as OptionsProps, payload)
      }
      break;
    }
    case 'title':
    case 'desc':
    case 'titleColor':
    case 'descColor': {
      if (typeof payload !== 'string') {
        console.error("类型不匹配")
        return;
      }
      store.setTextStatus(currentCom.value.status[configKey] as TextProps, payload);
      break;
    }
    case 'options': {
      if (typeof payload === 'number') {
        const result = store.removeOption(currentCom.value.status[configKey] as OptionsProps, payload)
        if (result) ElMessage.success('删除成功')
        else ElMessage.error('删除失败')
      } else if (typeof payload === 'object' && isPicLink(payload)) {
        store.setPicLinkByIndex(currentCom.value.status[configKey] as OptionsProps, payload)
      }
      else {
        store.addOption(currentCom.value.status[configKey] as OptionsProps)
      }
      break;
    }
    case 'position':
    case 'titleSize':
    case 'descSize':
    case 'titleWeight':
    case 'descWeight':
    case 'titleItalic':
    case 'descItalic': {
      if (typeof payload !== 'number') {
        console.error("类型不匹配")
        return;
      }
      store.setPosition(currentCom.value.status[configKey] as OptionsProps, payload)
      break;
    }
  }
}
const getLink = (link: PicLink) => {
  updateStatus('options', link)
}

provide('updateStatus', updateStatus)
provide('getLink', getLink)
</script>

<template>
  <div class="right-side-container">
    <div v-if="store.currentComponentIndex === -1" class="content flex justify-content-center align-items-center">
      点击题型进行编辑
    </div>
    <div v-else>
      <EditPannel :com="currentCom" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.right-side-container {
  width: 15%;
  min-width: 350px;
  height: calc(100vh - 50px - 40px);
  position: fixed;
  right: 20px;
  top: 70px;
  background-color: var(--white);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-md);
  // overflow-y: scroll;
}

.content {
  height: 100%;
}
</style>