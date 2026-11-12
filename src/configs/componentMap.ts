// 该文件只做一件事情,就是将组件名和组件路径对应起来
import SinglePicSelect from '@/components/SurveyComs/Materials/SelectComs/SinglePicSelect.vue';
import SingleSelect from '@/components/SurveyComs/Materials/SelectComs/SingleSelect.vue';
import MultiSelect from '@/components/SurveyComs/Materials/SelectComs/MultiSelect.vue';
import OptionSelect from '@/components/SurveyComs/Materials/SelectComs/OptionSelect.vue';
import MultiPicSelect from '@/components/SurveyComs/Materials/SelectComs/MultiPicSelect.vue';
import TextNote from '@/components/SurveyComs/Materials/NoteComs/TextNote.vue';

import TitleEditor from '@/components/SurveyComs/Edititems/TitleEditor.vue';
import DescEditor from '@/components/SurveyComs/Edititems/DescEditor.vue';
import SizeEditor from '@/components/SurveyComs/Edititems/SizeEditor.vue';
import WeightEditor from '@/components/SurveyComs/Edititems/WeightEditor.vue';
import PositionEditor from '@/components/SurveyComs/Edititems/PositionEditor.vue';
import ItalicEditor from '@/components/SurveyComs/Edititems/ItalicEditor.vue';
import ColorEditor from '@/components/SurveyComs/Edititems/ColorEditor.vue';
import TextTypeEditor from '@/components/SurveyComs/Edititems/TextTypeEditor.vue';
import OptionsEditor from '@/components/SurveyComs/Edititems/OptionsEditor.vue';
import PicOptionsEditor from '@/components/SurveyComs/Edititems/PicOptionsEditor.vue';
import { markRaw } from 'vue';
import type { ComponentMap } from '@/types';

export const componentMap: ComponentMap = {
  //业务组件
  'single-select': markRaw(SingleSelect),
  'single-pic-select': markRaw(SinglePicSelect),
  'multi-select': markRaw(MultiSelect),
  'option-select': markRaw(OptionSelect),
  'multi-pic-select': markRaw(MultiPicSelect),
  'text-note': markRaw(TextNote),
  'personal-info-gender': markRaw(SingleSelect),
  'personal-info-education': markRaw(SingleSelect),
  //编辑组件
  'title-editor': markRaw(TitleEditor),
  'desc-editor': markRaw(DescEditor),
  'size-editor': markRaw(SizeEditor),
  'weight-editor': markRaw(WeightEditor),
  'position-editor': markRaw(PositionEditor),
  'italic-editor': markRaw(ItalicEditor),
  'color-editor': markRaw(ColorEditor),
  'text-type-editor': markRaw(TextTypeEditor),
  'options-editor': markRaw(OptionsEditor),
  'pic-options-editor': markRaw(PicOptionsEditor),
};
