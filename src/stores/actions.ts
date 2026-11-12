import type { TextProps, OptionsProps, BaseStatus, PicLink } from '@/types';
import { isPicTitleDescStatusArr, isStringArray } from '@/types';
export function setTextStatus(textProps: TextProps, text: string) {
  textProps.status = text;
}
export function addOption(optionProps: OptionsProps) {
  if (isStringArray(optionProps.status)) {
    optionProps.status.push(`默认选项${Number(optionProps.status.at(-1)?.slice(4, 5)) + 1}`);
  } else if (isPicTitleDescStatusArr(optionProps.status)) {
    optionProps.status.push({
      picTitle: `图片标题${Number(optionProps.status.at(-1)?.picTitle.slice(4, 5)) + 1}`,
      picDesc: `图片描述${Number(optionProps.status.at(-1)?.picDesc.slice(4, 5)) + 1}`,
      value: '',
    });
  }
}
export function removeOption(optionProps: OptionsProps, index: number) {
  if (optionProps.status.length <= 2) {
    return false;
  }
  optionProps.status.splice(index, 1);
  return true;
}

export function setPosition(optionProps: OptionsProps, index: number) {
  optionProps.currentStatus = index;
}

export function setCurrentStatus(optionProps: OptionsProps, index: number) {
  optionProps.currentStatus = index;
}

export function setPicLinkByIndex(optionProps: OptionsProps, payload: PicLink) {
  if (isPicTitleDescStatusArr(optionProps.status)) {
    const item = optionProps.status[payload.index];
    if (item) {
      item.value = payload.link;
    }
  }
}
