import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../../db/schema';
import { useHabitStore } from '../habitStore';

describe('habitStore', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    useHabitStore.setState({ habits: [], loading: false });
  });

  it('初始状态为空列表', () => {
    const { habits } = useHabitStore.getState();
    expect(habits).toEqual([]);
  });

  it('loadHabits 应该从数据库加载习惯列表', async () => {
    const { loadHabits } = useHabitStore.getState();
    await loadHabits();
    // 初始数据库为空（预设数据是 categories 和 settings）
    const { habits } = useHabitStore.getState();
    expect(habits).toEqual([]);
  });

  it('createHabit 应该创建习惯并刷新列表', async () => {
    const { createHabit } = useHabitStore.getState();
    await createHabit({
      name: '晨跑',
      mode: 'daily',
      targetValue: 1,
      unit: '',
      categoryId: 'c1',
      reminderTimes: ['07:00'],
      color: '#1677ff',
    });
    const { habits } = useHabitStore.getState();
    expect(habits).toHaveLength(1);
    expect(habits[0].name).toBe('晨跑');
    expect(habits[0].archived).toBe(false);
  });

  it('toggleArchive 应该切换归档状态', async () => {
    const { createHabit, toggleArchive } = useHabitStore.getState();
    await createHabit({
      name: '晨跑',
      mode: 'daily',
      targetValue: 1,
      unit: '',
      categoryId: 'c1',
      reminderTimes: [],
      color: '#1677ff',
    });
    const id = useHabitStore.getState().habits[0].id;
    await toggleArchive(id);
    expect(useHabitStore.getState().habits[0].archived).toBe(true);
  });

  it('deleteHabit 应该删除习惯', async () => {
    const { createHabit, deleteHabit } = useHabitStore.getState();
    await createHabit({
      name: '晨跑',
      mode: 'daily',
      targetValue: 1,
      unit: '',
      categoryId: 'c1',
      reminderTimes: [],
      color: '#1677ff',
    });
    const id = useHabitStore.getState().habits[0].id;
    await deleteHabit(id);
    expect(useHabitStore.getState().habits).toHaveLength(0);
  });
});
