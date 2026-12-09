<script setup lang="ts">
import { computed, provide } from 'vue'
import { useMaterialStore } from '@/stores/useMaterial'
import EditPannel from '@/components/SurveyComs/Edititems/EditPannel.vue'
import { ElMessage } from 'element-plus';
import type { PicLink, Status, TextProps, OptionsProps } from '@/types'
import { isPicLink, IsTypeStatus } from '@/types';
import { changeEditorIsShowStatus } from '@/utils'
const store = useMaterialStore();
const currentCom = computed(() => store.coms[store.currentMaterialCom] as Status)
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
  <div class="layout-container flex">
    <div class="left flex wrap space-between">
      <slot />
    </div>
    <div class="center">
      <RouterView v-slot="{ Component }">
        <component :is="Component" :status="currentCom.status" :serialNum="1" />
      </RouterView>
    </div>
    <div class="right">
      <EditPannel :com="currentCom" />
    </div>
  </div>
</template>
<style scoped lang="scss">
.layout-container {
  width: 100%;
  // Header组件高度50px，h1高度50px，上下margin 20px，最后20px是额外多减去一部分，避免贴底
  height: calc(100vh - 100px - 40px - 20px);
  align-items: flex-start;
  border: 1px solid var(--border-color);
  border-top-right-radius: var(--border-radius-lg);
  border-bottom-left-radius: var(--border-radius-lg);
  border-bottom-right-radius: var(--border-radius-lg);
}

.left {
  width: 180px;
  text-align: center;
  align-items: flex-start;
  padding: 20px;
}

.center {
  width: 550px;
  // 多减去的60px是上下的padding，，最后20px是额外多减去一部分，避免贴底
  height: calc(100vh - 100px - 40px - 60px - 20px);
  overflow-y: scroll;
  padding: 30px;
  border-left: 1px solid var(--border-color);
}

.right {
  width: 350px;
  height: calc(100vh - 100px - 40px - 20px);
  overflow-y: scroll;
  border-left: 1px solid var(--border-color);
}

@media (max-width: 600px) {
  .layout-container {
    flex-direction: column;
    height: auto;
  }

  .left {
    box-sizing: border-box;
    justify-content: center;
    width: 100%;
    padding: 12px;
  }

  .center {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    height: auto;
    min-height: 160px;
    padding: 16px;
    overflow-y: visible;
    border-top: 1px solid var(--border-color);
    border-left: 0;
    overflow-wrap: anywhere;
  }

  .right {
    width: 100%;
    height: auto;
    overflow-y: visible;
    border-top: 1px solid var(--border-color);
    border-left: 0;

    :deep(.editPannelContainer) {
      padding: 16px;
    }
  }
}
</style>