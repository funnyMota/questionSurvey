<script setup lang="ts">
import { onMounted, computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useSurveyNo } from '@/utils/hooks';
import { restoreComponentStatus } from '@/utils';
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
  const response = await fetch(`/api/getQuiz/${quizId}`);
  const data = await response.json();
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
  await fetch(`/api/submitAnswers/${quizId}`, {
    method: 'post',
    headers: {
      'Content-type': 'application/json'
    },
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