<script setup lang="ts">
import {inject, ref} from 'vue'
import type { VueComType, UpdateStatus } from '@/types';
const props=defineProps<{
  status:string;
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
    <div class="mb-10">标题内容</div>
    <el-input placeholder="请输入题目标题" v-model="text" @update:modelValue="inputHandle"></el-input>
  </div>
</template>
