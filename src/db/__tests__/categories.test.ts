import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../schema';
import { categoriesDB } from '../categories';

describe('categoriesDB', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('应该返回预设分类（按 sortOrder 排序）', async () => {
    const list = await categoriesDB.list();
    expect(list).toHaveLength(5);
    expect(list[0].id).toBe('c1');
    expect(list[4].id).toBe('c5');
  });

  it('应该能创建自定义分类', async () => {
    const id = await categoriesDB.create({
      name: '阅读',
      color: '#eb2f96',
      icon: '📖',
      sortOrder: 10,
    });
    expect(id).toBeDefined();
    const cat = await db.categories.get(id);
    expect(cat?.name).toBe('阅读');
  });

  it('应该能更新分类', async () => {
    await categoriesDB.update('c1', { name: '锻炼', icon: '🚴' });
    const cat = await db.categories.get('c1');
    expect(cat?.name).toBe('锻炼');
    expect(cat?.icon).toBe('🚴');
  });

  it('应该能删除自定义分类（预设不允许删除，由 UI 层控制）', async () => {
    const id = await categoriesDB.create({
      name: '临时',
      color: '#ccc',
      icon: '🗑',
      sortOrder: 99,
    });
    await categoriesDB.remove(id);
    expect(await db.categories.get(id)).toBeUndefined();
  });
});
