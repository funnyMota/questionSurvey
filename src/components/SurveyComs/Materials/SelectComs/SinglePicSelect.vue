<script setup lang="ts">
import { computed, ref } from 'vue'
import MaterialsHeader from '@/components/SurveyComs/Common/MaterialsHeader.vue';
import picItem from '@/components/SurveyComs/Common/PicItem.vue'
import type { OptionStatus } from '@/types';
import { getTextStatus, getPicTitleDescStatusArr, getCurrentStatus, getStringStatusByCurrentStatus } from '@/utils';
const props = defineProps<{
  serialNum: number;
  status: OptionStatus;
}>();

const computedState = computed(() => ({
  title: getTextStatus(props.status.title),
  desc: getTextStatus(props.status.desc),
  options: getPicTitleDescStatusArr(props.status.options),
  position: getCurrentStatus(props.status.position),
  titleSize: getStringStatusByCurrentStatus(props.status.titleSize),
  descSize: getStringStatusByCurrentStatus(props.status.descSize),
  titleWeight: getStringStatusByCurrentStatus(props.status.titleWeight),
  descWeight: getStringStatusByCurrentStatus(props.status.descWeight),
  titleItalic: getStringStatusByCurrentStatus(props.status.titleItalic),
  descItalic: getStringStatusByCurrentStatus(props.status.descItalic),
  titleColor: getTextStatus(props.status.titleColor),
  descColor: getTextStatus(props.status.descColor),
}));
const radioValue = ref('')
</script>

<template>
  <div :class="{
    'text-center': computedState.position,
  }">
    <MaterialsHeader :title="computedState.title" :serialNum="serialNum" :desc="computedState.desc"
      :titleSize="computedState.titleSize" :descSize="computedState.descSize" :titleWeight="computedState.titleWeight"
      :descWeight="computedState.descWeight" :titleItalic="computedState.titleItalic"
      :descItalic="computedState.descItalic" :titleColor="computedState.titleColor"
      :descColor="computedState.descColor" />
    <div class="flex wrap">
      <el-radio-group v-model="radioValue" class="flex wrap">
        <el-radio v-for="(item, index) in computedState.options" class="picOption flex mb-15" :value="item.picTitle"
          :key="index">
          <picItem :key="index" v-bind="{ ...item, index }" />
        </el-radio>
      </el-radio-group>
    </div>
  </div>
</template>

<style scoped lang="scss">
.picOption {
  height: auto;
  flex-direction: column-reverse;
}
</style>