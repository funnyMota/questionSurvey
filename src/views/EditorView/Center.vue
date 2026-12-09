<script setup lang="ts">
import { useEditorStore } from '@/stores/useEditor';
import { nextTick, ref, computed, provide, type ComponentPublicInstance } from 'vue';
import EventBus from '@/utils/eventBus'
import draggable from 'vuedraggable';
import { useSurveyNo } from '@/utils/hooks';
import { Close } from '@element-plus/icons-vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import type { PicLink } from '@/types';
import ComScope from './ComScope.vue';

// 画布中的图片选择题需要把上传返回的链接写回对应题目的 options。
// 优先使用 PicItem 通过 ComScope 注入的题目下标（不依赖选中状态），
// 取不到时回退到当前选中题目（兼容素材页等场景）
const getLink = (link: PicLink & { comIndex?: number | null }) => {
  const idx = typeof link.comIndex === 'number' ? link.comIndex : store.currentComponentIndex;
  const com = store.coms[idx];
  if (com && com.status['options']) {
    store.setPicLinkByIndex(com.status['options'] as never, link);
  }
}
provide('getLink', getLink);


const serialNum = computed(() => useSurveyNo(store.coms).value);
const store = useEditorStore();
const centerContainer = ref<HTMLElement | null>();
const componentsRefs = ref<(Element | ComponentPublicInstance | null)[]>([]);
const scrollToBottom = () => {
  nextTick(() => {
    const container = centerContainer.value;
    if (container) {
      window.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth'
      });
    }
  })
}
const scrollToCenter = (index: number) => {
  nextTick(() => {
    const element = componentsRefs.value[index];
    if (element instanceof HTMLElement) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    }
  })
}

EventBus.on('scrollToBottom', scrollToBottom);
EventBus.on('scrollToCenter', scrollToCenter);

const clickHandle = (index: number) => {
  if (store.currentComponentIndex === index) {
    store.setCurrentComponentIndex(-1);
  } else {
    store.setCurrentComponentIndex(index);
  }
}

const dragstart = () => {
  store.currentComponentIndex = -1;
}

const removeCom = (index: number) => {
  ElMessageBox.confirm('确定删除该组件吗', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    store.removeCom(index);
    store.setCurrentComponentIndex(-1);
    ElMessage.success('删除成功')
  }).catch(() => {
    ElMessage.info('已取消删除')
  })
}


</script>

<template>
  <div class="center-container" ref="centerContainer">
    <draggable v-model="store.coms" itemKey="index" :delay="200" :delay-on-touch-only="true"
      :touch-start-threshold="8" :fallback-tolerance="8" @start="dragstart">
      <template #item="{ element, index }">
        <ComScope :com-index="index">
          <div :class="{
            active: store.currentComponentIndex === index
          }" @click="clickHandle(index)" class="content" :key="element.id" :ref="(el) => (componentsRefs[index] = el)">
            <component :is="element.type" :status="element.status" :serialNum="serialNum[index]" />
            <div class="absolute delete-btn" v-show="store.currentComponentIndex === index">
              <el-button type="danger" class="ml-10" size="small" :icon="Close" circle @click.stop="removeCom(index)" />
            </div>
          </div>
        </ComScope>
      </template>
    </draggable>
  </div>
</template>

<style scoped lang="scss">
.center-container {
  width: 50%;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-md);
  margin: 0px auto;
  padding: 20px;
  background: var(--white);
  position: relative;

  .content {
    cursor: pointer;
    padding: 10px;
    background-color: var(--white);
    border-radius: var(--border-radius-sm);

    &:hover {
      transform: scale(1.01);
      transition: 0.5s;
      box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
    }
  }
}

.active {
  transform: scale(1.01);
  transition: 0.5s;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
}

.delete-btn {
  right: -5px;
  top: -10px;
}

@media (max-width: 600px) {
  .center-container {
    box-sizing: border-box;
    width: 100%;
    padding: 12px;

    .content {
      min-width: 0;
      overflow-wrap: anywhere;
      touch-action: pan-y;

      &:hover {
        transform: none;
      }
    }
  }

  .active {
    transform: none;
  }
}
</style>