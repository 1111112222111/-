# 架构设计 — 习惯打卡 App

## 1. 模块拆分

```
src/
├── db/                    # 数据层 (Dexie.js)
│   ├── schema.ts          # 表结构定义 + 数据库初始化
│   ├── habits.ts          # 习惯 CRUD
│   ├── checkIns.ts        # 打卡记录 CRUD + 查询
│   ├── categories.ts      # 分类 CRUD
│   └── backup.ts          # JSON 导出/导入
├── stores/                # 状态管理 (Zustand)
│   ├── habitStore.ts      # 习惯列表 + 操作
│   ├── checkInStore.ts    # 今日打卡 + 历史
│   ├── categoryStore.ts   # 分类管理
│   └── settingsStore.ts   # 全局设置
├── hooks/                 # 自定义 Hooks
│   ├── useStreak.ts       # Streak 计算
│   ├── useStats.ts        # 统计数据计算
│   └── useReminder.ts     # 提醒通知（Electron 阶段）
├── components/            # 可复用组件
│   ├── HabitCard.tsx      # 打卡卡片（三种模式）
│   ├── HabitForm.tsx      # 创建/编辑表单弹窗
│   ├── Heatmap.tsx        # 热力图组件
│   ├── StreakBadge.tsx    # 连续天数徽章
│   └── AppLayout.tsx      # 侧边栏布局
├── pages/                 # 页面
│   ├── TodayPage.tsx      # 今日打卡
│   ├── HabitsPage.tsx     # 习惯管理
│   ├── StatsPage.tsx      # 统计报表
│   └── SettingsPage.tsx   # 设置
├── utils/                 # 工具函数
│   ├── streak.ts          # Streak 计算纯函数
│   ├── date.ts            # 日期工具
│   └── export.ts          # 数据导出/导入逻辑
├── theme.ts               # Ant Design ConfigProvider 配置
├── styles/
│   ├── tokens.css         # Design Tokens (锁定)
│   └── global.css         # 全局样式
├── App.tsx
└── main.tsx
```

## 2. 模块职责边界

| 模块 | 职责 | 不负责 |
|------|------|--------|
| `db/` | 数据库初始化、表定义、Dexie 增删改查 | UI 状态、React 响应式 |
| `stores/` | Zustand store，封装 db 调用，提供响应式状态 | 视图渲染 |
| `hooks/` | 从 store 读取数据做衍生计算 | 直接读写 db |
| `components/` | 纯 UI 渲染 + 用户交互事件 | 数据逻辑（通过 store/hooks 获取） |
| `pages/` | 页面布局组合 | 数据逻辑 |
| `utils/` | 纯函数，无副作用 | UI、状态 |

**数据流方向**: `db → store → hook → component` （单向，不反向）

## 3. 数据模型

```typescript
// ── db/schema.ts ──

interface Habit {
  id: string;
  name: string;
  mode: 'daily' | 'count' | 'timed';
  targetValue: number;
  unit: string;
  categoryId: string;
  reminderTimes: string[];    // ["08:00", "21:00"]
  color: string;
  archived: boolean;
  createdAt: number;
  updatedAt: number;
}

interface CheckIn {
  id: string;
  habitId: string;
  date: string;               // "2026-05-14"
  value: number;
  note: string;
  createdAt: number;
  updatedAt: number;
}

interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  sortOrder: number;
}

interface Settings {
  quietModeEnabled: boolean;
  quietStart: string;         // "22:00"
  quietEnd: string;           // "08:00"
}
```

## 4. Store 接口契约

```typescript
// ── stores/habitStore.ts ──
interface HabitStore {
  habits: Habit[];
  loading: boolean;
  loadHabits: () => Promise<void>;
  createHabit: (data: Omit<Habit, 'id' | 'createdAt' | 'updatedAt' | 'archived'>) => Promise<void>;
  updateHabit: (id: string, data: Partial<Habit>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleArchive: (id: string) => Promise<void>;
}

// ── stores/checkInStore.ts ──
interface CheckInStore {
  todayCheckIns: Map<string, CheckIn>;     // habitId → 今日记录
  loadToday: () => Promise<void>;
  upsertCheckIn: (habitId: string, value: number) => Promise<void>;
  deleteCheckIn: (habitId: string) => Promise<void>;
  getHistory: (habitId: string, days: number) => Promise<CheckIn[]>;
  getDateRange: (start: string, end: string) => Promise<CheckIn[]>;
}

// ── stores/categoryStore.ts ──
interface CategoryStore {
  categories: Category[];
  loadCategories: () => Promise<void>;
  createCategory: (data: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (id: string, data: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
}

// ── stores/settingsStore.ts ──
interface SettingsStore {
  settings: Settings;
  loadSettings: () => Promise<void>;
  updateSettings: (data: Partial<Settings>) => Promise<void>;
}
```

## 5. Dexie 数据库 Schema

```typescript
// db/schema.ts
class HabitDB extends Dexie {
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
```

关键索引说明:
- `[habitId+date]` 联合索引 → 查询某天某习惯的唯一打卡记录
- `habitId` 索引 → 查询某习惯的所有历史记录
- `date` 索引 → 查询某天所有打卡（今日列表）

## 6. 组件树

```
App
├── AppLayout
│   ├── Sider (导航菜单)
│   └── Content
│       ├── TodayPage
│       │   ├── 顶部进度条
│       │   └── 分类分组
│       │       └── HabitCard × N (三种模式渲染)
│       │           ├── Checkbox (daily)
│       │           ├── InputNumber (count)
│       │           └── Button (timed)
│       │
│       ├── HabitsPage
│       │   ├── 筛选下拉框
│       │   ├── 习惯卡片列表
│       │   │   └── StreakBadge × N
│       │   └── HabitForm (Modal)
│       │
│       ├── StatsPage
│       │   ├── 概览 Statistic × 4
│       │   ├── Heatmap
│       │   └── 分类完成率 Progress
│       │
│       └── SettingsPage
│           ├── 分类管理
│           ├── 提醒设置
│           └── 数据备份
```

## 7. 关键纯函数 (utils/)

```typescript
// utils/streak.ts
function computeStreak(dates: string[], todayStr: string): { current: number; longest: number }

// utils/date.ts
function getWeekRange(date: Date): { start: string; end: string }
function getMonthRange(date: Date): { start: string; end: string }
function formatDate(date: Date): string   // → "2026-05-14"

// utils/export.ts
function exportToJSON(habits: Habit[], checkIns: CheckIn[], categories: Category[]): string
function importFromJSON(json: string): { habits: Habit[]; checkIns: CheckIn[]; categories: Category[] }
```

## 8. 测试策略

| 目标 | 工具 | 覆盖内容 |
|------|------|---------|
| `utils/` 纯函数 | Vitest 单元测试 | streak 计算、日期工具、导出/导入 |
| `db/` 数据操作 | Vitest + Dexie 内存模式 | CRUD 全路径、索引查询 |
| `stores/` 状态管理 | Vitest + Zustand | action → db 写入 → state 更新 |
| `components/` | React Testing Library | HabitCard 三种模式渲染、交互事件 |
| `pages/` | 手动验证 | 页面布局、视觉一致性 |
| 热力图 | 不做自动化测试 | 图表组件内部已测试 |
| 提醒通知 | 不做自动化测试 | Electron 原生 API 难模拟 |

## 9. MVP 开发顺序

```
1. db/schema.ts           ← 数据库初始化 + 表定义
2. db/habits.ts           ← 习惯 CRUD
3. db/categories.ts       ← 分类 CRUD
4. db/checkIns.ts         ← 打卡记录 CRUD
5. stores/*               ← 4 个 Zustand store
6. utils/*                ← 纯函数
7. hooks/*                ← 衍生计算
8. components/HabitCard   ← 核心打卡卡片
9. components/HabitForm   ← 创建/编辑表单
10. pages/TodayPage       ← 今日打卡（核心页面）
11. pages/HabitsPage      ← 习惯管理
12. components/Heatmap    ← 热力图
13. pages/StatsPage       ← 统计报表
14. pages/SettingsPage    ← 设置
15. db/backup.ts          ← 导出/导入
16. hooks/useReminder.ts  ← 提醒（Electron 阶段）
```
