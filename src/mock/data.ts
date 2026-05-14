/* 阶段 3 原型 — Mock 数据，开发阶段会替换为 Dexie 查询 */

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
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  sortOrder: number;
}

export interface CheckIn {
  id: string;
  habitId: string;
  date: string;
  value: number;
  completedAt: number;
}

export const categories: Category[] = [
  { id: 'c1', name: '运动', color: '#1677ff', icon: '🏃', sortOrder: 1 },
  { id: 'c2', name: '学习', color: '#722ed1', icon: '📚', sortOrder: 2 },
  { id: 'c3', name: '工作', color: '#fa8c16', icon: '💼', sortOrder: 3 },
  { id: 'c4', name: '健康', color: '#00a33b', icon: '🧘', sortOrder: 4 },
  { id: 'c5', name: '其他', color: '#8c8c8c', icon: '🎯', sortOrder: 5 },
];

export const habits: Habit[] = [
  { id: 'h1', name: '晨跑 30 分钟', mode: 'daily', targetValue: 1, unit: '', categoryId: 'c1', reminderTimes: ['07:00'], color: '#1677ff', archived: false, createdAt: Date.now() - 86400000 * 30 },
  { id: 'h2', name: '阅读 30 分钟', mode: 'daily', targetValue: 1, unit: '', categoryId: 'c2', reminderTimes: ['21:30'], color: '#722ed1', archived: false, createdAt: Date.now() - 86400000 * 60 },
  { id: 'h3', name: '喝水', mode: 'count', targetValue: 8, unit: '杯', categoryId: 'c4', reminderTimes: ['09:00', '14:00', '18:00'], color: '#00a33b', archived: false, createdAt: Date.now() - 86400000 * 90 },
  { id: 'h4', name: '背单词', mode: 'count', targetValue: 30, unit: '个', categoryId: 'c2', reminderTimes: ['08:00'], color: '#722ed1', archived: false, createdAt: Date.now() - 86400000 * 45 },
  { id: 'h5', name: '晚上 11 点前睡觉', mode: 'timed', targetValue: 1, unit: '', categoryId: 'c4', reminderTimes: ['22:30'], color: '#00a33b', archived: false, createdAt: Date.now() - 86400000 * 120 },
  { id: 'h6', name: '写日记', mode: 'daily', targetValue: 1, unit: '', categoryId: 'c5', reminderTimes: ['22:00'], color: '#8c8c8c', archived: false, createdAt: Date.now() - 86400000 * 15 },
  { id: 'h7', name: '代码提交', mode: 'count', targetValue: 1, unit: '次', categoryId: 'c3', reminderTimes: [], color: '#fa8c16', archived: false, createdAt: Date.now() - 86400000 * 200 },
];

const today = '2026-05-14';
export const checkIns: CheckIn[] = [
  { id: 'ci1', habitId: 'h1', date: today, value: 1, completedAt: Date.now() - 3600000 * 6 },
  { id: 'ci2', habitId: 'h3', date: today, value: 5, completedAt: Date.now() - 3600000 * 2 },
  { id: 'ci3', habitId: 'h7', date: today, value: 1, completedAt: Date.now() - 3600000 * 4 },
];

/** 生成过去 120 天的随机打卡记录（用于热力图和统计） */
export function generateHistory(): Map<string, CheckIn[]> {
  const map = new Map<string, CheckIn[]>();
  for (const habit of habits) {
    const records: CheckIn[] = [];
    for (let i = 0; i < 120; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      // 60-90% 概率完成
      if (Math.random() > 0.25) {
        records.push({
          id: `h_${habit.id}_${dateStr}`,
          habitId: habit.id,
          date: dateStr,
          value: habit.mode === 'count' ? Math.floor(Math.random() * habit.targetValue) + 1 : 1,
          completedAt: new Date(dateStr).getTime() + 3600000 * 20,
        });
      }
    }
    map.set(habit.id, records);
  }
  return map;
}

export const historyMap = generateHistory();

export function getCategory(id: string) {
  return categories.find((c) => c.id === id) ?? categories[4];
}

/** 根据历史打卡记录计算截至昨天 (不含今日) 的 Streak */
export function computeBaseStreak(habitId: string): { current: number; longest: number } {
  const records = historyMap.get(habitId) ?? [];
  const dateSet = new Set(records.map((r) => r.date));
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  // 当前连续：从昨天往前数
  let current = 0;
  for (let i = 0; i < 365; i++) {
    const d = new Date(yesterday.getTime() - 86400000 * i);
    if (dateSet.has(d.toISOString().slice(0, 10))) {
      current++;
    } else {
      break;
    }
  }

  // 历史最长
  const sorted = [...dateSet].sort();
  let longest = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const ds of sorted) {
    const d = new Date(ds);
    if (prev) {
      const diff = (d.getTime() - prev.getTime()) / 86400000;
      if (diff === 1) {
        run++;
      } else {
        run = 1;
      }
    } else {
      run = 1;
    }
    longest = Math.max(longest, run);
    prev = d;
  }

  return { current, longest };
}

export const todayStr = today;
