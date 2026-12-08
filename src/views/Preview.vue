<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { getSurveyById } from '@/db/operation';
import { ref, computed } from 'vue'
import { useEditorStore } from '@/stores/useEditor';
import { restoreComponentStatus } from '@/utils'
import { useSurveyNo } from '@/utils/hooks'
import { canUsedForPDF } from '@/types/store'
import { ElMessage } from 'element-plus';
import { v4 as uuidv4 } from 'uuid'
import { request } from '@/utils/request'

const store = useEditorStore();
const route = useRoute();
const router = useRouter();
const serialNum = computed(() => useSurveyNo(store.coms).value)
const id = Number(route.params.id);
if (id) {
  getSurveyById(id).then(res => {
    if (res) {
      restoreComponentStatus(res.coms);
      store.setStore(res);
    }
  });
}

const gobackHandle = () => {
  const path = history.state.from;
  if (path === 'home') {
    router.back();
  } else {
    router.push(`/editor/${route.params.id}/survey-type`)
  }
}

const getPDF = () => {
  const result = store.coms.every((item) => canUsedForPDF(item.name));
  if (!result) {
    ElMessage.warning('PDF不能存在下拉选项')
    return;
  }
  window.print();
}

const dialogVisible = ref(false);
const quizLink = ref('');
const getInternet = async () => {
  const id = uuidv4();
  try {
    await request('/api/saveQuiz', {
      method: 'post',
      body: JSON.stringify({
        id,
        quizData: {
          coms: JSON.stringify(store.coms),
          surveyCount: store.surveyCount,
        }
      })
    })
  } catch (err) {
    ElMessage.error((err as Error).message);
    return;
  }
  quizLink.value = `${window.location.origin}/quiz/${id}`;
  dialogVisible.value = true;
}
const copyLink = () => {
  dialogVisible.value = false;
  navigator.clipboard.writeText(quizLink.value);
  ElMessage.success('在线链接已复制');
}

</script>

<template>
  <div class="preview-container pb-40">
    <div class="center mc">
      <div class="button-group flex space-between align-items-center">
        <div class="flex space-between no-print">
          <el-button type="primary" @click="gobackHandle">返回</el-button>
          <el-button type="success" @click="getInternet">生成在线问卷</el-button>
          <el-button type="danger" @click="getPDF">生成本地PDF</el-button>
        </div>
        <div class="mr-15">
          <el-text class="mx-1">题目数量{{ store.surveyCount }}</el-text>
        </div>
      </div>
      <div class="content-group no-border">
        <div class="content mb-10" v-for="(com, index) in store.coms" :key="index">
          <component :is="com.type" :status="com.status" :serialNum="serialNum[index]" />
        </div>
      </div>
    </div>
  </div>
  <el-dialog v-model="dialogVisible" title="在线问卷" width="500">
    分享链接: <a :href="quizLink" target="_blank">{{ quizLink }}</a>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="copyLink">复制链接</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.preview-container {
  width: 100vw;
  min-height: 100vh;
  background: url('@/assets/imgs/editor_background.png');
}

.center {
  width: 800px;
}

.button-group {
  width: 100%;
  height: 60px;
  top: 0;
  left: 0;
  background-color: var(--white);
  z-index: 100;
}

.content-group {
  padding: 20px;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-lg);
  background: var(--white);
  box-shadow: 0 0 5px rgba(0, 0, 0, 0.1);
}

// 这是一个媒体查询，表示在打印的时候，会应用 no-print 以及 no-border 类
@media print {
  .no-print {
    display: none;
  }

  .no-border {
    border: none;
    box-shadow: none;
  }
}
</style>