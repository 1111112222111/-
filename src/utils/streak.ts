/**
 * 计算连续打卡天数
 * @param dates 打卡日期列表，格式 "YYYY-MM-DD"
 * @param todayStr 参考日期（视为"今天"）
 */
export function computeStreak(
  dates: string[],
  todayStr: string,
): { current: number; longest: number } {
  const dateSet = new Set(dates);
  const today = new Date(todayStr);

  // 当前连续：从今天往前数，直到遇到断点
  let current = 0;
  for (let i = 0; i < 365; i++) {
    const d = new Date(today.getTime() - 86400000 * i);
    const ds = d.toISOString().slice(0, 10);
    if (dateSet.has(ds)) {
      current++;
    } else if (i === 0) {
      // 今天没打卡，从昨天继续检查
      continue;
    } else {
      break;
    }
  }

  // 历史最长：排序后扫描最长连续段（仅统计 todayStr 及之前）
  const todayMs = today.getTime();
  const sorted = [...dateSet]
    .filter((ds) => new Date(ds).getTime() <= todayMs)
    .sort();
  let longest = 0;
  let run = 0;
  let prevMs: number | null = null;

  for (const ds of sorted) {
    const ms = new Date(ds).getTime();
    if (prevMs !== null && ms - prevMs === 86400000) {
      run++;
    } else {
      run = 1;
    }
    longest = Math.max(longest, run);
    prevMs = ms;
  }

  return { current, longest };
}
