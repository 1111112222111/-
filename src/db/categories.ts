import { db, type Category } from './schema';

export const categoriesDB = {
  async list() {
    return db.categories.orderBy('sortOrder').toArray();
  },

  async create(data: Omit<Category, 'id'>) {
    const id = crypto.randomUUID();
    await db.categories.add({ ...data, id });
    return id;
  },

  async update(id: string, data: Partial<Category>) {
    await db.categories.update(id, data);
  },

  async remove(id: string) {
    await db.categories.delete(id);
  },
};
