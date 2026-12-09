<template>
  <div class="login-container">
    <el-card class="login-card">
      <h2 class="text-center mb-15">{{ isRegister ? '注册' : '登录' }}</h2>
      <el-form :model="form" label-width="70px" @submit.prevent="submit">
        <el-form-item label="用户名">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" @click="submit">
            {{ isRegister ? '注册并登录' : '登录' }}
          </el-button>
          <el-button link type="primary" @click="isRegister = !isRegister">
            {{ isRegister ? '已有账号？去登录' : '没有账号？去注册' }}
          </el-button>
        </el-form-item>
      </el-form>
      <el-text type="info" size="small">管理员演示账号：admin / admin123</el-text>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { request } from '@/utils/request';
import { setAuth } from '@/utils/auth';

const router = useRouter();
const isRegister = ref(false);
const loading = ref(false);
const form = reactive({ username: '', password: '' });

const submit = async () => {
  if (!form.username || !form.password) {
    ElMessage.warning('请输入用户名和密码');
    return;
  }
  loading.value = true;
  try {
    const url = isRegister.value ? '/api/register' : '/api/login';
    const data = await request<{ token: string; user: unknown }>(url, {
      method: 'post',
      body: JSON.stringify(form),
    });
    setAuth(data.token, data.user);
    ElMessage.success(isRegister.value ? '注册成功' : '登录成功');
    router.push('/');
  } catch (err) {
    ElMessage.error((err as Error).message);
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped lang="scss">
.login-container {
  display: flex;
  justify-content: center;
  padding-top: 80px;
}
.login-card {
  width: 420px;
  max-width: 92%;
}

@media (max-width: 600px) {
  .login-container {
    box-sizing: border-box;
    width: 100%;
    padding: 40px 12px 0;
  }

  .login-card {
    width: 100%;
    max-width: 100%;

    :deep(.el-card__body) {
      padding: 16px;
    }
  }
}
</style>
