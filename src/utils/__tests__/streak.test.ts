import { describe, it, expect } from 'vitest';
import { computeStreak } from '../streak';

describe('computeStreak', () => {
  it('空记录返回 0', () => {
    expect(computeStreak([], '2026-05-14')).toEqual({ current: 0, longest: 0 });
  });

  it('今天打卡了应该返回 current = 1', () => {
    expect(computeStreak(['2026-05-14'], '2026-05-14')).toEqual({
      current: 1,
      longest: 1,
    });
  });

  it('昨天打卡，今天没打，current = 1（截至昨天）', () => {
    expect(computeStreak(['2026-05-13'], '2026-05-14')).toEqual({
      current: 1,
      longest: 1,
    });
  });

  it('连续 3 天打卡', () => {
    expect(
      computeStreak(['2026-05-12', '2026-05-13', '2026-05-14'], '2026-05-14'),
    ).toEqual({ current: 3, longest: 3 });
  });

  it('中间断了一天，current 从断点重新算', () => {
    const dates = ['2026-05-10', '2026-05-11', '2026-05-13', '2026-05-14'];
    expect(computeStreak(dates, '2026-05-14')).toEqual({
      current: 2,
      longest: 2,
    });
  });

  it('历史最长 > 当前连续', () => {
    // 连续 5 天 → 断 1 天 → 连续 2 天
    const dates = ['2026-05-08', '2026-05-09', '2026-05-10', '2026-05-11', '2026-05-12', '2026-05-14', '2026-05-15'];
    // today = 2026-05-15, current = 2 (14,15), longest = 5
    expect(computeStreak(dates, '2026-05-15')).toEqual({
      current: 2,
      longest: 5,
    });
  });

  it('日期乱序输入仍然正确计算', () => {
    const dates = ['2026-05-14', '2026-05-12', '2026-05-13'];
    expect(computeStreak(dates, '2026-05-14')).toEqual({
      current: 3,
      longest: 3,
    });
  });

  it('未来日期不算 streak', () => {
    expect(computeStreak(['2026-05-15'], '2026-05-14')).toEqual({
      current: 0,
      longest: 0,
    });
  });
});
