<script setup lang="ts">
import type { VueComType, UpdateStatus } from '@/types';
import {inject,ref} from 'vue'
const props=defineProps<{
  status:string,
  isShow:boolean,
  configKey:string,
  editCom:VueComType,
  id:string,
}>();
const text=ref(props.status)
const updateStatus=inject<UpdateStatus>('updateStatus')
const inputHandle=(newVal:string)=>{
  updateStatus?.(props.configKey,newVal)
}
</script>

<template>
  <div key="id">
    <div class="mb-10">描述内容</div>
    <el-input type="textarea" :rows="5" placeholder="请输入描述内容" v-model="text" @update:modelValue="inputHandle" />
  </div>
</template>

