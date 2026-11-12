import { defineStore } from 'pinia';
import { defaultStatusMap } from '@/configs/defaultStatus/defaultStatusMap';
import type { Status } from '@/types';
import { updateInitStatusBeforeAdd } from '@/utils';

const keyToInit = ['personal-info-gender', 'personal-info-education'] as Material[];
const initializeStatus: { [key in Material]?: Status } = {};
keyToInit.forEach((key) => {
  const defaultStatus = defaultStatusMap[key]() as Status;
  updateInitStatusBeforeAdd(defaultStatus, key);
  initializeStatus[key] = defaultStatus;
});

import {
  setTextStatus,
  addOption,
  removeOption,
  setPosition,
  setPicLinkByIndex,
  setCurrentStatus,
} from './actions';
import type { Material } from '@/types/store';
export const useMaterialStore = defineStore('materialStore', {
  state: () => ({
    currentMaterialCom: 'single-select',
    coms: {
      'single-select': defaultStatusMap['single-select'](),
      'multi-select': defaultStatusMap['multi-select'](),
      'option-select': defaultStatusMap['option-select'](),
      'single-pic-select': defaultStatusMap['single-pic-select'](),
      'multi-pic-select': defaultStatusMap['multi-pic-select'](),
      'text-note': defaultStatusMap['text-note'](),
      'personal-info-gender': initializeStatus['personal-info-gender'],
      'personal-info-education': initializeStatus['personal-info-education'],
    } as Record<string, Status>,
  }),
  actions: {
    setCurrentMaterialCom(com: string) {
      this.currentMaterialCom = com;
    },
    setTextStatus,
    addOption,
    removeOption,
    setPosition,
    setPicLinkByIndex,
    setCurrentStatus,
  },
});
