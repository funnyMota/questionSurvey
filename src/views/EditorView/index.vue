<template>
  <div>
    <div class="header">
      <Header :is-editor="true" :id="id" />
    </div>
    <el-row class="container">
      <el-col :span="4">
        <LeftSide />
      </el-col>
      <el-col :span="16">
        <Center />
      </el-col>
      <el-col :span="4">
        <RightSide />
      </el-col>
    </el-row>
  </div>
</template>
<script setup lang="ts">
import Header from '@/components/Common/Header.vue';
import LeftSide from './LeftSide.vue';
import RightSide from './RightSide.vue';
import Center from './Center.vue'
import { useEditorStore } from '@/stores/useEditor.ts'
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import { getSurveyById } from '@/db/operation.ts';
import { restoreComponentStatus } from '@/utils/index.ts';

const route = useRoute();
const store = useEditorStore();
const id = computed(() => (route.params.id ? String(route.params.id) : undefined))

if (id.value) {
  getSurveyById(Number(id.value)).then(res => {
    if (res) {
      restoreComponentStatus(res.coms);
      store.setStore(res);
    }
  });
} else {
  store.resetComs();
}



defineOptions({
  name: 'EditorView'
})


</script>
<style scoped lang="scss">
.header {
  width: 100%;
  background-color: var(--white);
  position: fixed;
  top: 0;
  z-index: 10;
}

.container {
  width: calc(100vw - 40px);
  padding: 20px;
  // Header的高度50px，上下padding 20px
  margin-top: 50px;
  min-height: calc(100vh - 50px - 40px);
  background: url('@/assets/imgs/editor_background.png');
}
</style>