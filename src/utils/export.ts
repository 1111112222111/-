import type { Habit, CheckIn, Category } from '../db/schema';

interface ExportData {
  version: number;
  exportedAt: string;
  habits: Habit[];
  checkIns: CheckIn[];
  categories: Category[];
}

const CURRENT_VERSION = 1;

export function exportToJSON(
  habits: Habit[],
  checkIns: CheckIn[],
  categories: Category[],
): string {
  const data: ExportData = {
    version: CURRENT_VERSION,
    exportedAt: new Date().toISOString(),
    habits,
    checkIns,
    categories,
  };
  return JSON.stringify(data, null, 2);
}

export function importFromJSON(json: string): {
  habits: Habit[];
  checkIns: CheckIn[];
  categories: Category[];
} {
  let data: ExportData;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error('数据格式错误：无法解析 JSON');
  }

  if (!data.version || data.version !== CURRENT_VERSION) {
    throw new Error(`不支持的版本: ${data.version}`);
  }

  if (!Array.isArray(data.habits) || !Array.isArray(data.checkIns) || !Array.isArray(data.categories)) {
    throw new Error('数据格式错误：缺少必要字段');
  }

  return {
    habits: data.habits,
    checkIns: data.checkIns,
    categories: data.categories,
  };
}
