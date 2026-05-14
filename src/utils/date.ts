export function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function getWeekRange(date: Date): { start: string; end: string } {
  const d = new Date(date);
  const day = d.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + mondayOffset);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return { start: formatDate(monday), end: formatDate(sunday) };
}

export function getMonthRange(date: Date): { start: string; end: string } {
  const start = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`;
  return { start, end: formatDate(date) };
}
