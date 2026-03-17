import { Injectable } from '@nestjs/common';

@Injectable()
export class DashboardHelperService {
  convertToDateRange(fromDateStr: string, toDateStr: string) {
    const fromDate = this.startOfDay(new Date(fromDateStr));
    const toDate = this.endOfDay(new Date(toDateStr));
    return { fromDate, toDate };
  }

  listMonthKeysInRange(from: Date, to: Date) {
    const keys: string[] = [];
    const cursor = new Date(from.getFullYear(), from.getMonth(), 1);
    const end = new Date(to.getFullYear(), to.getMonth(), 1);

    while (cursor <= end) {
      keys.push(this.toMonthKey(cursor));
      cursor.setMonth(cursor.getMonth() + 1);
    }
    return keys;
  }

  toMonthKey(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }

  startOfWeek(date: Date) {
    const copy = this.startOfDay(date);
    const day = copy.getDay();
    const diffToMonday = (day + 6) % 7;
    copy.setDate(copy.getDate() - diffToMonday);
    return copy;
  }

  toWeekKey(date: Date) {
    const weekStart = this.startOfWeek(date);
    const year = weekStart.getFullYear();
    const month = String(weekStart.getMonth() + 1).padStart(2, '0');
    const day = String(weekStart.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  listWeekKeysInRange(from: Date, to: Date) {
    const keys: string[] = [];
    const cursor = this.startOfWeek(from);
    const end = this.startOfWeek(to);

    while (cursor <= end) {
      keys.push(this.toWeekKey(cursor));
      cursor.setDate(cursor.getDate() + 7);
    }
    return keys;
  }

  startOfDay(date: Date) {
    const copy = new Date(date);
    copy.setHours(0, 0, 0, 0);
    return copy;
  }

  endOfDay(date: Date) {
    const copy = new Date(date);
    copy.setHours(23, 59, 59, 999);
    return copy;
  }

  round(value: number) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }
}
