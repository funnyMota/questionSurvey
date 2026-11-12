import type { TextProps, OptionsProps, PicLink, Status, VueComType } from '@/types';
export type SurveyComName =
  | 'single-select'
  | 'multi-select'
  | 'option-select'
  | 'single-pic-select'
  | 'multi-pic-select'
  | 'personal-info-gender'
  | 'personal-info-education';
//备注说明不是题目，不参与题号编号和题目数量统计
export type Material = SurveyComName | 'text-note';
export interface Actions {
  setTextStatus: (textProps: TextProps, text: string) => void;
  addOption: (optionProps: OptionsProps) => void;
  removeOption: (optionProps: OptionsProps, index: number) => boolean;
  setPosition: (optionProps: OptionsProps, index: number) => void;
  setPicLinkByIndex: (optionProps: OptionsProps, payload: PicLink) => void;
}

export interface MaterialStore extends Actions {
  currentMaterialCom: Material;
  coms: Record<Material, Status>;
  setCurrentSurveyCom: (com: Material) => void;
}

export type EditComName =
  | 'title-editor'
  | 'desc-editor'
  | 'position-editor'
  | 'size-editor'
  | 'weight-editor'
  | 'italic-editor'
  | 'text-type-editor'
  | 'pic-options-editor'
  | 'options-editor'
  | 'color-editor';

export type ComponentName = Material | EditComName;
export type ComponentMap = {
  [key in ComponentName]: VueComType;
};

const SurveyComNameArr: SurveyComName[] = [
  'single-select',
  'multi-select',
  'option-select',
  'single-pic-select',
  'multi-pic-select',
  'personal-info-gender',
  'personal-info-education',
];
export function isSurveyComName(name: string) {
  return SurveyComNameArr.includes(name as SurveyComName);
}
const PDFComs: Material[] = [
  'single-select',
  'multi-select',
  'option-select',
  'single-pic-select',
  'multi-pic-select',
  'personal-info-gender',
  'personal-info-education',
  'text-note',
];

export function canUsedForPDF(value: string): boolean {
  return PDFComs.includes(value as Material);
}

export type QuizData = {
  surveyCount: number;
  coms: Status[];
};
