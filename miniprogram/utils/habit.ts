export interface WeekDayStatus {
  key: string;
  label: string;
  checked: boolean;
  isToday: boolean;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKDAY_LABELS = ["一", "二", "三", "四", "五", "六", "日"];

export function localDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function atLocalNoon(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
}

function moveDate(date: Date, dayOffset: number): Date {
  return new Date(atLocalNoon(date).getTime() + dayOffset * DAY_MS);
}

export function buildWeekDays(checkedDates: string[], today = new Date()): WeekDayStatus[] {
  const checked = new Set(checkedDates);
  const mondayOffset = (today.getDay() + 6) % 7;
  const monday = moveDate(today, -mondayOffset);
  const todayKey = localDateKey(today);
  return WEEKDAY_LABELS.map((label, index) => {
    const date = moveDate(monday, index);
    const key = localDateKey(date);
    return { key, label, checked: checked.has(key), isToday: key === todayKey };
  });
}

export function countCurrentStreak(checkedDates: string[], today = new Date()): number {
  const checked = new Set(checkedDates);
  let cursor = atLocalNoon(today);
  if (!checked.has(localDateKey(cursor))) cursor = moveDate(cursor, -1);
  let count = 0;
  while (checked.has(localDateKey(cursor))) {
    count += 1;
    cursor = moveDate(cursor, -1);
  }
  return count;
}

export function nextReminderTimestamp(time: string, now = new Date()): number {
  const [hour, minute] = time.split(":").map(Number);
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0);
  if (next.getTime() <= now.getTime()) next.setDate(next.getDate() + 1);
  return Math.floor(next.getTime() / 1000);
}
