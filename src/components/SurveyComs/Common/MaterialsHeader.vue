<script setup lang="ts">
import {defineProps} from 'vue'
defineProps({
  serialNum:{
    type:Number,
    required:true,
  },
  title:{
    type:String,
    default:'',
  },
  desc:{
    type:String,
    default:'',
  },
  titleSize:{
    type:String,
    default:'22',
  },
  descSize:{
    type:String,
    default:'16'
  },
  titleWeight:{
    type:String,
    default:'',
  },
  descWeight:{
    type:String,
    default:'',
  },
  titleItalic:{
    type:String,
    default:'',
  },
  descItalic:{
    type:String,
    default:'',
  },
  titleColor:{
    type:String,
    default:''
  },
  descColor:{
    type:String,
    default:''
  }

})
</script>

<template>
  <div>
    <div class="container mb-15">
      <h2 class="title font-weight-100"
        :style="{
          fontSize:`${titleSize}px`,
          color:`${titleColor}`
        }">
        <span>{{ serialNum }}.</span>
        <span
          :class="{
            'font-bold':titleWeight === '加粗',
            'font-italic':titleItalic === '斜体',
          }">{{ title }}</span>
      </h2>
      <div class="desc"
       :style="{
          fontSize:`${descSize}px`,
          color:`${descColor}`
        }"
        :class="{
          'font-bold':descWeight === '加粗',
          'font-italic':descItalic === '斜体',
        }">
        {{desc}}
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.container {
  > h2 {
    font-size: 20px;
    > span {
      margin: 0 5px;
    }
  }
}
.desc {
  font-size: var(--font-size-base);
  color: var(--font-color-light);
  text-indent: 5px;
}
</style>