import { useEffect, useState } from 'react';
import {
  Card,
  Select,
  Row,
  Col,
  Progress,
  Typography,
  Statistic,
  Tooltip,
} from 'antd';
import {
  FireFilled,
  TrophyFilled,
  CheckCircleFilled,
  RiseOutlined,
} from '@ant-design/icons';
import { useHabitStore } from '../stores/habitStore';
import { useCheckInStore } from '../stores/checkInStore';
import { useCategoryStore } from '../stores/categoryStore';
import { useStreak } from '../hooks/useStreak';
import { formatDate } from '../utils/date';

const { Text, Title } = Typography;
const CELL_SIZE = 18;
const CELL_GAP = 3;
const heatmapColors: string[] = [
  'var(--color-heatmap-0)',
  'var(--color-heatmap-1)',
  'var(--color-heatmap-2)',
  'var(--color-heatmap-3)',
  'var(--color-heatmap-4)',
];
const weekLabels = ['一', '', '三', '', '五', '', '日'];

export default function StatsPage() {
  const habits = useHabitStore((s) => s.habits);
  const loadHabits = useHabitStore((s) => s.loadHabits);
  const loadToday = useCheckInStore((s) => s.loadToday);
  const todayRecords = useCheckInStore((s) => s.todayRecords);
  const loadHistory = useCheckInStore((s) => s.loadHistory);
  const categories = useCategoryStore((s) => s.categories);
  const loadCategories = useCategoryStore((s) => s.loadCategories);

  const activeHabits = habits.filter((h) => !h.archived);
  const [selectedHabitId, setSelectedHabitId] = useState<string>('');
  const [historyRecords, setHistoryRecords] = useState<{ date: string; value: number }[]>([]);

  useEffect(() => {
    loadHabits();
    loadToday();
    loadCategories();
  }, [loadHabits, loadToday, loadCategories]);

  useEffect(() => {
    const id = selectedHabitId || activeHabits[0]?.id || '';
    setSelectedHabitId(id);
  }, [activeHabits]);

  useEffect(() => {
    if (!selectedHabitId) return;
    loadHistory(selectedHabitId).then(setHistoryRecords);
  }, [selectedHabitId, loadHistory]);

  const selectedHabit = habits.find((h) => h.id === selectedHabitId);
  const isCountMode = selectedHabit?.mode === 'count';
  const streak = useStreak(selectedHabitId);

  const today = new Date();
  const todayStr = formatDate(today);

  // 本周完成率
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay() + 1);
  const weekStartStr = formatDate(weekStart);
  const weekRecords = historyRecords.filter((r) => r.date >= weekStartStr);
  const weekPercent = Math.round((new Set(weekRecords.map((r) => r.date)).size / 7) * 100);

  // 本月完成率
  const monthStartStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
  const monthRecords = historyRecords.filter((r) => r.date >= monthStartStr);
  const monthDays = Math.min(
    new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate(),
    today.getDate(),
  );
  const monthPercent = Math.round((new Set(monthRecords.map((r) => r.date)).size / monthDays) * 100);

  // 热力图
  const totalDays = 91;
  const heatmapDays: { date: string; level: number; count: number }[] = [];
  const historyMap = new Map(historyRecords.map((r) => [r.date, r.value]));

  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - 86400000 * i);
    const dateStr = formatDate(d);
    const val = historyMap.get(dateStr);
    const level = val
      ? Math.min(4, Math.ceil((val / (selectedHabit?.targetValue ?? 1)) * 4))
      : 0;
    heatmapDays.push({ date: dateStr, level, count: val ?? 0 });
  }

  const firstDay = new Date(heatmapDays[0]?.date ?? todayStr);
  const firstDow = firstDay.getDay();
  const frontPad = firstDow === 0 ? 6 : firstDow - 1;
  const paddedDays: (typeof heatmapDays[number] | null)[] = [
    ...Array(frontPad).fill(null),
    ...heatmapDays,
  ];
  const weeks: (typeof heatmapDays[number] | null)[][] = [];
  for (let i = 0; i < paddedDays.length; i += 7) {
    weeks.push(paddedDays.slice(i, i + 7));
  }

  // 分类统计
  const categoryStats = categories.map((cat) => {
    const catHabits = activeHabits.filter((h) => h.categoryId === cat.id);
    const totalHabits = catHabits.length;
    let completedToday = 0;
    catHabits.forEach((h) => {
      if (todayRecords.has(h.id)) completedToday++;
    });
    const catPercent = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;
    return { ...cat, totalHabits, completedToday, catPercent };
  });

  return (
    <div style={{ maxWidth: 960, margin: '0 auto' }}>
      <Title level={3} style={{ marginBottom: 20 }}>统计报表</Title>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title="总习惯数"
              value={activeHabits.length}
              prefix={<CheckCircleFilled style={{ color: 'var(--color-primary-500)' }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title="本周完成率"
              value={weekPercent}
              suffix="%"
              prefix={<RiseOutlined style={{ color: 'var(--color-warning-500)' }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title="当前最长连续"
              value={streak.current}
              suffix="天"
              prefix={<FireFilled style={{ color: 'var(--color-warning-500)' }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title="本月完成率"
              value={monthPercent}
              suffix="%"
              prefix={<TrophyFilled style={{ color: 'var(--color-warning-500)' }} />}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="打卡热力图"
        size="small"
        style={{ marginBottom: 24 }}
        extra={
          <Select
            size="small"
            value={selectedHabitId}
            onChange={setSelectedHabitId}
            style={{ width: 200 }}
            options={activeHabits.map((h) => ({ value: h.id, label: h.name }))}
          />
        }
      >
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div>
            <div style={{ display: 'flex', gap: CELL_GAP }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: CELL_GAP, marginRight: 6 }}>
                {weekLabels.map((label, i) => (
                  <div key={i} style={{ width: CELL_SIZE, height: CELL_SIZE, fontSize: 11, color: 'var(--color-gray-600)', lineHeight: `${CELL_SIZE}px`, textAlign: 'center' }}>
                    {label}
                  </div>
                ))}
              </div>
              {weeks.map((week, wi) => (
                <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: CELL_GAP }}>
                  {week.map((day, di) => {
                    if (!day) return <div key={`empty-${di}`} style={{ width: CELL_SIZE, height: CELL_SIZE }} />;
                    return (
                      <Tooltip
                        key={day.date}
                        title={isCountMode ? `${day.date} · ${day.count}/${selectedHabit?.targetValue ?? 1}` : day.date}
                      >
                        <div style={{ width: CELL_SIZE, height: CELL_SIZE, borderRadius: 3, background: heatmapColors[day.level], cursor: 'default' }} />
                      </Tooltip>
                    );
                  })}
                </div>
              ))}
            </div>
            {isCountMode && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 12 }}>
                <Text type="secondary" style={{ fontSize: 11, marginRight: 4 }}>少</Text>
                {heatmapColors.map((color, i) => (
                  <div key={i} style={{ width: CELL_SIZE, height: CELL_SIZE, borderRadius: 3, background: color }} />
                ))}
                <Text type="secondary" style={{ fontSize: 11, marginLeft: 4 }}>多</Text>
              </div>
            )}
          </div>
        </div>
      </Card>

      <Card title="分类完成率" size="small">
        <Row gutter={[16, 16]}>
          {categoryStats.map((cat) => (
            <Col span={12} key={cat.id}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Text strong style={{ width: 60, fontSize: 13 }}>
                  {cat.icon} {cat.name}
                </Text>
                <Progress percent={cat.catPercent} size="small" strokeColor={cat.color} style={{ flex: 1 }} />
                <Text type="secondary" style={{ fontSize: 12, width: 60, textAlign: 'right' }}>
                  {cat.completedToday} / {cat.totalHabits}
                </Text>
              </div>
            </Col>
          ))}
        </Row>
      </Card>
    </div>
  );
}
