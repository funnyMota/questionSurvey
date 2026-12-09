<template>
  <div>
    <div class="header">
      <Header :is-editor="true" :id="id" @toggle-left="leftDrawerVisible = true"
        @toggle-right="rightDrawerVisible = true" />
    </div>
    <el-row class="container">
      <el-col :span="4" class="desktop-sidebar">
        <LeftSide />
      </el-col>
      <el-col :span="16" class="center-column">
        <Center />
      </el-col>
      <el-col :span="4" class="desktop-sidebar">
        <RightSide />
      </el-col>
    </el-row>
    <el-drawer v-model="leftDrawerVisible" class="mobile-editor-drawer" title="题型与大纲" direction="ltr"
      size="88%">
      <LeftSide v-if="leftDrawerVisible" />
    </el-drawer>
    <el-drawer v-model="rightDrawerVisible" class="mobile-editor-drawer" title="组件设置" size="88%">
      <RightSide v-if="rightDrawerVisible" />
    </el-drawer>
  </div>
</template>
<script setup lang="ts">
import Header from '@/components/Common/Header.vue';
import LeftSide from './LeftSide.vue';
import RightSide from './RightSide.vue';
import Center from './Center.vue'
import { useEditorStore } from '@/stores/useEditor.ts'
import { useRoute } from 'vue-router'
import { computed, ref } from 'vue'
import { getSurveyById } from '@/db/operation.ts';
import { restoreComponentStatus } from '@/utils/index.ts';

const leftDrawerVisible = ref(false)
const rightDrawerVisible = ref(false)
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

@media (max-width: 600px) {
  .container {
    box-sizing: border-box;
    width: 100%;
    min-height: calc(100vh - 95px - 16px);
    margin-top: 95px;
    padding: 8px;
  }

  .desktop-sidebar {
    display: none;
  }

  .center-column {
    flex: 0 0 100%;
    max-width: 100%;
  }
}
</style>

<style lang="scss">
@media (max-width: 600px) {
  .mobile-editor-drawer .el-drawer__body {
    padding: 0;
    overflow: hidden;
  }

  .mobile-editor-drawer .left-side-container,
  .mobile-editor-drawer .right-side-container {
    position: static;
    width: 100%;
    min-width: 0;
    height: 100%;
    border: 0;
    border-radius: 0;
  }

  .mobile-editor-drawer .left-side-container > .tabs {
    flex: 0 0 64px;
    width: 64px;
  }

  .mobile-editor-drawer .left-side-container > .tab-pane {
    min-width: 0;
    height: 100%;
    padding: 16px;
    overflow-y: auto;
  }

  .mobile-editor-drawer .left-side-container .survey-type-container {
    height: auto;
    overflow: visible;
  }

  .mobile-editor-drawer .right-side-container {
    overflow-y: auto;
  }

  .mobile-editor-drawer .right-side-container .editPannelContainer {
    padding: 16px;
  }
}
</style>