<script setup lang="ts">
import { onMounted, computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useSurveyNo } from '@/utils/hooks';
import { restoreComponentStatus } from '@/utils';
import { request } from '@/utils/request';
import type { QuizData } from '@/types';
import { ElMessage } from 'element-plus';

const serialNum = computed(() => useSurveyNo(quizData.value.coms).value)
const route = useRoute();
const quizData = ref<QuizData>({
  coms: [],
  surveyCount: 0,
})
onMounted(async () => {
  const quizId = route.params.id;
  // 后端统一响应体为 { code, message, data }，问卷内容在 data 中
  const data: any = await request(`/api/getQuiz/${quizId}`);
  data.coms = JSON.parse(data.coms);
  restoreComponentStatus(data.coms);
  quizData.value = data;
})

const answers = ref<Record<number, string>>({})

const updateAnswer = (index: number, answer: string) => {
  const serial = serialNum.value[index];
  if (serial !== null && serial !== undefined) {
    answers.value[serial] = answer;
  }
}

const submitAnswers = async () => {
  const quizId = route.params.id;
  await request(`/api/submitAnswers/${quizId}`, {
    method: 'post',
    body: JSON.stringify({
      quizId,
      answers: answers.value
    })
  })
  ElMessage.success('提交成功')
}

</script>

<template>
  <div v-if="quizData">
    <div class="quiz-container mc">
      <div>题目数量:{{ quizData.surveyCount }}</div>
      <div class="content mb-10" v-for="(com, index) in quizData.coms" :key="index">
        <component :is="com.type" :status="com.status" :serialNum="serialNum[index]"
          @updateAnswer="updateAnswer(index, $event)" />
      </div>
    </div>
    <div class="mb-20 mt-20 text-center">
      <el-button type="primary" @click="submitAnswers">提交答案</el-button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.quiz-container {
  width: 800px;
}
</style>

<style lang="scss">
@media (max-width: 600px) {
  .quiz-container {
    width: 100%;
    max-width: 100%;
    padding: 12px 8px;
    box-sizing: border-box;
    font-size: 14px;
    overflow-wrap: anywhere;
  }

  .quiz-container * {
    box-sizing: border-box;
  }

  .quiz-container .content,
  .quiz-container .content > div,
  .quiz-container .radio-group,
  .quiz-container .checkbox-group,
  .quiz-container .select-group {
    min-width: 0;
    max-width: 100%;
  }

  .quiz-container .el-radio-group,
  .quiz-container .el-checkbox-group {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 4px;
    width: 100%;
  }

  .quiz-container .el-radio,
  .quiz-container .el-checkbox {
    display: flex;
    align-items: flex-start;
    width: 100%;
    min-width: 0;
    max-width: 100%;
    height: auto;
    min-height: 40px;
    margin-right: 0;
    padding: 8px 4px;
    white-space: normal;
    word-break: break-all;
  }

  .quiz-container .el-radio__label,
  .quiz-container .el-checkbox__label {
    min-width: 0;
    max-width: 100%;
    white-space: normal;
    word-break: break-all;
    overflow-wrap: anywhere;
    line-height: 1.5;
  }

  .quiz-container .picOption .el-radio__label,
  .quiz-container .picOption .el-checkbox__label,
  .quiz-container .picOption .container {
    width: 100%;
  }

  .quiz-container img {
    max-width: 100% !important;
    height: auto !important;
  }

  .quiz-container .el-input,
  .quiz-container .el-select,
  .quiz-container .el-textarea {
    width: 100%;
    max-width: 100%;
  }

  .quiz-container .title {
    font-size: 17px !important;
    line-height: 1.5;
    word-break: break-all;
  }

  .quiz-container .content h1 {
    max-width: 100%;
    font-size: 24px !important;
    line-height: 1.5;
  }
}
</style>