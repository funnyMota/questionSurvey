<script setup lang="ts">
import { computed, ref } from 'vue'
import MaterialsHeader from '@/components/SurveyComs/Common/MaterialsHeader.vue';
import type { OptionStatus } from '@/types';
import { getTextStatus, getStringStatus, getCurrentStatus, getStringStatusByCurrentStatus } from '@/utils';
const props = defineProps<{
  serialNum: number;
  status: OptionStatus;
}>();

const computedState = computed(() => ({
  title: getTextStatus(props.status.title),
  desc: getTextStatus(props.status.desc),
  options: getStringStatus(props.status.options),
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
const emits = defineEmits(['updateAnswer']);
const emitAnswer = () => {
  emits('updateAnswer', radioValue.value);
}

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
    <div class="radio-group">
      <el-radio-group v-model="radioValue" @click.stop @change="emitAnswer">
        <el-radio v-for="(item, index) in computedState.options" :value="item" :key="index" :label="item" />
      </el-radio-group>
    </div>
  </div>
</template>

<style scoped lang="scss"></style>