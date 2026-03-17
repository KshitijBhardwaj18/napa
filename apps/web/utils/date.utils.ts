import {
  endOfMonth,
  endOfWeek,
  endOfYear,
  isWithinInterval,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subMonths,
  subWeeks,
  subYears,
  format,
  isValid,
} from 'date-fns';
import { DateRange } from 'react-day-picker';

export const parseDateLocal = (date: Date | string): Date => {
  if (date instanceof Date) return date;
  // Extract the YYYY-MM-DD portion (handles both "2026-02-11" and "2026-02-11T00:00:00.000Z")
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  return new Date(date);
};

export const isLastWeek = (date: Date | string): boolean => {
  const lastWeekStart = startOfWeek(subWeeks(new Date(), 1), { weekStartsOn: 1 });
  const lastWeekEnd = endOfWeek(subWeeks(new Date(), 1), { weekStartsOn: 1 });

  return isWithinInterval(parseDateLocal(date), { start: lastWeekStart, end: lastWeekEnd });
};

export const isLastMonth = (date: Date | string): boolean => {
  const lastMonthStart = startOfMonth(subMonths(new Date(), 1));
  const lastMonthEnd = endOfMonth(subMonths(new Date(), 1));

  return isWithinInterval(parseDateLocal(date), { start: lastMonthStart, end: lastMonthEnd });
};

export const isLastYear = (date: Date | string): boolean => {
  const lastYearStart = startOfYear(subYears(new Date(), 1));
  const lastYearEnd = endOfYear(subYears(new Date(), 1));

  return isWithinInterval(parseDateLocal(date), { start: lastYearStart, end: lastYearEnd });
};

export const monthRange: DateRange = {
  from: startOfMonth(new Date()),
  to: endOfMonth(new Date()),
};

export const weekRange: DateRange = {
  from: startOfWeek(new Date()),
  to: endOfWeek(new Date()),
};

export const convertDateToReadable = (date: Date | string | null | undefined): string => {
  if (!date) return '-';
  const parsed = parseDateLocal(date);
  if (isValid(parsed)) {
    return format(parsed, 'd MMM yyyy');
  }
  return '-';
};

export const convertDateToYYYYMMDD = (date: Date | string | null | undefined): string | undefined => {
  if (!date) return undefined;
  const parsed = parseDateLocal(date);
  if (isValid(parsed)) {
    return format(parsed, 'yyyy-MM-dd');
  }
  return undefined;
};

export const convertDateToMMDDYYYY = (date: Date | string | null | undefined): string => {
  if (!date) return '-';
  const parsed = parseDateLocal(date);
  if (isValid(parsed)) {
    return format(parsed, 'MM/dd/yyyy');
  }
  return '-';
};
