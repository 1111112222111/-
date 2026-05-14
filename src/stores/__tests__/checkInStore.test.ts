import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../../db/schema';
import { useCheckInStore } from '../checkInStore';

describe('checkInStore', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    useCheckInStore.setState({ todayRecords: new Map(), historyCache: new Map() });
  });

  it('初始状态为空', () => {
    const { todayRecords } = useCheckInStore.getState();
    expect(todayRecords.size).toBe(0);
  });

  it('upsertToday 应该更新今日打卡状态', async () => {
    const { upsertToday } = useCheckInStore.getState();
    const today = new Date().toISOString().slice(0, 10);
    await upsertToday('h1', 1);
    const { todayRecords } = useCheckInStore.getState();
    expect(todayRecords.get('h1')?.value).toBe(1);
    expect(todayRecords.get('h1')?.date).toBe(today);
  });

  it('removeToday 应该删除今日打卡', async () => {
    const { upsertToday, removeToday } = useCheckInStore.getState();
    await upsertToday('h1', 1);
    await removeToday('h1');
    const { todayRecords } = useCheckInStore.getState();
    expect(todayRecords.has('h1')).toBe(false);
  });

  it('loadToday 应该加载今日数据', async () => {
    const { upsertToday, loadToday } = useCheckInStore.getState();
    await upsertToday('h1', 1);
    // 重置后重新加载
    useCheckInStore.setState({ todayRecords: new Map() });
    await loadToday();
    const { todayRecords } = useCheckInStore.getState();
    expect(todayRecords.has('h1')).toBe(true);
  });
});
