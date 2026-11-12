<template>
  <div>
    <div class="container flex self-start align-items-center border-box">
      <div class="left flex justify-content-center align-items-center">
        <el-button :icon="ArrowLeft" circle size="small" @click="goHome"></el-button>
      </div>
      <div class="center flex align-items-center space-between pl-15 pr-15">
        <div v-if="isEditor">
          <div v-if="!id">
            <el-button type="danger" size="small" @click="reset">重置问卷</el-button>
            <el-button type="success" size="small" @click="saveSurvey">保存问卷</el-button>
          </div>
          <div v-else>
            <el-button type="success" size="small" @click="updateSurvey">更新问卷</el-button>
          </div>

        </div>
        <div v-if="isEditor">
          <el-button type="primary" size="small" @click="preview">预览</el-button>
        </div>
      </div>
      <div class="right flex justify-content-center align-items-center">
        <el-avatar :size="30" :src="avatar">
        </el-avatar>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ArrowLeft } from '@element-plus/icons-vue'
import { useRouter, useRoute } from 'vue-router';
import { ref } from 'vue'
import { useEditorStore } from '@/stores/useEditor'
import { ElMessageBox, ElMessage } from 'element-plus';

const router = useRouter();
const props = defineProps({
  isEditor: {
    type: Boolean,
    required: true,
  },
  id: {
    type: String,
    default: '',
  }
})
defineOptions({
  name: 'EditorView'
})

const avatar = ref('https://api.dicebear.com/9.x/bottts/svg?seed=User')
const goHome = () => {
  localStorage.setItem('activeView', 'home')
  router.push('/');
}
const store = useEditorStore();
const reset = () => {
  ElMessageBox.confirm('确定重置该组件吗', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    store.resetComs();
    ElMessage.success('重置成功')
  }).catch(() => {
    ElMessage.info('重置已取消')
  })
}

const saveSurvey = () => {
  ElMessageBox.prompt('请输入问卷的标题', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  }).then(({ value }) => {
    const surveyToSave = {
      createDate: new Date().getTime(),
      title: value,
      updateDate: new Date().getTime(),
      surveyCount: store.surveyCount,
      coms: JSON.parse(JSON.stringify(store.coms)),
    }
    store.saveComs(surveyToSave).then((id) => {
      ElMessage.success('问卷保存成功')
      router.push(`/editor/${id}/survey-type`);
    }).catch(() => {
      ElMessage.error('问卷保存失败')
    })

  }).catch(() => {
    ElMessage.info('已取消保存')
  })
}

const updateSurvey = () => {
  store.updateComs(Number(props.id), {
    updateDate: new Date().getTime(),
    surveyCount: store.surveyCount,
    coms: JSON.parse(JSON.stringify(store.coms)),
  }).then(() => {
    ElMessage.success('问卷更新成功')
  }).catch(() => {
    ElMessage.error('问卷更新失败')
  })

}

const preview = () => {
  ElMessageBox.confirm('预览会自动保存问卷,是否跳转预览', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  }).then(() => {
    updateSurvey();
    router.push({
      path: `/preview/${props.id}`,
      state: { from: 'editor' },
    })
  }).catch(() => {
    ElMessage.info('已取消跳转')
  })
}

</script>
<style scoped lang="scss">
.container {
  width: 100%;
  height: 50px;
  border-bottom: 1px solid var(--border-color);

  .left {
    width: 60px;
    height: 100%;
  }

  .center {
    flex: 1;
    height: 100%;
    border-left: 1px solid var(--border-color);
    border-right: 1px solid var(--border-color);
  }

  .right {
    width: 80px;
    height: 100%;
  }
}
</style>