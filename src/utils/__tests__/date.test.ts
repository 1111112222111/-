import { describe, it, expect } from 'vitest';
import { formatDate, getWeekRange, getMonthRange } from '../date';

describe('date utils', () => {
  describe('formatDate', () => {
    it('应该格式化 Date 为 YYYY-MM-DD', () => {
      expect(formatDate(new Date('2026-05-14'))).toBe('2026-05-14');
    });
  });

  describe('getWeekRange', () => {
    it('应该返回周一和周日', () => {
      // 2026-05-14 是周四
      const { start, end } = getWeekRange(new Date('2026-05-14'));
      expect(start).toBe('2026-05-11');
      expect(end).toBe('2026-05-17');
    });
  });

  describe('getMonthRange', () => {
    it('应该返回月初和今天', () => {
      const { start, end } = getMonthRange(new Date('2026-05-14'));
      expect(start).toBe('2026-05-01');
      expect(end).toBe('2026-05-14');
    });
  });
});
