// 工具库
import {
  type TextProps,
  type OptionsProps,
  isStringArray,
  isPicTitleDescStatusArr,
  type TypeStatus,
  type Status,
  IsOptionsStatus,
  type SurveyDBData,
} from '@/types';
import { genderStatus, educationStatus } from '@/configs/defaultStatus/initStatus';
import type { ComponentName, EditComName, Material } from '@/types/store';
import type { TableColumnCtx } from 'element-plus';
import { componentMap } from '@/configs/componentMap';
export function getTextStatus(props: TextProps) {
  return props.status;
}
export function getStringStatus(props: OptionsProps) {
  if (props && isStringArray(props.status)) {
    return props.status;
  }
}
export function getPicTitleDescStatusArr(props: OptionsProps) {
  if (props && isPicTitleDescStatusArr(props.status)) {
    return props.status;
  }
}

export function getCurrentStatus(props: OptionsProps) {
  return props.currentStatus;
}

export function getStringStatusByCurrentStatus(props: OptionsProps) {
  const status = props.status[props.currentStatus];
  return typeof status === 'string' ? status : '';
}

export function changeEditorIsShowStatus(status: TypeStatus, type: number) {
  if (type !== status.type.currentStatus) {
    status.title.isShow = !status.title.isShow;
    status.desc.isShow = !status.desc.isShow;
    status.position.isShow = !status.position.isShow;
    status.titleSize.isShow = !status.titleSize.isShow;
    status.descSize.isShow = !status.descSize.isShow;
    status.titleWeight.isShow = !status.titleWeight.isShow;
    status.descWeight.isShow = !status.descWeight.isShow;
    status.titleItalic.isShow = !status.titleItalic.isShow;
    status.descItalic.isShow = !status.descItalic.isShow;
    status.titleColor.isShow = !status.titleColor.isShow;
    status.descColor.isShow = !status.descColor.isShow;
  }
}

export function updateInitStatusBeforeAdd(comStatus: Status, newMaterialName: Material) {
  switch (newMaterialName) {
    case 'personal-info-gender':
      comStatus.name = 'personal-info-gender';
      comStatus.status.title.status = '你的性别是';
      comStatus.status.desc.status = '请选择你的性别';
      if (IsOptionsStatus(comStatus.status)) comStatus.status.options.status = genderStatus();
      break;
    case 'personal-info-education':
      comStatus.name = 'personal-info-education';
      comStatus.status.title.status = '你的最高学历是';
      comStatus.status.desc.status = '请选择你的最高学历';
      if (IsOptionsStatus(comStatus.status)) comStatus.status.options.status = educationStatus();
      break;
  }
}

// 处理日期格式的辅助方法
export function formatDate(
  row: SurveyDBData | null,
  column: TableColumnCtx<SurveyDBData> | null,
  cellValue: number,
) {
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  };
  return new Intl.DateTimeFormat('zh-CN', options).format(new Date(cellValue));
}

export const restoreComponentStatus = (coms: Status[]) => {
  coms.forEach((com) => {
    //业务组件的还原
    com.type = componentMap[com.name as ComponentName];
    for (const key in com.status) {
      const props = com.status[key];
      if (!props) continue;
      const name = props.name as EditComName;
      props.editCom = componentMap[name];
    }
  });
};
