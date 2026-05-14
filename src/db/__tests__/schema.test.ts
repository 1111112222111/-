import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../schema';

describe('HabitDB schema', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('应该能打开数据库', () => {
    expect(db.isOpen()).toBe(true);
  });

  it('应该有 habits 表', () => {
    expect(db.tables.map((t) => t.name)).toContain('habits');
  });

  it('应该有 checkIns 表', () => {
    expect(db.tables.map((t) => t.name)).toContain('checkIns');
  });

  it('应该有 categories 表', () => {
    expect(db.tables.map((t) => t.name)).toContain('categories');
  });

  it('应该有 settings 表', () => {
    expect(db.tables.map((t) => t.name)).toContain('settings');
  });

  it('categories 应该包含预设数据', async () => {
    const cats = await db.categories.toArray();
    expect(cats.length).toBeGreaterThanOrEqual(5);
    expect(cats.find((c) => c.id === 'c1')?.name).toBe('运动');
    expect(cats.find((c) => c.id === 'c2')?.name).toBe('学习');
  });

  it('settings 应该有默认值', async () => {
    const quietMode = await db.settings.get('quietModeEnabled');
    expect(quietMode?.value).toBe(true);
    const quietStart = await db.settings.get('quietStart');
    expect(quietStart?.value).toBe('22:00');
  });
});
