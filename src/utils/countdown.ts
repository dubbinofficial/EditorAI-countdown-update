export interface CountdownState {
  years: number;
  months: number;
  days: number;
  minutes: number;
  seconds: number;
  isReached: boolean;
}

// Target date: Day 5, Month 6 (June), Year 2028 at 00:00:00 local time.
export const TARGET_DATE = new Date(2028, 5, 5, 0, 0, 0, 0);

const MS_PER_DAY = 86_400_000;

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function addCalendarMonths(base: Date, totalMonthsToAdd: number): Date {
  const startYear = base.getFullYear();
  const startMonth = base.getMonth();
  const startDay = base.getDate();

  const targetMonthTotal = startMonth + totalMonthsToAdd;
  const newYear = startYear + Math.floor(targetMonthTotal / 12);
  const newMonth = ((targetMonthTotal % 12) + 12) % 12;
  const maxDay = daysInMonth(newYear, newMonth);
  const clampedDay = Math.min(startDay, maxDay);

  return new Date(
    newYear,
    newMonth,
    clampedDay,
    base.getHours(),
    base.getMinutes(),
    base.getSeconds(),
    base.getMilliseconds(),
  );
}

export function calculateCountdown(now: Date, target: Date = TARGET_DATE): CountdownState {
  if (now.getTime() >= target.getTime()) {
    return {
      years: 0,
      months: 0,
      days: 0,
      minutes: 0,
      seconds: 0,
      isReached: true,
    };
  }

  // Anchor to the current whole second so minutes and seconds decrement cleanly
  // and reach 0 only when now reaches target.
  const nowSec = new Date(Math.floor(now.getTime() / 1000) * 1000);

  let totalMonths = 0;
  while (addCalendarMonths(nowSec, totalMonths + 12).getTime() <= target.getTime()) {
    totalMonths += 12;
  }

  while (addCalendarMonths(nowSec, totalMonths + 1).getTime() <= target.getTime()) {
    totalMonths += 1;
  }

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  const afterMonths = addCalendarMonths(nowSec, totalMonths);
  const remainingMs = Math.max(0, target.getTime() - afterMonths.getTime());

  const days = Math.floor(remainingMs / MS_PER_DAY);
  const minutes = Math.floor(remainingMs / 60_000) % 60;
  const seconds = Math.floor(remainingMs / 1000) % 60;

  return {
    years,
    months,
    days,
    minutes,
    seconds,
    isReached: false,
  };
}

export function formatCountdownUnit(value: number): string {
  return String(Math.max(0, value)).padStart(2, '0');
}
