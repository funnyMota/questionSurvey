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
    <el-table :data="tableData" style="width:100%" border>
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
  </div>
</template>
<script setup lang="ts">
import { Plus, Compass } from '@element-plus/icons-vue'
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { deleteSurveyById, getAllSurvey } from '@/db/operation';
import type { SurveyDBData, SurveyDBReturnData } from '@/types';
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
const tableData = ref<SurveyDBData[]>([])
function getData() {
  getAllSurvey().then(res => {
    tableData.value = res;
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
</style>