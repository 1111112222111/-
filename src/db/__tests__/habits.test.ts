import { describe, it, expect, beforeEach } from 'vitest';
import { db, type Habit } from '../schema';
import { habitsDB } from '../habits';

const sample: Omit<Habit, 'id' | 'createdAt' | 'updatedAt' | 'archived'> = {
  name: '晨跑',
  mode: 'daily',
  targetValue: 1,
  unit: '',
  categoryId: 'c1',
  reminderTimes: ['07:00'],
  color: '#1677ff',
};

describe('habitsDB', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  describe('create', () => {
    it('应该创建一个习惯', async () => {
      const id = await habitsDB.create(sample);
      expect(id).toBeDefined();
      const habit = await db.habits.get(id);
      expect(habit?.name).toBe('晨跑');
      expect(habit?.mode).toBe('daily');
      expect(habit?.archived).toBe(false);
    });
  });

  describe('list', () => {
    it('应该返回所有活跃习惯', async () => {
      await habitsDB.create(sample);
      await habitsDB.create({ ...sample, name: '阅读' });
      const list = await habitsDB.list();
      expect(list).toHaveLength(2);
    });

    it('应该支持按分类筛选', async () => {
      await habitsDB.create(sample);
      await habitsDB.create({ ...sample, name: '阅读', categoryId: 'c2' });
      const list = await habitsDB.list({ categoryId: 'c1' });
      expect(list).toHaveLength(1);
      expect(list[0].name).toBe('晨跑');
    });

    it('默认不包含已归档习惯', async () => {
      const id = await habitsDB.create(sample);
      await habitsDB.toggleArchive(id);
      const list = await habitsDB.list();
      expect(list).toHaveLength(0);
    });

    it('includeArchived 时包含归档习惯', async () => {
      const id = await habitsDB.create(sample);
      await habitsDB.toggleArchive(id);
      const list = await habitsDB.list({ includeArchived: true });
      expect(list).toHaveLength(1);
    });
  });

  describe('update', () => {
    it('应该更新习惯属性', async () => {
      const id = await habitsDB.create(sample);
      await habitsDB.update(id, { name: '晚跑', targetValue: 2 });
      const habit = await db.habits.get(id);
      expect(habit?.name).toBe('晚跑');
      expect(habit?.targetValue).toBe(2);
    });
  });

  describe('toggleArchive', () => {
    it('应该切换归档状态', async () => {
      const id = await habitsDB.create(sample);
      await habitsDB.toggleArchive(id);
      let h = await db.habits.get(id);
      expect(h?.archived).toBe(true);
      await habitsDB.toggleArchive(id);
      h = await db.habits.get(id);
      expect(h?.archived).toBe(false);
    });
  });

  describe('remove', () => {
    it('应该删除习惯', async () => {
      const id = await habitsDB.create(sample);
      await habitsDB.remove(id);
      expect(await db.habits.get(id)).toBeUndefined();
    });
  });
});
