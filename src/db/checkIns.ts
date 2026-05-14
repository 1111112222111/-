import { db } from './schema';

export const checkInsDB = {
  async upsert(habitId: string, date: string, value: number) {
    const now = Date.now();
    const existing = await db.checkIns
      .where('[habitId+date]')
      .equals([habitId, date])
      .first();

    if (existing) {
      await db.checkIns.update(existing.id, { value, updatedAt: now });
    } else {
      await db.checkIns.add({
        id: crypto.randomUUID(),
        habitId,
        date,
        value,
        note: '',
        createdAt: now,
        updatedAt: now,
      });
    }
  },

  async remove(habitId: string, date: string) {
    const record = await db.checkIns
      .where('[habitId+date]')
      .equals([habitId, date])
      .first();
    if (record) {
      await db.checkIns.delete(record.id);
    }
  },

  async removeByHabit(habitId: string) {
    await db.checkIns.where('habitId').equals(habitId).delete();
  },

  async getToday() {
    const today = new Date().toISOString().slice(0, 10);
    return db.checkIns.where('date').equals(today).toArray();
  },

  async getHistory(habitId: string, limit?: number) {
    let collection = db.checkIns
      .where('habitId')
      .equals(habitId)
      .reverse()
      .sortBy('date');
    const result = await collection;
    // sortBy 返回的结果再按日期降序排一次
    result.sort((a, b) => b.date.localeCompare(a.date));
    if (limit) return result.slice(0, limit);
    return result;
  },

  async getDateRange(start: string, end: string) {
    return db.checkIns
      .where('date')
      .between(start, end, true, true)
      .toArray();
  },
};
