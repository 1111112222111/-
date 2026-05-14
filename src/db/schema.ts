import Dexie, { type Table } from 'dexie';

export interface Habit {
  id: string;
  name: string;
  mode: 'daily' | 'count' | 'timed';
  targetValue: number;
  unit: string;
  categoryId: string;
  reminderTimes: string[];
  color: string;
  archived: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface CheckIn {
  id: string;
  habitId: string;
  date: string;
  value: number;
  note: string;
  createdAt: number;
  updatedAt: number;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  sortOrder: number;
}

export class HabitDB extends Dexie {
  habits!: Table<Habit, string>;
  checkIns!: Table<CheckIn, string>;
  categories!: Table<Category, string>;
  settings!: Table<{ key: string; value: unknown }, string>;

  constructor() {
    super('HabitTracker');
    this.version(1).stores({
      habits: 'id, categoryId, archived, createdAt',
      checkIns: 'id, habitId, date, [habitId+date]',
      categories: 'id, sortOrder',
      settings: 'key',
    });
  }
}

export const db = new HabitDB();

const defaultCategories: Category[] = [
  { id: 'c1', name: '运动', color: '#1677ff', icon: '🏃', sortOrder: 1 },
  { id: 'c2', name: '学习', color: '#722ed1', icon: '📚', sortOrder: 2 },
  { id: 'c3', name: '工作', color: '#fa8c16', icon: '💼', sortOrder: 3 },
  { id: 'c4', name: '健康', color: '#00a33b', icon: '🧘', sortOrder: 4 },
  { id: 'c5', name: '其他', color: '#8c8c8c', icon: '🎯', sortOrder: 5 },
];

const defaultSettings = [
  { key: 'quietModeEnabled', value: true },
  { key: 'quietStart', value: '22:00' },
  { key: 'quietEnd', value: '08:00' },
];

db.on('populate', async () => {
  await db.categories.bulkAdd(defaultCategories);
  await db.settings.bulkAdd(defaultSettings);
});
