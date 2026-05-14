import { describe, it, expect } from 'vitest';
import { exportToJSON, importFromJSON } from '../export';
import type { Habit, CheckIn, Category } from '../../db/schema';

const sampleHabits: Habit[] = [
  {
    id: 'h1', name: '晨跑', mode: 'daily', targetValue: 1, unit: '',
    categoryId: 'c1', reminderTimes: ['07:00'], color: '#1677ff',
    archived: false, createdAt: 1000, updatedAt: 2000,
  },
];

const sampleCheckIns: CheckIn[] = [
  { id: 'ci1', habitId: 'h1', date: '2026-05-14', value: 1, note: '', createdAt: 3000, updatedAt: 3000 },
];

const sampleCategories: Category[] = [
  { id: 'c1', name: '运动', color: '#1677ff', icon: '🏃', sortOrder: 1 },
];

describe('export/import', () => {
  it('应该导出为 JSON 字符串', () => {
    const json = exportToJSON(sampleHabits, sampleCheckIns, sampleCategories);
    const parsed = JSON.parse(json);
    expect(parsed.version).toBe(1);
    expect(parsed.habits).toHaveLength(1);
    expect(parsed.checkIns).toHaveLength(1);
    expect(parsed.categories).toHaveLength(1);
  });

  it('应该从 JSON 导入数据', () => {
    const json = exportToJSON(sampleHabits, sampleCheckIns, sampleCategories);
    const data = importFromJSON(json);
    expect(data.habits[0].name).toBe('晨跑');
    expect(data.checkIns[0].value).toBe(1);
  });

  it('版本号不对应该抛出错误', () => {
    expect(() => importFromJSON('{"version":99}')).toThrow();
  });

  it('格式错误应该抛出错误', () => {
    expect(() => importFromJSON('not json')).toThrow();
  });
});
