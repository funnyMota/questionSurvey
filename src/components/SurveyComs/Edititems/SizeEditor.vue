<script setup lang="ts">
import type { VueComType, UpdateStatus } from '@/types';
import {inject} from 'vue'
import ButtonGroup from './ButtonGroup.vue'
const props=defineProps<{
  currentStatus:number;
  status:string[];
  isShow:boolean,
  configKey:string,
  editCom:VueComType,
}>();
const updateStatus=inject<UpdateStatus>('updateStatus')
const changeSize=(pos:number)=>{
  updateStatus?.(props.configKey,pos)
}

</script>

<template>
  <ButtonGroup :title="`${configKey === 'titleSize' ? '标题' : '描述'}尺寸`" :status="status[currentStatus]">
    <el-button-group>
      <el-button :class="{select:currentStatus===0}" @click="changeSize(0)">
        <font-awesome-icon icon="a" size="lg"/>
      </el-button>
      <el-button :class="{select:currentStatus===1}" @click="changeSize(1)">
        <font-awesome-icon icon="a" size="sm"/>
      </el-button>
      <el-button :class="{select:currentStatus===2}" @click="changeSize(2)">
        <font-awesome-icon icon="a" size="xs"/>
      </el-button>
    </el-button-group>
  </ButtonGroup>
</template>

<style scoped lang="scss">

</style>