import { create } from 'zustand';
import type { Category } from '../db/schema';
import { categoriesDB } from '../db/categories';

interface CategoryState {
  categories: Category[];
  loading: boolean;
  loadCategories: () => Promise<void>;
  createCategory: (data: Omit<Category, 'id'>) => Promise<string>;
  updateCategory: (id: string, data: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  categories: [],
  loading: false,

  loadCategories: async () => {
    set({ loading: true });
    const categories = await categoriesDB.list();
    set({ categories, loading: false });
  },

  createCategory: async (data) => {
    const id = await categoriesDB.create(data);
    await get().loadCategories();
    return id;
  },

  updateCategory: async (id, data) => {
    await categoriesDB.update(id, data);
    await get().loadCategories();
  },

  deleteCategory: async (id) => {
    await categoriesDB.remove(id);
    await get().loadCategories();
  },
}));
