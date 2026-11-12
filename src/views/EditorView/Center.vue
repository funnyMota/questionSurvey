<script setup lang="ts">
import { useEditorStore } from '@/stores/useEditor';
import { nextTick, ref, computed, type ComponentPublicInstance } from 'vue';
import EventBus from '@/utils/eventBus'
import draggable from 'vuedraggable';
import { useSurveyNo } from '@/utils/hooks';
import { Close } from '@element-plus/icons-vue';
import { ElMessageBox, ElMessage } from 'element-plus';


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
    <draggable v-model="store.coms" itemKey="index" @start="dragstart">
      <template #item="{ element, index }">
        <div :class="{
          active: store.currentComponentIndex === index
        }" @click="clickHandle(index)" class="content" :key="element.id" :ref="(el) => (componentsRefs[index] = el)">
          <component :is="element.type" :status="element.status" :serialNum="serialNum[index]" />
          <div class="absolute delete-btn" v-show="store.currentComponentIndex === index">
            <el-button type="danger" class="ml-10" size="small" :icon="Close" circle @click.stop="removeCom(index)" />
          </div>
        </div>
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
</style>