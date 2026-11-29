import { RevenueOrder, BusinessExpense, PersonalExpense } from '../types';
import { formatDateIndo } from './formatters';

export type ChartTimeRange = '1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL';
export type ChartAggregation = 'daily' | 'weekly' | 'monthly';

export interface ChartDataPoint {
  key: string;
  displayDate: string;
  periodLabel: string;
  revenue: number;
  cumulative: number;
  ordersCount: number;
}

export interface CashflowBarPoint {
  key: string;
  displayDate: string;
  periodLabel: string;
  income: number;
  expense: number;
  net: number;
  ordersCount: number;
  expensesCount: number;
}

export interface SparklinePoint {
  label: string;
  balance: number;
}

const MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

const MONTH_NAMES_FULL = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

/**
 * Format a Date object as local YYYY-MM-DD string
 */
export function toLocalISOString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Return Monday 00:00:00 for the week containing the given date
 */
export function getMondayOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Compute cutoff start date based on selected time range
 */
export function getRangeCutoffDate(timeRange: ChartTimeRange, refDate: Date = new Date()): Date | null {
  const today = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());

  switch (timeRange) {
    case '1W': {
      const d = new Date(today);
      d.setDate(d.getDate() - 6);
      return d;
    }
    case '1M': {
      const d = new Date(today);
      d.setDate(d.getDate() - 29);
      return d;
    }
    case '3M': {
      const d = new Date(today);
      d.setDate(d.getDate() - 89);
      return d;
    }
    case '6M': {
      const d = new Date(today);
      d.setDate(d.getDate() - 179);
      return d;
    }
    case '1Y': {
      const d = new Date(today);
      d.setDate(d.getDate() - 364);
      return d;
    }
    case 'ALL':
    default:
      return null;
  }
}

/**
 * Builds chronological revenue line chart points
 */
export function buildRevenueChartData(
  revenues: RevenueOrder[],
  timeRange: ChartTimeRange,
  aggregation: ChartAggregation,
  refDate: Date = new Date()
): ChartDataPoint[] {
  const today = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
  const cutoff = getRangeCutoffDate(timeRange, today);
  const cutoffStr = cutoff ? toLocalISOString(cutoff) : null;

  const filtered = revenues.filter((order) => {
    if (!order.date) return false;
    if (cutoffStr && order.date < cutoffStr) return false;
    return true;
  });

  if (revenues.length === 0) {
    return [];
  }

  if (aggregation === 'daily') {
    let start: Date;
    const end: Date = today;

    if (cutoff) {
      start = new Date(cutoff);
    } else {
      const dates = filtered.map((o) => o.date).sort();
      if (dates.length === 0) {
        start = new Date(today);
        start.setDate(start.getDate() - 29);
      } else {
        const [y, m, d] = dates[0].split('-').map(Number);
        start = new Date(y, m - 1, d);
      }
    }

    const map = new Map<string, { revenue: number; count: number }>();
    filtered.forEach((order) => {
      const curr = map.get(order.date) || { revenue: 0, count: 0 };
      curr.revenue += order.totalRevenue;
      curr.count += 1;
      map.set(order.date, curr);
    });

    const points: ChartDataPoint[] = [];
    let cumulative = 0;
    const current = new Date(start);
    const maxDays = 370;
    let dayCount = 0;

    while (current <= end && dayCount < maxDays) {
      const dateStr = toLocalISOString(current);
      const val = map.get(dateStr) || { revenue: 0, count: 0 };
      cumulative += val.revenue;

      const dayNum = String(current.getDate()).padStart(2, '0');
      const monthIdx = current.getMonth();
      const yr = current.getFullYear();

      points.push({
        key: dateStr,
        displayDate: `${dayNum} ${MONTH_NAMES_SHORT[monthIdx]}`,
        periodLabel: `${dayNum} ${MONTH_NAMES_FULL[monthIdx]} ${yr}`,
        revenue: val.revenue,
        cumulative,
        ordersCount: val.count,
      });

      current.setDate(current.getDate() + 1);
      dayCount++;
    }

    if (dayCount >= maxDays) {
      const sortedKeys = Array.from(map.keys()).sort();
      let cumAll = 0;
      return sortedKeys.map((dStr) => {
        const val = map.get(dStr)!;
        cumAll += val.revenue;
        return {
          key: dStr,
          displayDate: formatDateIndo(dStr),
          periodLabel: formatDateIndo(dStr),
          revenue: val.revenue,
          cumulative: cumAll,
          ordersCount: val.count,
        };
      });
    }

    return points;
  }

  if (aggregation === 'weekly') {
    let startMon: Date;
    const endMon = getMondayOfWeek(today);

    if (cutoff) {
      startMon = getMondayOfWeek(cutoff);
    } else {
      const dates = filtered.map((o) => o.date).sort();
      if (dates.length === 0) {
        startMon = new Date(endMon);
        startMon.setDate(startMon.getDate() - 7 * 11);
      } else {
        const [y, m, d] = dates[0].split('-').map(Number);
        startMon = getMondayOfWeek(new Date(y, m - 1, d));
      }
    }

    const map = new Map<string, { revenue: number; count: number }>();
    filtered.forEach((order) => {
      const [y, m, d] = order.date.split('-').map(Number);
      const orderMon = getMondayOfWeek(new Date(y, m - 1, d));
      const monKey = toLocalISOString(orderMon);
      const curr = map.get(monKey) || { revenue: 0, count: 0 };
      curr.revenue += order.totalRevenue;
      curr.count += 1;
      map.set(monKey, curr);
    });

    const points: ChartDataPoint[] = [];
    let cumulative = 0;
    const current = new Date(startMon);
    let weekCount = 0;

    while (current <= endMon && weekCount < 104) {
      const monStr = toLocalISOString(current);
      const sun = new Date(current);
      sun.setDate(sun.getDate() + 6);

      const val = map.get(monStr) || { revenue: 0, count: 0 };
      cumulative += val.revenue;

      const monDay = current.getDate();
      const monMonth = MONTH_NAMES_SHORT[current.getMonth()];
      const sunDay = sun.getDate();
      const sunMonth = MONTH_NAMES_SHORT[sun.getMonth()];

      points.push({
        key: monStr,
        displayDate: `${monDay} ${monMonth}`,
        periodLabel: `Minggu: ${monDay} ${monMonth} - ${sunDay} ${sunMonth} ${sun.getFullYear()}`,
        revenue: val.revenue,
        cumulative,
        ordersCount: val.count,
      });

      current.setDate(current.getDate() + 7);
      weekCount++;
    }

    return points;
  }

  let startYear: number;
  let startMonth: number;
  const endYear = today.getFullYear();
  const endMonth = today.getMonth();

  if (cutoff) {
    startYear = cutoff.getFullYear();
    startMonth = cutoff.getMonth();
  } else {
    const dates = filtered.map((o) => o.date).sort();
    if (dates.length === 0) {
      startYear = endYear - 1;
      startMonth = endMonth;
    } else {
      const [y, m] = dates[0].split('-').map(Number);
      startYear = y;
      startMonth = m - 1;
    }
  }

  const map = new Map<string, { revenue: number; count: number }>();
  filtered.forEach((order) => {
    const monthKey = order.date.substring(0, 7);
    const curr = map.get(monthKey) || { revenue: 0, count: 0 };
    curr.revenue += order.totalRevenue;
    curr.count += 1;
    map.set(monthKey, curr);
  });

  const points: ChartDataPoint[] = [];
  let cumulative = 0;
  let y = startYear;
  let m = startMonth;

  while (y < endYear || (y === endYear && m <= endMonth)) {
    const monthKey = `${y}-${String(m + 1).padStart(2, '0')}`;
    const val = map.get(monthKey) || { revenue: 0, count: 0 };
    cumulative += val.revenue;

    points.push({
      key: monthKey,
      displayDate: `${MONTH_NAMES_SHORT[m]} ${String(y).slice(-2)}`,
      periodLabel: `${MONTH_NAMES_FULL[m]} ${y}`,
      revenue: val.revenue,
      cumulative,
      ordersCount: val.count,
    });

    m++;
    if (m > 11) {
      m = 0;
      y++;
    }
  }

  return points;
}

/**
 * Builds dual-tone Cashflow Bar Chart data (Income vs Total Expenses) for Card 4
 */
export function buildCashflowChartData(
  revenues: RevenueOrder[],
  businessExpenses: BusinessExpense[],
  personalExpenses: PersonalExpense[],
  timeRange: ChartTimeRange,
  aggregation: ChartAggregation,
  refDate: Date = new Date()
): CashflowBarPoint[] {
  const allDates = [
    ...revenues.map((r) => r.date),
    ...businessExpenses.map((b) => b.date),
    ...personalExpenses.map((p) => p.date),
  ]
    .filter(Boolean)
    .sort();

  if (allDates.length === 0) return [];

  const latestDataDateStr = allDates[allDates.length - 1];
  const todayStr = toLocalISOString(refDate);
  // Use the latest activity date when all records are historical, otherwise today
  const anchorStr = latestDataDateStr > todayStr ? latestDataDateStr : todayStr;
  const [ay, am, ad] = anchorStr.split('-').map(Number);
  const anchorDate = new Date(ay, am - 1, ad);

  const cutoff = getRangeCutoffDate(timeRange, anchorDate);
  const cutoffStr = cutoff ? toLocalISOString(cutoff) : null;

  const filtRev = revenues.filter((r) => r.date && (!cutoffStr || r.date >= cutoffStr));
  const filtBiz = businessExpenses.filter((b) => b.date && (!cutoffStr || b.date >= cutoffStr));
  const filtPrs = personalExpenses.filter((p) => p.date && (!cutoffStr || p.date >= cutoffStr));

  const getBucketKeyAndLabels = (dateStr: string) => {
    if (aggregation === 'monthly') {
      const [yr, mo] = dateStr.split('-').map(Number);
      const key = `${yr}-${String(mo).padStart(2, '0')}`;
      return {
        key,
        displayDate: `${MONTH_NAMES_SHORT[mo - 1]} ${String(yr).slice(-2)}`,
        periodLabel: `${MONTH_NAMES_FULL[mo - 1]} ${yr}`,
      };
    }

    if (aggregation === 'weekly') {
      const [yr, mo, dy] = dateStr.split('-').map(Number);
      const mon = getMondayOfWeek(new Date(yr, mo - 1, dy));
      const sun = new Date(mon);
      sun.setDate(sun.getDate() + 6);
      const key = toLocalISOString(mon);
      return {
        key,
        displayDate: `${mon.getDate()} ${MONTH_NAMES_SHORT[mon.getMonth()]}`,
        periodLabel: `${mon.getDate()} ${MONTH_NAMES_SHORT[mon.getMonth()]} - ${sun.getDate()} ${MONTH_NAMES_SHORT[sun.getMonth()]} ${sun.getFullYear()}`,
      };
    }

    const [yr, mo, dy] = dateStr.split('-').map(Number);
    const paddedDy = String(dy).padStart(2, '0');
    return {
      key: dateStr,
      displayDate: `${paddedDy} ${MONTH_NAMES_SHORT[mo - 1]}`,
      periodLabel: `${paddedDy} ${MONTH_NAMES_FULL[mo - 1]} ${yr}`,
    };
  };

  const buckets = new Map<string, CashflowBarPoint>();

  const ensureBucket = (dateStr: string) => {
    const meta = getBucketKeyAndLabels(dateStr);
    const existing = buckets.get(meta.key);
    if (existing) return existing;
    const created: CashflowBarPoint = {
      key: meta.key,
      displayDate: meta.displayDate,
      periodLabel: meta.periodLabel,
      income: 0,
      expense: 0,
      net: 0,
      ordersCount: 0,
      expensesCount: 0,
    };
    buckets.set(meta.key, created);
    return created;
  };

  // Seed continuous buckets if range is bounded & manageable
  if (timeRange === 'ALL' && aggregation === 'daily' && allDates.length > 0) {
    const [sy, sm, sd] = allDates[0].split('-').map(Number);
    const start = new Date(sy, sm - 1, sd);
    const diffDays = Math.round((anchorDate.getTime() - start.getTime()) / 86400000);
    if (diffDays <= 45) {
      const cur = new Date(start);
      while (cur <= anchorDate) {
        ensureBucket(toLocalISOString(cur));
        cur.setDate(cur.getDate() + 1);
      }
    }
  }

  filtRev.forEach((r) => {
    const b = ensureBucket(r.date);
    b.income += Number(r.totalRevenue) || 0;
    b.ordersCount += 1;
  });

  [...filtBiz, ...filtPrs].forEach((e) => {
    const b = ensureBucket(e.date);
    b.expense += Number(e.amount) || 0;
    b.expensesCount += 1;
  });

  return Array.from(buckets.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((b) => ({
      ...b,
      net: b.income - b.expense,
    }));
}

/**
 * Builds running net balance sparkline points for Card 1
 */
export function buildBalanceSparkline(
  revenues: RevenueOrder[],
  businessExpenses: BusinessExpense[],
  personalExpenses: PersonalExpense[]
): SparklinePoint[] {
  const dailyMap = new Map<string, number>();

  revenues.forEach((r) => {
    const netIn = Number(r.netProfit) || 0;
    dailyMap.set(r.date, (dailyMap.get(r.date) || 0) + netIn);
  });

  businessExpenses.forEach((b) => {
    dailyMap.set(b.date, (dailyMap.get(b.date) || 0) - (Number(b.amount) || 0));
  });

  personalExpenses.forEach((p) => {
    dailyMap.set(p.date, (dailyMap.get(p.date) || 0) - (Number(p.amount) || 0));
  });

  const sortedDates = Array.from(dailyMap.keys()).sort();
  if (sortedDates.length === 0) {
    return [
      { label: 'Awal', balance: 0 },
      { label: 'Kini', balance: 0 },
    ];
  }

  let running = 0;
  return sortedDates.map((d) => {
    running += dailyMap.get(d) || 0;
    return {
      label: formatDateIndo(d),
      balance: running,
    };
  });
}
