import { db, type Habit } from './schema';

export const habitsDB = {
  async create(data: Omit<Habit, 'id' | 'createdAt' | 'updatedAt' | 'archived'>) {
    const now = Date.now();
    const id = crypto.randomUUID();
    await db.habits.add({
      ...data,
      id,
      archived: false,
      createdAt: now,
      updatedAt: now,
    });
    return id;
  },

  async list(opts: { categoryId?: string; includeArchived?: boolean } = {}) {
    let collection = db.habits.orderBy('createdAt');
    if (!opts.includeArchived) {
      collection = collection.filter((h) => !h.archived);
    }
    const all = await collection.reverse().toArray();
    if (opts.categoryId) {
      return all.filter((h) => h.categoryId === opts.categoryId);
    }
    return all;
  },

  async update(id: string, data: Partial<Habit>) {
    await db.habits.update(id, { ...data, updatedAt: Date.now() });
  },

  async toggleArchive(id: string) {
    const habit = await db.habits.get(id);
    if (habit) {
      await db.habits.update(id, {
        archived: !habit.archived,
        updatedAt: Date.now(),
      });
    }
  },

  async remove(id: string) {
    await db.habits.delete(id);
  },
};
