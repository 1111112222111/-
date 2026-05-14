import { useEffect } from 'react';
import {
  Card,
  Button,
  Checkbox,
  InputNumber,
  Progress,
  Tag,
  Space,
  Typography,
  Row,
  Col,
  Tooltip,
} from 'antd';
import { FireFilled, TrophyFilled } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useHabitStore } from '../stores/habitStore';
import { useCheckInStore } from '../stores/checkInStore';
import { useCategoryStore } from '../stores/categoryStore';
import { useStreak } from '../hooks/useStreak';
import { formatDate } from '../utils/date';
import type { Habit } from '../db/schema';

const { Text, Title } = Typography;

export default function TodayPage() {
  const habits = useHabitStore((s) => s.habits);
  const loadHabits = useHabitStore((s) => s.loadHabits);
  const todayRecords = useCheckInStore((s) => s.todayRecords);
  const loadToday = useCheckInStore((s) => s.loadToday);
  const upsertToday = useCheckInStore((s) => s.upsertToday);
  const removeToday = useCheckInStore((s) => s.removeToday);
  const categories = useCategoryStore((s) => s.categories);
  const loadCategories = useCategoryStore((s) => s.loadCategories);

  useEffect(() => {
    loadHabits();
    loadToday();
    loadCategories();
  }, [loadHabits, loadToday, loadCategories]);

  const activeHabits = habits.filter((h) => !h.archived);
  const total = activeHabits.length;
  const done = activeHabits.filter((h) => todayRecords.has(h.id)).length;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  const todayStr = formatDate(new Date());

  const handleToggleDaily = (habitId: string) => {
    if (todayRecords.has(habitId)) {
      removeToday(habitId);
    } else {
      upsertToday(habitId, 1);
    }
  };

  const handleToggleTimed = (habitId: string) => {
    if (todayRecords.has(habitId)) {
      removeToday(habitId);
    } else {
      upsertToday(habitId, 1);
    }
  };

  const handleCountChange = (habitId: string, val: number | null) => {
    const v = val ?? 0;
    if (v === 0 && todayRecords.has(habitId)) {
      removeToday(habitId);
    } else {
      upsertToday(habitId, v);
    }
  };

  const grouped = new Map<string, Habit[]>();
  activeHabits.forEach((h) => {
    const list = grouped.get(h.categoryId) ?? [];
    list.push(h);
    grouped.set(h.categoryId, list);
  });
  const sortedCategories = categories.filter((c) => grouped.has(c.id));

  return (
    <div style={{ maxWidth: 860, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={3} style={{ marginBottom: 4 }}>
          {todayStr} · 今日打卡
        </Title>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Progress
            percent={percent}
            strokeColor="var(--color-primary-500)"
            style={{ flex: 1, maxWidth: 300 }}
          />
          <Text>
            <Text strong style={{ fontSize: 20 }}>{done}</Text>
            <Text type="secondary"> / {total} 完成</Text>
          </Text>
          {percent === 100 && total > 0 && (
            <Tag color="success">全部完成！</Tag>
          )}
        </div>
      </div>

      {sortedCategories.map((cat) => {
        const list = grouped.get(cat.id) ?? [];
        return (
          <div key={cat.id} style={{ marginBottom: 20 }}>
            <div
              style={{
                fontSize: 14,
                fontWeight: 500,
                color: cat.color,
                marginBottom: 8,
                paddingLeft: 4,
              }}
            >
              {cat.icon} {cat.name}
            </div>
            <Row gutter={[12, 12]}>
              {list.map((habit) => (
                <Col span={12} key={habit.id}>
                  <HabitCheckCard
                    habit={habit}
                    todayRecord={todayRecords.get(habit.id)}
                    onToggleDaily={handleToggleDaily}
                    onToggleTimed={handleToggleTimed}
                    onCountChange={handleCountChange}
                  />
                </Col>
              ))}
            </Row>
          </div>
        );
      })}

      {activeHabits.length === 0 && (
        <Card>
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Text type="secondary" style={{ fontSize: 16 }}>
              还没有习惯，去 <Link to="/habits">创建</Link> 一个吧！
            </Text>
          </div>
        </Card>
      )}
    </div>
  );
}

function HabitCheckCard({
  habit,
  todayRecord,
  onToggleDaily,
  onToggleTimed,
  onCountChange,
}: {
  habit: Habit;
  todayRecord: { value: number } | undefined;
  onToggleDaily: (id: string) => void;
  onToggleTimed: (id: string) => void;
  onCountChange: (id: string, val: number | null) => void;
}) {
  const streak = useStreak(habit.id);
  const isCount = habit.mode === 'count';
  const countValue = todayRecord?.value ?? 0;
  const checked = todayRecord !== undefined;
  const targetMet = isCount && countValue >= habit.targetValue;
  const cardChecked = checked || targetMet;

  const targetTime = habit.reminderTimes[0] || '23:00';
  const now = new Date();
  const [th, tm] = targetTime.split(':').map(Number);
  const targetMinutes = th * 60 + tm;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const canCheckIn = nowMinutes >= targetMinutes;

  const displayStreak = streak.current + (cardChecked ? 1 : 0);
  const displayLongest = Math.max(streak.longest, displayStreak);

  return (
    <Card
      size="small"
      hoverable
      style={{
        borderColor: cardChecked ? 'var(--color-success-500)' : undefined,
        background: cardChecked ? 'var(--color-primary-50)' : '#fff',
        transition: 'var(--transition-fast)',
      }}
      bodyStyle={{ padding: '12px 16px' }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text
            strong
            style={{
              fontSize: 15,
              textDecoration: cardChecked ? 'line-through' : 'none',
              opacity: cardChecked ? 0.6 : 1,
              display: 'block',
              marginBottom: 6,
            }}
          >
            {habit.name}
          </Text>

          <Space size={4} wrap>
            <Tag style={{ fontSize: 11, lineHeight: '18px' }}>
              {habit.mode === 'daily'
                ? '每日'
                : habit.mode === 'count'
                  ? `目标 ${habit.targetValue}${habit.unit}`
                  : `${targetTime} 前`}
            </Tag>
            <Tooltip title="连续打卡天数">
              <Tag icon={<FireFilled />} color="orange" style={{ fontSize: 11 }}>
                {displayStreak} 天
              </Tag>
            </Tooltip>
            {displayLongest > 0 && (
              <Tooltip title="历史最长">
                <Tag icon={<TrophyFilled />} color="gold" style={{ fontSize: 11 }}>
                  {displayLongest} 天
                </Tag>
              </Tooltip>
            )}
          </Space>
        </div>

        <div style={{ marginLeft: 12, flexShrink: 0 }}>
          {habit.mode === 'daily' && (
            <Checkbox
              checked={checked}
              onChange={() => onToggleDaily(habit.id)}
            />
          )}

          {isCount && (
            <InputNumber
              size="small"
              min={0}
              max={999}
              value={countValue}
              onChange={(v) => onCountChange(habit.id, v)}
              style={{ width: 100 }}
              addonAfter={
                <span style={{ fontSize: 11 }}>{habit.unit}</span>
              }
            />
          )}

          {habit.mode === 'timed' && (
            <Tooltip title={!canCheckIn ? `需等到 ${targetTime} 后才能打卡` : undefined}>
              {cardChecked ? (
                <Button size="small" onClick={() => onToggleTimed(habit.id)}>
                  取消
                </Button>
              ) : (
                <Button
                  size="small"
                  type="primary"
                  disabled={!canCheckIn}
                  onClick={() => onToggleTimed(habit.id)}
                >
                  标记完成
                </Button>
              )}
            </Tooltip>
          )}
        </div>
      </div>

      {isCount && (
        <Progress
          percent={Math.min(100, Math.round((countValue / habit.targetValue) * 100))}
          size="small"
          strokeColor={
            countValue >= habit.targetValue
              ? 'var(--color-success-500)'
              : 'var(--color-primary-300)'
          }
          style={{ marginTop: 8 }}
        />
      )}
    </Card>
  );
}
