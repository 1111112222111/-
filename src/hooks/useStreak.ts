import { useState, useEffect } from 'react';
import { useCheckInStore } from '../stores/checkInStore';
import { computeStreak } from '../utils/streak';
import { formatDate } from '../utils/date';

export function useStreak(habitId: string) {
  const [streak, setStreak] = useState({ current: 0, longest: 0 });
  const todayRecords = useCheckInStore((s) => s.todayRecords);
  const loadHistory = useCheckInStore((s) => s.loadHistory);

  useEffect(() => {
    let cancelled = false;
    loadHistory(habitId).then((records) => {
      if (cancelled) return;
      const today = formatDate(new Date());
      const historicalDates = records.map((r) => r.date);
      // 如果今日有打卡记录，包含在内
      const todayRecord = todayRecords.get(habitId);
      const allDates = todayRecord
        ? [...new Set([...historicalDates, today])]
        : historicalDates;
      setStreak(computeStreak(allDates, today));
    });
    return () => { cancelled = true; };
  }, [habitId, todayRecords, loadHistory]);

  return streak;
}
