import { RevenueOrder, BusinessExpense, PersonalExpense, FinancialSummary, ServiceCatalogItem } from '../types';

export const HPP_RATE_PER_SHOE = 5000;

export const STANDARD_SERVICES: ServiceCatalogItem[] = [
  {
    id: 'sig-deep-care',
    name: 'Signature Deep Care',
    basePrice: 35000,
    description: 'Deep exterior, interior, insole, midsole & lace wash with antibacterial mist',
  },
  {
    id: 'delicate-suede',
    name: 'Delicate Suede Care',
    basePrice: 50000,
    description: 'Dry brush, suede shampoo, nap reset, and hydrophobic protector spray',
  },
  {
    id: 'fast-clean',
    name: 'Fast Cleaning',
    basePrice: 25000,
    description: 'Upper & midsole quick touchup for active daily rotations',
  },
  {
    id: 'leather-treatment',
    name: 'Leather Treatment & Conditioning',
    basePrice: 45000,
    description: 'Natural mink oil, leather balm nourishment, buffing & edge dressing',
  },
  {
    id: 'unyellowing',
    name: 'Unyellowing Treatment',
    basePrice: 55000,
    description: 'Midsole deoxidation and UV chamber whitening treatment',
  },
  {
    id: 'repaint-restoration',
    name: 'Repaint & Color Restoration',
    basePrice: 80000,
    description: 'Custom acrylic leather color match, primer, and sealant coat',
  },
  {
    id: 'full-restoration',
    name: 'Full Restoration Atelier',
    basePrice: 135000,
    description: 'Full teardown clean, sole regluing with Barge cement, and touchup',
  },
  {
    id: 'custom-service',
    name: 'Custom Atelier Service',
    basePrice: 50000,
    description: 'Bespoke tailoring, sole swap, or specialized customer request',
  },
];

/**
 * Calculates final Total Revenue based on:
 * Total Revenue = (Base Price * Qty) - Discount Amount
 */
export function calculateRevenueTotal(basePrice: number, qty: number, discountAmount: number): number {
  const subtotal = Math.max(0, basePrice) * Math.max(1, qty);
  const discount = Math.max(0, discountAmount || 0);
  return Math.max(0, subtotal - discount);
}

export function calculateOrderMetrics(qty: number, totalRevenue: number) {
  const modalHpp = Math.max(0, qty * HPP_RATE_PER_SHOE);
  const netProfit = totalRevenue - modalHpp;
  const businessFund = Math.round(netProfit / 2);
  const personalFund = netProfit - businessFund; // guarantees exact sum
  return {
    modalHpp,
    netProfit,
    businessFund,
    personalFund,
  };
}

/**
 * Formats any number globally using the Indonesian standard currency format,
 * utilizing a dot (.) as the thousands separator (e.g. 41126 -> "41.126" or "Rp 41.126").
 * Strictly avoids rounding up or down so exact integer values are accurately preserved.
 */
export function formatRupiah(amount: number | string | null | undefined, withPrefix = true): string {
  if (amount === null || amount === undefined || amount === '') {
    return withPrefix ? 'Rp 0' : '0';
  }

  const num = typeof amount === 'string' ? parseFloat(amount.replace(/[^0-9.-]/g, '')) : amount;
  if (isNaN(num)) {
    return withPrefix ? 'Rp 0' : '0';
  }

  const isNegative = num < 0;
  const absNum = Math.abs(num);

  // Split integer and decimal if any, avoiding floating point rounding on integer parts
  const strVal = absNum.toString();
  const [rawInteger, decimal] = strVal.split('.');

  // Insert dots (.) as standard Indonesian thousands separator
  const formattedInteger = rawInteger.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  // If there's a decimal component, use standard Indonesian comma (,)
  const formattedNumber = decimal ? `${formattedInteger},${decimal}` : formattedInteger;

  const prefixStr = withPrefix ? 'Rp ' : '';
  return `${isNegative ? '-' : ''}${prefixStr}${formattedNumber}`;
}

/**
 * Format currency without forced abbreviation rounding so all UI displays
 * adhere strictly to exact Indonesian currency representation.
 */
export function formatCompactRupiah(amount: number): string {
  return formatRupiah(amount, true);
}

export function formatDateIndo(dateStr: string): string {
  if (!dateStr) return '-';
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parts[0];
      const monthIndex = parseInt(parts[1], 10) - 1;
      const day = String(parseInt(parts[2], 10)).padStart(2, '0');
      const monthNames = [
        'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
        'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
      ];
      return `${day} ${monthNames[monthIndex] || ''} ${year}`;
    }
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

export function computeFinancialSummary(
  revenues: RevenueOrder[],
  businessExpenses: BusinessExpense[],
  personalExpenses: PersonalExpense[]
): FinancialSummary {
  const totalGrossRevenue = revenues.reduce((acc, r) => acc + (Number(r.totalRevenue) || 0), 0);
  const totalModalHpp = revenues.reduce((acc, r) => {
    const q = Math.max(0, Number(r.qty) || Number((r as any).numberOfShoes) || 0);
    const hpp = typeof r.modalHpp === 'number' && !isNaN(r.modalHpp) ? r.modalHpp : (q * HPP_RATE_PER_SHOE);
    return acc + hpp;
  }, 0);
  const totalNetProfit = revenues.reduce((acc, r) => {
    const rev = Number(r.totalRevenue) || 0;
    const q = Math.max(0, Number(r.qty) || Number((r as any).numberOfShoes) || 0);
    const hpp = typeof r.modalHpp === 'number' && !isNaN(r.modalHpp) ? r.modalHpp : (q * HPP_RATE_PER_SHOE);
    const net = typeof r.netProfit === 'number' && !isNaN(r.netProfit) ? r.netProfit : (rev - hpp);
    return acc + net;
  }, 0);
  const totalBusinessFundEarned = revenues.reduce((acc, r) => {
    const rev = Number(r.totalRevenue) || 0;
    const q = Math.max(0, Number(r.qty) || Number((r as any).numberOfShoes) || 0);
    const hpp = typeof r.modalHpp === 'number' && !isNaN(r.modalHpp) ? r.modalHpp : (q * HPP_RATE_PER_SHOE);
    const net = typeof r.netProfit === 'number' && !isNaN(r.netProfit) ? r.netProfit : (rev - hpp);
    const bFund = typeof r.businessFund === 'number' && !isNaN(r.businessFund) ? r.businessFund : Math.round(net / 2);
    return acc + bFund;
  }, 0);
  const totalPersonalFundEarned = revenues.reduce((acc, r) => {
    const rev = Number(r.totalRevenue) || 0;
    const q = Math.max(0, Number(r.qty) || Number((r as any).numberOfShoes) || 0);
    const hpp = typeof r.modalHpp === 'number' && !isNaN(r.modalHpp) ? r.modalHpp : (q * HPP_RATE_PER_SHOE);
    const net = typeof r.netProfit === 'number' && !isNaN(r.netProfit) ? r.netProfit : (rev - hpp);
    const bFund = typeof r.businessFund === 'number' && !isNaN(r.businessFund) ? r.businessFund : Math.round(net / 2);
    const pFund = typeof r.personalFund === 'number' && !isNaN(r.personalFund) ? r.personalFund : (net - bFund);
    return acc + pFund;
  }, 0);
  const totalShoesRestored = revenues.reduce((acc, r) => acc + (Number(r.qty) || Number((r as any).numberOfShoes) || 0), 0);

  const totalBusinessExpenses = businessExpenses.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
  const totalPersonalExpenses = personalExpenses.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);

  // Core Formulas as mandated:
  // Card 1: Active Business Fund Balance (Sum of all Business Fund from Table 1 MINUS sum of Table 2)
  const activeBusinessFundBalance = totalBusinessFundEarned - totalBusinessExpenses;

  // Card 2: Active Personal Fund Balance (Sum of all Personal Fund from Table 1 MINUS sum of Table 3)
  const activePersonalFundBalance = totalPersonalFundEarned - totalPersonalExpenses;

  // Card 3: Available Modal HPP (Sum of all Modal HPP from Table 1. This is restricted money for supplies)
  const availableModalHpp = totalModalHpp;

  return {
    activeBusinessFundBalance,
    activePersonalFundBalance,
    availableModalHpp,
    totalGrossRevenue,
    totalNetProfit,
    totalBusinessExpenses,
    totalPersonalExpenses,
    totalShoesRestored,
  };
}
