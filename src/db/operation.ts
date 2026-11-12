import type { SurveyDBData } from '@/types';
import { db } from './db';

export async function saveSurvey(data: SurveyDBData) {
  return await db.survey.add(data);
}

export async function getAllSurvey() {
  return await db.survey.toArray();
}

export async function getSurveyById(id: number) {
  return await db.survey.get(id);
}

export async function updateSurveyById(id: number, data: Partial<SurveyDBData>) {
  return await db.survey.update(id, data);
}

export async function deleteSurveyById(id: number) {
  return await db.survey.delete(id);
}
