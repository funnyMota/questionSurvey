<script setup lang="ts">
import { ref, inject } from 'vue'
import { Plus, Minus } from '@element-plus/icons-vue';
import type { VueComType, UpdateStatus, PicTitleDescStatusArr } from '@/types';
import { ElMessage, ElMessageBox } from 'element-plus';
const props = defineProps<{
  currentStatus: number,
  status: PicTitleDescStatusArr;
  isShow: boolean,
  configKey: string,
  editCom: VueComType,
  id: string,
}>();
const textArr = ref(props.status)
const updateStatus = inject<UpdateStatus>('updateStatus')
const addOptionHandle = () => {
  if (updateStatus) {
    updateStatus(props.configKey)
  }
}
const removeOption = (index: number) => {
  if (updateStatus) {
    updateStatus(props.configKey, index)
  }
}
const deletePic = (index: number) => {
  ElMessageBox.confirm('是否确定删除已上传的图片？', '警告', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    if (updateStatus) {
      updateStatus(props.configKey, {
        link: '',
        index,
      })
    }
  }).catch(() => {
    ElMessage.info('删除已取消')
  })
}
</script>

<template>
  <div key="id">
    <div class="flex align-items-center mb-10">
      <div class="mr-10">题目选项</div>
      <el-button size="small" :icon="Plus" @click="addOptionHandle" circle />
    </div>
    <div v-for="(item, index) in textArr" :key="index">
      <div class="title mt-10 mb-10 flex align-items-center">
        <span>选项{{ index + 1 }}</span>
        <el-button type="danger" class="ml-5 delete" size="small" :icon="Minus" circle
          @click="removeOption(index)"></el-button>
      </div>
      <div class="mb-5">
        <div v-if="item.value" class="flex">
          <span class="title mr-5">已上传图片</span>
          <el-link type="primary" @click="deletePic(index)">删除图片</el-link>
        </div>
        <span v-else>
          未上传图片
        </span>
      </div>
      <el-input class="mb-5" v-model="item.picTitle" placeholder="图片标题" />
      <el-input type="textarea" row="3" v-model="item.picDesc" placeholder="图片描述" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.title {
  color: var(--font-color-light);
  font-size: var(--font-size-base);
}

.delete {
  transform: scale(0.8);
}
</style>