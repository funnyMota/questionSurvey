// 返回问卷题目序号的数组
import type { Status } from '@/types';
import { computed } from 'vue';
import { isSurveyComName } from '@/types';

export function useSurveyNo(coms: Status[]) {
  return computed(() => {
    let questionNumber = 1;
    return coms.map((com) => {
      if (isSurveyComName(com.name)) {
        return questionNumber++;
      }
      return null;
    });
  });
}
