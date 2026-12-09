<template>
  <div class="container">
    <div class="mb-15 header">
      <h1 class="font-weight-100 text-center">问卷系统</h1>
      <div class="header-right">
        <template v-if="user">
          <span class="mr-10">{{ user.username }}（{{ user.role === 'admin' ? '管理员' : '用户' }}）</span>
          <el-button size="small" @click="logout">退出登录</el-button>
        </template>
        <el-button v-else type="primary" size="small" @click="goToLogin">登录</el-button>
      </div>
    </div>
    <!--按钮组-->
    <div class="mb-15">
      <el-button type="primary" :icon="Plus" @click="goToEditor">创建问卷</el-button>
      <el-button type="success" :icon="Compass" @click="goToComMarket">组件市场</el-button>
    </div>
    <!--数据表格-->
    <el-table class="desktop-table" :data="tableData" style="width:100%" border>
      <el-table-column fixed prop="createDate" label="创建日期" width="150" :formatter="formatDate" />
      <el-table-column prop="title" label="问卷标题" />
      <el-table-column prop="surveyCount" label="题目数" width="150" align="center" />
      <el-table-column prop="updateDate" label="最近更新日期" width="150" align="center" :formatter="formatDate" />
      <el-table-column fixed="right" label="操作" width="300" align="center">
        <template #default="scope">
          <el-button link type="primary" size="small" @click="viewSurvey(scope.row)">查看问卷</el-button>
          <el-button link type="primary" size="small" @click="editSurvey(scope.row)">编辑</el-button>
          <el-button link type="primary" size="small" @click="deleteSurvey(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="mobile-survey-list">
      <div v-if="!tableData.length" class="empty-survey">暂无数据</div>
      <template v-else>
        <article v-for="(survey, index) in tableData" :key="index" class="survey-card">
          <h3>{{ survey.title || '未命名问卷' }}</h3>
          <div class="survey-meta">
            <span>题目数：{{ survey.surveyCount }}</span>
            <span>创建日期：{{ formatDate(null, null, survey.createDate) }}</span>
            <span>最近更新：{{ formatDate(null, null, survey.updateDate) }}</span>
          </div>
          <div class="survey-actions">
            <el-button link type="primary" size="small" @click="viewSurvey(survey)">查看问卷</el-button>
            <el-button link type="primary" size="small" @click="editSurvey(survey)">编辑</el-button>
            <el-button link type="primary" size="small" @click="deleteSurvey(survey)">删除</el-button>
          </div>
        </article>
      </template>
    </div>
  </div>
</template>
<script setup lang="ts">
import { Plus, Compass } from '@element-plus/icons-vue'
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { deleteSurveyById, getAllSurvey } from '@/db/operation';
import type { SurveyDBReturnData } from '@/types';
import { formatDate } from '@/utils/index'
import { ElMessageBox, ElMessage } from 'element-plus';
import { getUser, clearAuth } from '@/utils/auth';
const user = ref(getUser());

const goToLogin = () => {
  router.push('/login');
};
const logout = () => {
  clearAuth();
  user.value = null;
  ElMessage.success('已退出登录');
};
const tableData = ref<SurveyDBReturnData[]>([])
function getData() {
  getAllSurvey().then(res => {
    tableData.value = res as SurveyDBReturnData[];
  })
}

const router = useRouter();

const goToEditor = () => {
  localStorage.setItem('activeView', 'editor')
  router.push('/editor/survey-type')
}
const goToComMarket = () => {
  localStorage.setItem('activeView', 'materials')
  router.push('/materials')
}

const viewSurvey = (surveyInfo: SurveyDBReturnData) => {
  router.push({
    path: `/preview/${surveyInfo.id}`,
    state: {
      from: 'home',
    }
  });
}

const editSurvey = (surveyInfo: SurveyDBReturnData) => {
  router.push({
    path: `/editor/${surveyInfo.id}/survey-type`
  })
}

const deleteSurvey = (surveyInfo: SurveyDBReturnData) => {
  ElMessageBox.confirm(`确定删除标题${surveyInfo.title}的问卷吗`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    deleteSurveyById(surveyInfo.id);
    getData();
    ElMessage.success('删除成功')
  }).catch(() => {
    ElMessage.info('已取消删除')
  })
}

onMounted(() => {
  getData();
})

</script>
<style scoped lang="scss">
.container {
  padding: 20px;
}
.header {
  position: relative;
}
.header-right {
  position: absolute;
  right: 0;
  top: 0;
  display: flex;
  align-items: center;
}

.mobile-survey-list {
  display: none;
}

@media (max-width: 600px) {
  .container {
    box-sizing: border-box;
    width: 100%;
    padding: 12px;
  }

  .header {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 12px;

    h1 {
      margin: 0;
      font-size: 24px;
      line-height: 1.5;
    }
  }

  .header-right {
    position: static;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;

    span {
      margin-right: 0;
      overflow-wrap: anywhere;
    }
  }

  .desktop-table {
    display: none;
  }

  .mobile-survey-list {
    display: block;
  }

  .empty-survey {
    padding: 40px 0;
    color: var(--font-color-light);
    text-align: center;
    border: 1px solid var(--border-color);
  }

  .survey-card {
    margin-bottom: 12px;
    padding: 16px;
    background: var(--white);
    border: 1px solid var(--border-color);
    border-radius: var(--border-radius-md);

    h3 {
      margin: 0 0 12px;
      font-size: 18px;
      line-height: 1.5;
      overflow-wrap: anywhere;
    }
  }

  .survey-meta {
    display: grid;
    gap: 6px;
    color: var(--font-color-light);
    font-size: 13px;
    line-height: 1.5;
  }

  .survey-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 16px;
    margin-top: 12px;
    padding-top: 8px;
    border-top: 1px solid var(--border-color);

    :deep(.el-button) {
      margin-left: 0;
    }
  }
}
</style>