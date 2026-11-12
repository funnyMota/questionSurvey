//定义数据库
import Dexie, { type Table } from 'dexie';
import type { SurveyDBData } from '@/types';
class SurveyDataBase extends Dexie {
  survey!: Table<SurveyDBData, number>;
  constructor() {
    super('SurveyDataBase');
    this.version(1).stores({
      surveys: '++id, createDate, updateDate, title, surveyCount, coms',
    });
    // 表名统一为单数 survey，同时移除旧表 surveys
    this.version(2).stores({
      survey: '++id, createDate, updateDate, title, surveyCount, coms',
      surveys: null,
    });
  }
}

const db = new SurveyDataBase();
export { db };
