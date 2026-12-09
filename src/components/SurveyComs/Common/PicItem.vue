<script setup lang="ts">
import { ref, inject, watch, unref, type ComputedRef } from 'vue'
import { Upload } from '@element-plus/icons-vue';
import type { UploadProps } from 'element-plus'
import { ElMessage } from 'element-plus'
import type { GetLink } from '@/types'
const props = defineProps({
  picTitle: {
    type: String,
    default: '',
  },
  picDesc: {
    type: String,
    default: '',
  },
  value: {
    type: String,
    default: '',
  },
  index: {
    type: Number,
    default: 0,
  }
})

const imageUrl = ref()
const getLink = inject<GetLink>('getLink', () => { })
const comIndex = inject<ComputedRef<number> | number | null>('comIndex', null)
watch(() => props.value, async (newVal) => {
  if (newVal) {
    const response = await fetch(newVal);
    const blob = await response.blob();
    const file = new File([blob], 'image.jpg', { type: blob.type });
    imageUrl.value = URL.createObjectURL(file);
  } else {
    imageUrl.value = ''
  }
}, {
  immediate: true
})
const handleAvatarSuccess: UploadProps['onSuccess'] = async (response) => {
  if (getLink) {
    const payload: any = {
      index: props.index,
      link: response.imageUrl,
      comIndex: comIndex ? unref(comIndex) : null,
    }
    getLink(payload)
  }
}
const beforeAvatarUpload: UploadProps['beforeUpload'] = (rawFile) => {
  if (rawFile.size / 1024 / 1024 > 2) {
    ElMessage.error('图片大小不要超过2MB!');
    return false;
  }
  return true;
}


</script>

<template>
  <div @click.stop>
    <div class="container mb-10">
      <div class="top flex justify-content-center align-items-center">
        <el-upload class="avatar-uploader" action="/api/upload" name="image" :show-file-list="false"
          :on-success="handleAvatarSuccess" :before-upload="beforeAvatarUpload">
          <img v-if="imageUrl" :src="imageUrl" class="avatar" />
          <el-icon v-else>
            <el-icon>
              <Upload />
            </el-icon>
            添加图片
          </el-icon>
        </el-upload>
      </div>
      <div class="bottom flex justify-content-center align-items-center flex-direction-column font-weight-500">
        <div class="item">{{ picTitle }}</div>
        <div class="desc mt-5 mb-5">{{ picDesc }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.container {
  width: 200px;
  height: 300px;
  border: 1px solid var(--font-color-lightest);
  border-radius: var(--border-radius-md);
  color: var(--font-color-light);

  >.top {
    width: 100%;
    height: 200px;
    overflow: hidden;
    background-color: var(--font-color-lightest);

    :deep(.avatar-uploader),
    :deep(.el-upload) {
      width: 100%;
      height: 100%;
    }
  }

  >.bottom {
    height: 100px;
    font-size: var(--font-size-lg);

    >.desc {
      font-size: var(--font-size-base);
      color: var(--font-color-light);
    }
  }
}

.avatar {
  display: block;
  width: 100%;
  max-width: 100%;
  height: 100% !important;
  object-fit: contain;
}
</style>