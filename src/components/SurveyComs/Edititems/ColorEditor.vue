<script setup lang="ts">
import {inject, ref} from 'vue'
import type { VueComType, UpdateStatus } from '@/types';
import ButtonGroup from './ButtonGroup.vue'

const props=defineProps<{
  status:string;
  isShow:boolean,
  configKey:string,
  editCom:VueComType,
  id:string,
}>();
const color=ref(props.status)
const updateStatus=inject<UpdateStatus>('updateStatus')
const changeColor=()=>{
  updateStatus?.(props.configKey,color.value)
}

</script>

<template>
  <ButtonGroup :title="`${configKey === 'titleColor' ? '标题' : '描述'}颜色`" :status="status">
     <el-color-picker v-model="color" @change="changeColor"/>
  </ButtonGroup>

</template>
