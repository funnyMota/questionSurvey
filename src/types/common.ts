import type { defineComponent } from 'vue';
import type { TextProps, OptionsProps, BaseStatus } from './editProps';
export type VueComType = ReturnType<typeof defineComponent>; //定义组件类型

export interface Status {
  type: VueComType;
  name: string;
  id: string;
  status: BaseStatus & Record<string, TextProps | OptionsProps>;
}
