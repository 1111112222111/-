import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../schema';
import { checkInsDB } from '../checkIns';

describe('checkInsDB', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  describe('upsert', () => {
    it('应该创建一条打卡记录', async () => {
      await checkInsDB.upsert('h1', '2026-05-14', 1);
      const all = await db.checkIns.toArray();
      expect(all).toHaveLength(1);
      expect(all[0].habitId).toBe('h1');
      expect(all[0].date).toBe('2026-05-14');
      expect(all[0].value).toBe(1);
    });

    it('同一天同一习惯重复 upsert 应该更新而非新增', async () => {
      await checkInsDB.upsert('h1', '2026-05-14', 1);
      await checkInsDB.upsert('h1', '2026-05-14', 5);
      const all = await db.checkIns.toArray();
      expect(all).toHaveLength(1);
      expect(all[0].value).toBe(5);
    });

    it('不同习惯同一天可以分别记录', async () => {
      await checkInsDB.upsert('h1', '2026-05-14', 1);
      await checkInsDB.upsert('h2', '2026-05-14', 1);
      expect(await db.checkIns.count()).toBe(2);
    });
  });

  describe('remove', () => {
    it('应该删除打卡记录', async () => {
      await checkInsDB.upsert('h1', '2026-05-14', 1);
      await checkInsDB.remove('h1', '2026-05-14');
      expect(await db.checkIns.count()).toBe(0);
    });
  });

  describe('removeByHabit', () => {
    it('应该删除某习惯的所有打卡记录', async () => {
      await checkInsDB.upsert('h1', '2026-05-13', 1);
      await checkInsDB.upsert('h1', '2026-05-14', 1);
      await checkInsDB.upsert('h2', '2026-05-14', 1);
      await checkInsDB.removeByHabit('h1');
      const all = await db.checkIns.toArray();
      expect(all).toHaveLength(1);
      expect(all[0].habitId).toBe('h2');
    });
  });

  describe('getToday', () => {
    it('应该返回今日所有打卡记录', async () => {
      const today = new Date().toISOString().slice(0, 10);
      await checkInsDB.upsert('h1', today, 1);
      await checkInsDB.upsert('h2', today, 1);
      await checkInsDB.upsert('h3', '2020-01-01', 1);
      const todayList = await checkInsDB.getToday();
      expect(todayList).toHaveLength(2);
    });
  });

  describe('getHistory', () => {
    it('应该返回某习惯的历史记录，按日期降序', async () => {
      await checkInsDB.upsert('h1', '2026-05-13', 1);
      await checkInsDB.upsert('h1', '2026-05-14', 1);
      await checkInsDB.upsert('h1', '2026-05-12', 1);
      const history = await checkInsDB.getHistory('h1');
      expect(history).toHaveLength(3);
      expect(history[0].date).toBe('2026-05-14');
    });

    it('应该支持最近 N 天限制', async () => {
      for (let i = 0; i < 10; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        await checkInsDB.upsert('h1', d.toISOString().slice(0, 10), 1);
      }
      const history = await checkInsDB.getHistory('h1', 3);
      expect(history).toHaveLength(3);
    });
  });

  describe('getDateRange', () => {
    it('应该返回日期范围内的打卡记录', async () => {
      await checkInsDB.upsert('h1', '2026-05-10', 1);
      await checkInsDB.upsert('h1', '2026-05-14', 1);
      await checkInsDB.upsert('h1', '2026-05-18', 1);
      const range = await checkInsDB.getDateRange('2026-05-12', '2026-05-16');
      expect(range).toHaveLength(1);
      expect(range[0].date).toBe('2026-05-14');
    });
  });
});
