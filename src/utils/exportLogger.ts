import * as XLSX from 'xlsx';
import {
  RevenueOrder,
  BusinessExpense,
  PersonalExpense,
  UserRole,
  LocalBackupPayload,
  PaymentMethod,
  PaymentStatus,
  ExpenseCategory,
} from '../types';
import { computeFinancialSummary, calculateOrderMetrics, calculateRevenueTotal } from './formatters';

export type DateFilterPreset = 'today' | 'yesterday' | 'last7days' | 'this_month' | 'all' | 'custom';

export interface ExportFilterOptions {
  preset: DateFilterPreset;
  startDate?: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
}

export interface ExportCategoriesSelection {
  revenueOrders: boolean;
  businessExpenses: boolean;
  personalExpenses: boolean;
}

export interface ParsedImportPreview {
  payload: LocalBackupPayload;
  fileName: string;
  fileSizeBytes: number;
  fileFormat: 'json' | 'xlsx' | 'csv';
  counts: {
    orders: number;
    biz: number;
    prs: number;
    staff: number;
    targets: number;
  };
  warnings: string[];
}

/**
 * Filter items by date string (YYYY-MM-DD)
 */
export function filterByDateRange<T extends { date: string }>(
  items: T[],
  options: ExportFilterOptions
): T[] {
  const today = new Date().toISOString().split('T')[0];

  switch (options.preset) {
    case 'today':
      return items.filter((item) => item.date === today);

    case 'yesterday': {
      const d = new Date();
      d.setDate(d.getDate() - 1);
      const yesterday = d.toISOString().split('T')[0];
      return items.filter((item) => item.date === yesterday);
    }

    case 'last7days': {
      const d = new Date();
      d.setDate(d.getDate() - 6);
      const start = d.toISOString().split('T')[0];
      return items.filter((item) => item.date >= start && item.date <= today);
    }

    case 'this_month': {
      const currentMonthPrefix = today.slice(0, 7);
      return items.filter((item) => item.date.startsWith(currentMonthPrefix));
    }

    case 'custom': {
      const start = options.startDate || '1970-01-01';
      const end = options.endDate || '2099-12-31';
      return items.filter((item) => item.date >= start && item.date <= end);
    }

    case 'all':
    default:
      return [...items];
  }
}

/**
 * Export data to Excel (.xlsx), CSV (.csv), or JSON (.json) based on user role and categories
 */
export function generateDailyLogExport({
  role,
  format,
  options,
  revenues,
  businessExpenses,
  personalExpenses,
  categories,
}: {
  role: UserRole;
  format: 'xlsx' | 'csv' | 'json';
  options: ExportFilterOptions;
  revenues: RevenueOrder[];
  businessExpenses: BusinessExpense[];
  personalExpenses: PersonalExpense[];
  categories?: ExportCategoriesSelection;
}) {
  const filteredRevenues = filterByDateRange(revenues, options);
  const filteredBizExpenses = filterByDateRange(businessExpenses, options);
  const filteredPrsExpenses = filterByDateRange(personalExpenses, options);

  const dateSuffix =
    options.preset === 'today'
      ? new Date().toISOString().split('T')[0]
      : `${options.preset}-${new Date().toISOString().split('T')[0]}`;

  if (format === 'json') {
    const activeCats: ExportCategoriesSelection =
      role === 'staff'
        ? { revenueOrders: true, businessExpenses: false, personalExpenses: false }
        : categories || { revenueOrders: true, businessExpenses: true, personalExpenses: true };

    const jsonPayload =
      role === 'staff'
        ? {
            exportedAt: new Date().toISOString(),
            scope: 'staff_orders_only',
            orders: filteredRevenues.map((o) => ({
              id: o.id,
              date: o.date,
              clientName: o.clientName,
              serviceType: o.serviceType || 'Signature Deep Care',
              basePrice: o.basePrice ?? 35000,
              discountAmount: o.discountAmount ?? 0,
              qty: o.qty,
              totalRevenue: o.totalRevenue,
              paymentMethod: o.paymentMethod,
              paymentStatus: o.paymentStatus,
              serviceNotes: o.serviceNotes || '',
            })),
          }
        : {
            exportedAt: new Date().toISOString(),
            scope: 'owner_filtered_ledger',
            summary: computeFinancialSummary(
              activeCats.revenueOrders ? filteredRevenues : [],
              activeCats.businessExpenses ? filteredBizExpenses : [],
              activeCats.personalExpenses ? filteredPrsExpenses : []
            ),
            orders: activeCats.revenueOrders ? filteredRevenues : [],
            businessExpenses: activeCats.businessExpenses ? filteredBizExpenses : [],
            personalExpenses: activeCats.personalExpenses ? filteredPrsExpenses : [],
          };

    downloadFile(
      JSON.stringify(jsonPayload, null, 2),
      `cashflow-markicu-${role}-${dateSuffix}.json`,
      'application/json;charset=utf-8;'
    );

    return {
      exportedOrders: activeCats.revenueOrders ? filteredRevenues.length : 0,
      exportedBizExp: activeCats.businessExpenses ? filteredBizExpenses.length : 0,
      exportedPrsExp: activeCats.personalExpenses ? filteredPrsExpenses.length : 0,
    };
  }

  const wb = XLSX.utils.book_new();

  if (role === 'staff') {
    const staffRows = filteredRevenues.map((order) => ({
      'Tanggal (Date)': order.date,
      'Order ID': order.id,
      'Nama Pelanggan (Client Name)': order.clientName,
      'Layanan (Service Type)': order.serviceType || 'Signature Deep Care',
      'Tarif Dasar (Base Price)':
        order.basePrice ??
        (order.qty > 0 ? (order.totalRevenue + (order.discountAmount || 0)) / order.qty : order.totalRevenue),
      'Diskon (Discount Rp)': order.discountAmount ?? 0,
      'Jumlah Sepatu (Qty)': order.qty,
      'Total Tarif (Total Rp)': order.totalRevenue,
      'Metode Pembayaran (Payment Method)': order.paymentMethod || 'Cash',
      'Status Pembayaran (Payment Status)': order.paymentStatus || 'Pending',
      'Catatan Layanan (Notes)': order.serviceNotes || '-',
    }));

    const dataToExport =
      staffRows.length > 0
        ? staffRows
        : [
            {
              'Tanggal (Date)': 'Tidak ada data',
              'Order ID': '-',
              'Nama Pelanggan (Client Name)': '-',
              'Layanan (Service Type)': '-',
              'Tarif Dasar (Base Price)': 0,
              'Diskon (Discount Rp)': 0,
              'Jumlah Sepatu (Qty)': 0,
              'Total Tarif (Total Rp)': 0,
              'Metode Pembayaran (Payment Method)': '-',
              'Status Pembayaran (Payment Status)': '-',
              'Catatan Layanan (Notes)': '-',
            },
          ];

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    ws['!cols'] = [
      { wch: 14 },
      { wch: 12 },
      { wch: 24 },
      { wch: 22 },
      { wch: 16 },
      { wch: 14 },
      { wch: 18 },
      { wch: 20 },
      { wch: 20 },
      { wch: 18 },
      { wch: 32 },
    ];

    if (format === 'csv') {
      const csvOutput = XLSX.utils.sheet_to_csv(ws);
      downloadFile(csvOutput, `cashflow-markicu-staff-orders-${dateSuffix}.csv`, 'text/csv;charset=utf-8;');
    } else {
      XLSX.utils.book_append_sheet(wb, ws, 'Revenue Orders Log');
      XLSX.writeFile(wb, `cashflow-markicu-staff-orders-${dateSuffix}.xlsx`);
    }

    return {
      exportedOrders: filteredRevenues.length,
      exportedBizExp: 0,
      exportedPrsExp: 0,
    };
  }

  const activeCategories: ExportCategoriesSelection = categories || {
    revenueOrders: true,
    businessExpenses: true,
    personalExpenses: true,
  };

  const summary = computeFinancialSummary(filteredRevenues, filteredBizExpenses, filteredPrsExpenses);

  const revenueRows = filteredRevenues.map((order) => ({
    'Tanggal (Date)': order.date,
    'Order ID': order.id,
    'Nama Pelanggan (Client Name)': order.clientName,
    'Layanan (Service Type)': order.serviceType || 'Signature Deep Care',
    'Tarif Dasar (Base Price)':
      order.basePrice ??
      (order.qty > 0 ? (order.totalRevenue + (order.discountAmount || 0)) / order.qty : order.totalRevenue),
    'Diskon (Discount Rp)': order.discountAmount ?? 0,
    'Jumlah Sepatu (Qty)': order.qty,
    'Total Pemasukan (Total Rp)': order.totalRevenue,
    'Metode Pembayaran (Payment Method)': order.paymentMethod || 'Cash',
    'Status Pembayaran (Payment Status)': order.paymentStatus || 'Pending',
    'Modal HPP (Qty x 5000)': order.modalHpp,
    'Net Profit (Rev - HPP)': order.netProfit,
    'Kas Markicu 50% (Business Fund)': order.businessFund,
    'Uang Jajan 50% (Personal Fund)': order.personalFund,
    'Catatan Layanan': order.serviceNotes || '-',
  }));

  const bizExpenseRows = filteredBizExpenses.map((exp) => ({
    'Tanggal (Date)': exp.date,
    'Expense ID': exp.id,
    'Deskripsi Pengeluaran (Description)': exp.itemDescription,
    'Kategori Biaya': exp.category,
    'Nominal Pengeluaran (Rp)': exp.amount,
    'Sumber Dana': 'Kas Markicu Bisnis (50%)',
  }));

  const prsExpenseRows = filteredPrsExpenses.map((exp) => ({
    'Tanggal (Date)': exp.date,
    'Expense ID': exp.id,
    'Deskripsi Penarikan / Pengeluaran': exp.itemDescription,
    'Nominal Jajan (Rp)': exp.amount,
    'Sumber Dana': 'Alokasi Uang Jajan Owner (50%)',
  }));

  const summaryRows = [
    { 'Parameter Finansial': 'Total Gross Revenue (Pemasukan Kotor)', 'Nilai (Rp)': summary.totalGrossRevenue, Keterangan: 'Akumulasi pemasukan kotor dari order pelanggan' },
    { 'Parameter Finansial': 'Total Modal HPP Operasional', 'Nilai (Rp)': summary.availableModalHpp, Keterangan: 'HPP Rp 5.000 per pasang sepatu (tersimpan aman)' },
    { 'Parameter Finansial': 'Total Net Profit (Laba Bersih)', 'Nilai (Rp)': summary.totalNetProfit, Keterangan: 'Gross Revenue dikurangi Modal HPP' },
    { 'Parameter Finansial': 'Alokasi Masuk Kas Markicu 50%', 'Nilai (Rp)': summary.totalNetProfit / 2, Keterangan: '50% laba bersih dialokasikan ke kas operasional bisnis' },
    { 'Parameter Finansial': 'Alokasi Masuk Uang Jajan 50%', 'Nilai (Rp)': summary.totalNetProfit / 2, Keterangan: '50% laba bersih dialokasikan ke uang jajan pemilik' },
    { 'Parameter Finansial': 'Total Pengeluaran Bisnis (Kas Keluar)', 'Nilai (Rp)': summary.totalBusinessExpenses, Keterangan: 'Pengeluaran bahan, sewa, operasional, & marketing' },
    { 'Parameter Finansial': 'Total Pengeluaran Pribadi (Jajan Keluar)', 'Nilai (Rp)': summary.totalPersonalExpenses, Keterangan: 'Penarikan uang jajan harian pemilik' },
    { 'Parameter Finansial': 'SISA SALDO KAS MARKICU AKTIF', 'Nilai (Rp)': summary.activeBusinessFundBalance, Keterangan: 'Saldo kas bisnis siap pakai di brankas/rekening' },
    { 'Parameter Finansial': 'SISA SALDO UANG JAJAN AKTIF', 'Nilai (Rp)': summary.activePersonalFundBalance, Keterangan: 'Sisa kuota uang jajan pemilik yang belum ditarik' },
    { 'Parameter Finansial': 'TOTAL SEPATU DIPROSES', 'Nilai (Rp)': summary.totalShoesRestored, Keterangan: 'Jumlah pasang sepatu berhasil dikerjakan' },
  ];

  if (format === 'csv') {
    const combinedCsvData: Record<string, unknown>[] = [];

    if (activeCategories.revenueOrders) {
      filteredRevenues.forEach((o) => {
        combinedCsvData.push({
          'Kategori Transaksi': 'REVENUE_ORDER (PEMASUKAN)',
          'Tanggal (Date)': o.date,
          'ID Transaksi': o.id,
          'Nama / Deskripsi': o.clientName,
          'Layanan / Kategori': o.serviceType || 'Signature Deep Care',
          'Jumlah Sepatu (Qty)': o.qty,
          'Nominal (Rp)': o.totalRevenue,
          'Modal HPP': o.modalHpp,
          'Net Profit': o.netProfit,
          'Kas Markicu (50%)': o.businessFund,
          'Uang Jajan (50%)': o.personalFund,
          'Metode / Sumber': o.paymentMethod || 'Cash',
          Catatan: o.serviceNotes || '-',
        });
      });
    }

    if (activeCategories.businessExpenses) {
      filteredBizExpenses.forEach((b) => {
        combinedCsvData.push({
          'Kategori Transaksi': 'BUSINESS_EXPENSE (PENGELUARAN BISNIS)',
          'Tanggal (Date)': b.date,
          'ID Transaksi': b.id,
          'Nama / Deskripsi': b.itemDescription,
          'Layanan / Kategori': b.category,
          'Jumlah Sepatu (Qty)': 0,
          'Nominal (Rp)': -b.amount,
          'Modal HPP': 0,
          'Net Profit': -b.amount,
          'Kas Markicu (50%)': -b.amount,
          'Uang Jajan (50%)': 0,
          'Metode / Sumber': 'Kas Markicu (50%)',
          Catatan: `Pengeluaran Bisnis: ${b.itemDescription}`,
        });
      });
    }

    if (activeCategories.personalExpenses) {
      filteredPrsExpenses.forEach((p) => {
        combinedCsvData.push({
          'Kategori Transaksi': 'PERSONAL_EXPENSE (UANG JAJAN)',
          'Tanggal (Date)': p.date,
          'ID Transaksi': p.id,
          'Nama / Deskripsi': p.itemDescription,
          'Layanan / Kategori': 'Uang Jajan Pribadi',
          'Jumlah Sepatu (Qty)': 0,
          'Nominal (Rp)': -p.amount,
          'Modal HPP': 0,
          'Net Profit': -p.amount,
          'Kas Markicu (50%)': 0,
          'Uang Jajan (50%)': -p.amount,
          'Metode / Sumber': 'Uang Jajan Owner (50%)',
          Catatan: `Penarikan Jajan: ${p.itemDescription}`,
        });
      });
    }

    const dataToExport =
      combinedCsvData.length > 0 ? combinedCsvData : [{ Keterangan: 'Tidak ada data untuk filter yang dipilih' }];
    const wsCombined = XLSX.utils.json_to_sheet(dataToExport);
    const csvOutput = XLSX.utils.sheet_to_csv(wsCombined);
    downloadFile(csvOutput, `cashflow-markicu-owner-comprehensive-${dateSuffix}.csv`, 'text/csv;charset=utf-8;');
  } else {
    let hasAtLeastOneSheet = false;

    if (activeCategories.revenueOrders) {
      const wsRev = XLSX.utils.json_to_sheet(
        revenueRows.length > 0 ? revenueRows : [{ Catatan: 'Tidak ada transaksi pemasukan pada periode ini' }]
      );
      wsRev['!cols'] = [
        { wch: 14 },
        { wch: 12 },
        { wch: 22 },
        { wch: 20 },
        { wch: 16 },
        { wch: 14 },
        { wch: 18 },
        { wch: 20 },
        { wch: 20 },
        { wch: 18 },
        { wch: 20 },
        { wch: 20 },
        { wch: 22 },
        { wch: 22 },
        { wch: 30 },
      ];
      XLSX.utils.book_append_sheet(wb, wsRev, '1. Revenue Orders');
      hasAtLeastOneSheet = true;
    }

    if (activeCategories.businessExpenses) {
      const wsBiz = XLSX.utils.json_to_sheet(
        bizExpenseRows.length > 0 ? bizExpenseRows : [{ Catatan: 'Tidak ada pengeluaran bisnis pada periode ini' }]
      );
      wsBiz['!cols'] = [{ wch: 14 }, { wch: 12 }, { wch: 32 }, { wch: 18 }, { wch: 22 }, { wch: 26 }];
      XLSX.utils.book_append_sheet(wb, wsBiz, '2. Pengeluaran Bisnis');
      hasAtLeastOneSheet = true;
    }

    if (activeCategories.personalExpenses) {
      const wsPrs = XLSX.utils.json_to_sheet(
        prsExpenseRows.length > 0 ? prsExpenseRows : [{ Catatan: 'Tidak ada penarikan uang jajan pada periode ini' }]
      );
      wsPrs['!cols'] = [{ wch: 14 }, { wch: 12 }, { wch: 32 }, { wch: 20 }, { wch: 28 }];
      XLSX.utils.book_append_sheet(wb, wsPrs, '3. Uang Jajan (Pribadi)');
      hasAtLeastOneSheet = true;
    }

    const wsSum = XLSX.utils.json_to_sheet(summaryRows);
    wsSum['!cols'] = [{ wch: 42 }, { wch: 22 }, { wch: 48 }];
    XLSX.utils.book_append_sheet(wb, wsSum, '4. Ringkasan Finansial');
    hasAtLeastOneSheet = true;

    if (!hasAtLeastOneSheet) {
      const wsEmpty = XLSX.utils.json_to_sheet([{ Pesan: 'Pilih setidaknya satu kategori data untuk diekspor' }]);
      XLSX.utils.book_append_sheet(wb, wsEmpty, 'Catatan Kosong');
    }

    XLSX.writeFile(wb, `cashflow-markicu-owner-comprehensive-${dateSuffix}.xlsx`);
  }

  return {
    exportedOrders: activeCategories.revenueOrders ? filteredRevenues.length : 0,
    exportedBizExp: activeCategories.businessExpenses ? filteredBizExpenses.length : 0,
    exportedPrsExp: activeCategories.personalExpenses ? filteredPrsExpenses.length : 0,
  };
}

/**
 * Download complete IndexedDB JSON backup
 */
export function downloadFullBackupJson(payload: LocalBackupPayload) {
  const dateStamp = new Date().toISOString().split('T')[0];
  downloadFile(
    JSON.stringify(payload, null, 2),
    `markicu-local-backup-${dateStamp}.json`,
    'application/json;charset=utf-8;'
  );
}

/**
 * Download a sample JSON import template for portfolio testing & recovery demos
 */
export function downloadSampleImportTemplate() {
  const today = new Date().toISOString().split('T')[0];
  const sampleOrder1Metrics = calculateOrderMetrics(2, 100000);
  const sampleOrder2Metrics = calculateOrderMetrics(1, 55000);

    const samplePayload: LocalBackupPayload = {
    app: 'Markicu Financial Terminal',
    version: 2,
    exportedAt: new Date().toISOString(),
    orders: [
      {
        id: 'MKC-TPL-001',
        date: today,
        clientName: 'Andi Wijaya (Contoh)',
        serviceType: 'Delicate Suede Care',
        basePrice: 50000,
        discountAmount: 0,
        qty: 2,
        totalRevenue: 100000,
        paymentMethod: 'QRIS',
        paymentStatus: 'Paid',
        serviceNotes: 'Contoh pesanan perawatan bahan suede',
        ...sampleOrder1Metrics,
      },
      {
        id: 'MKC-TPL-002',
        date: today,
        clientName: 'Sinta Dewi (Contoh)',
        serviceType: 'Unyellowing Treatment',
        basePrice: 55000,
        discountAmount: 0,
        qty: 1,
        totalRevenue: 55000,
        paymentMethod: 'Cash',
        paymentStatus: 'Pending',
        serviceNotes: 'Contoh pesanan pemutihan sol menguning',
        ...sampleOrder2Metrics,
      },
    ],
    kas_keluar: [
      {
        id: 'EXP-B-TPL-001',
        date: today,
        itemDescription: 'Contoh Isi Ulang Cairan Pembersih Suede',
        category: 'Chemicals',
        amount: 65000,
      },
    ],
    jajan_keluar: [
      {
        id: 'EXP-P-TPL-001',
        date: today,
        itemDescription: 'Contoh Kopi Workshop',
        amount: 25000,
      },
    ],
    staff_accounts: [],
    reserve_targets: [],
  };

  downloadFile(
    JSON.stringify(samplePayload, null, 2),
    'markicu-sample-import-template.json',
    'application/json;charset=utf-8;'
  );
}

/**
 * Parse and validate an uploaded JSON backup (supports v1 & v2)
 */
export function parseBackupJson(rawText: string): LocalBackupPayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('File JSON rusak atau format sintaks tidak valid.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Struktur JSON harus berupa objek backup Markicu yang valid.');
  }

  const obj = parsed as Record<string, unknown>;
  const rawOrders = Array.isArray(obj.orders)
    ? obj.orders
    : Array.isArray(obj.revenues)
    ? obj.revenues
    : null;

  const rawBiz = Array.isArray(obj.kas_keluar)
    ? obj.kas_keluar
    : Array.isArray(obj.businessExpenses)
    ? obj.businessExpenses
    : [];

  const rawPrs = Array.isArray(obj.jajan_keluar)
    ? obj.jajan_keluar
    : Array.isArray(obj.personalExpenses)
    ? obj.personalExpenses
    : [];

  if (!rawOrders) {
    throw new Error('File JSON tidak memiliki array "orders" atau "revenues" yang valid.');
  }

  const orders: RevenueOrder[] = rawOrders.map((item, idx) => {
    const r = item as Record<string, unknown>;
    if (!r || typeof r !== 'object' || !r.clientName || !r.date) {
      throw new Error(`Order pada baris #${idx + 1} tidak memiliki field wajib (date, clientName).`);
    }
    const qty = Math.max(1, Number(r.qty) || 1);
    const basePrice = typeof r.basePrice === 'number' ? r.basePrice : 35000;
    const discountAmount = typeof r.discountAmount === 'number' ? r.discountAmount : 0;
    const totalRevenue =
      typeof r.totalRevenue === 'number'
        ? r.totalRevenue
        : calculateRevenueTotal(basePrice, qty, discountAmount);
    const metrics = calculateOrderMetrics(qty, totalRevenue);

    return {
      id: String(r.id || `IMP-ORD-${Date.now()}-${idx}`),
      date: String(r.date),
      clientName: String(r.clientName),
      serviceType: String(r.serviceType || 'Signature Deep Care'),
      basePrice,
      discountAmount,
      qty,
      totalRevenue,
      paymentMethod: normalizePaymentMethod(String(r.paymentMethod || 'Cash')),
      paymentStatus: normalizePaymentStatus(String(r.paymentStatus || 'Pending')),
      serviceNotes: r.serviceNotes ? String(r.serviceNotes) : '',
      modalHpp: typeof r.modalHpp === 'number' ? r.modalHpp : metrics.modalHpp,
      netProfit: typeof r.netProfit === 'number' ? r.netProfit : metrics.netProfit,
      businessFund: typeof r.businessFund === 'number' ? r.businessFund : metrics.businessFund,
      personalFund: typeof r.personalFund === 'number' ? r.personalFund : metrics.personalFund,
    };
  });

  const kas_keluar: BusinessExpense[] = rawBiz.map((item, idx) => {
    const b = item as Record<string, unknown>;
    return {
      id: String(b.id || `IMP-BIZ-${Date.now()}-${idx}`),
      date: String(b.date || new Date().toISOString().split('T')[0]),
      itemDescription: String(b.itemDescription || 'Pengeluaran Bisnis Impor'),
      category: normalizeExpenseCategory(String(b.category || 'Misc')),
      amount: Math.max(0, Number(b.amount) || 0),
    };
  });

  const jajan_keluar: PersonalExpense[] = rawPrs.map((item, idx) => {
    const p = item as Record<string, unknown>;
    return {
      id: String(p.id || `IMP-PRS-${Date.now()}-${idx}`),
      date: String(p.date || new Date().toISOString().split('T')[0]),
      itemDescription: String(p.itemDescription || 'Pengeluaran Pribadi Impor'),
      amount: Math.max(0, Number(p.amount) || 0),
    };
  });

  return {
    app: 'Markicu Financial Terminal',
    version: Number(obj.version) || 2,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    orders,
    kas_keluar,
    jajan_keluar,
    staff_accounts: Array.isArray(obj.staff_accounts) ? obj.staff_accounts : [],
    reserve_targets: Array.isArray(obj.reserve_targets) ? obj.reserve_targets : [],
  };
}

function normalizePaymentMethod(raw: string): PaymentMethod {
  const lower = raw.toLowerCase();
  if (lower.includes('qris')) return 'QRIS';
  if (lower.includes('bank') || lower.includes('transfer')) return 'Bank Transfer';
  return 'Cash';
}

function normalizePaymentStatus(raw: string): PaymentStatus {
  return raw.toLowerCase().includes('paid') || raw.toLowerCase().includes('completed') ? 'Paid' : 'Pending';
}

function normalizeExpenseCategory(raw: string): ExpenseCategory {
  const lower = raw.toLowerCase();
  if (lower.includes('tool')) return 'Tools';
  if (lower.includes('chem')) return 'Chemicals';
  if (lower.includes('mark')) return 'Marketing';
  return 'Misc';
}

function parseNumericCell(val: unknown): number {
  if (typeof val === 'number' && !isNaN(val)) return Math.abs(Math.round(val));
  const cleaned = String(val ?? '').replace(/[^0-9-]/g, '');
  const parsed = parseInt(cleaned, 10);
  return isNaN(parsed) ? 0 : Math.abs(parsed);
}

function mapSpreadsheetOrderRow(row: Record<string, unknown>, idx: number): RevenueOrder | null {
  const date = String(row['Tanggal (Date)'] ?? row['date'] ?? row['Date'] ?? '').trim();
  const clientName = String(
    row['Nama Pelanggan (Client Name)'] ?? row['clientName'] ?? row['Client Name'] ?? row['Nama / Deskripsi'] ?? ''
  ).trim();

  if (
    !date ||
    !clientName ||
    date.toUpperCase().includes('TOTAL') ||
    date === 'No records' ||
    date === 'Tidak ada data'
  ) {
    return null;
  }

  const id = String(row['Order ID'] ?? row['ID Transaksi'] ?? row['id'] ?? `IMP-ORD-${Date.now()}-${idx}`).trim();
  const serviceType = String(
    row['Layanan (Service Type)'] ?? row['Layanan / Kategori'] ?? row['serviceType'] ?? 'Signature Deep Care'
  ).trim();
  const qty = Math.max(1, parseNumericCell(row['Jumlah Sepatu (Qty)'] ?? row['qty'] ?? 1) || 1);
  const basePrice = parseNumericCell(row['Tarif Dasar (Base Price)'] ?? row['basePrice'] ?? 35000) || 35000;
  const discountAmount = parseNumericCell(row['Diskon (Discount Rp)'] ?? row['discountAmount'] ?? 0);
  const rawTotal =
    row['Total Pemasukan (Total Rp)'] ??
    row['Total Tarif (Total Rp)'] ??
    row['Nominal (Rp)'] ??
    row['totalRevenue'];
  const totalRevenue =
    rawTotal !== undefined ? parseNumericCell(rawTotal) : calculateRevenueTotal(basePrice, qty, discountAmount);

  const paymentMethod = normalizePaymentMethod(
    String(row['Metode Pembayaran (Payment Method)'] ?? row['Metode / Sumber'] ?? row['paymentMethod'] ?? 'Cash')
  );
  const paymentStatus = normalizePaymentStatus(
    String(row['Status Pembayaran (Payment Status)'] ?? row['paymentStatus'] ?? 'Paid')
  );
  const serviceNotes = String(
    row['Catatan Layanan (Notes)'] ?? row['Catatan Layanan'] ?? row['Catatan'] ?? row['serviceNotes'] ?? ''
  ).trim();

  const metrics = calculateOrderMetrics(qty, totalRevenue);

  return {
    id,
    date,
    clientName,
    serviceType,
    basePrice,
    discountAmount,
    qty,
    totalRevenue,
    paymentMethod,
    paymentStatus,
    serviceNotes: serviceNotes === '-' ? '' : serviceNotes,
    ...metrics,
  };
}

/**
 * Parse and validate an uploaded .json, .xlsx, or .csv file prior to IndexedDB write
 */
export async function parseImportFile(file: File): Promise<ParsedImportPreview> {
  const fileName = file.name;
  const lowerName = fileName.toLowerCase();
  const fileSizeBytes = file.size;

  if (fileSizeBytes === 0) {
    throw new Error('File kosong (0 bytes). Pilih file backup yang valid.');
  }

  if (lowerName.endsWith('.json')) {
    const rawText = await file.text();
    const payload = parseBackupJson(rawText);
    return {
      payload,
      fileName,
      fileSizeBytes,
      fileFormat: 'json',
      counts: {
        orders: payload.orders.length,
        biz: payload.kas_keluar.length,
        prs: payload.jajan_keluar.length,
        staff: payload.staff_accounts.length,
        targets: payload.reserve_targets.length,
      },
      warnings: [],
    };
  }

  if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls') || lowerName.endsWith('.csv')) {
    const fileFormat: 'xlsx' | 'csv' = lowerName.endsWith('.csv') ? 'csv' : 'xlsx';
    const buffer = await file.arrayBuffer();
    let workbook: XLSX.WorkBook;
    try {
      workbook = XLSX.read(buffer, { type: 'array' });
    } catch {
      throw new Error(`Gagal membaca file ${fileFormat.toUpperCase()}. Pastikan file tidak rusak.`);
    }

    if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
      throw new Error('Spreadsheet tidak memiliki worksheet.');
    }

    const orders: RevenueOrder[] = [];
    const kas_keluar: BusinessExpense[] = [];
    const jajan_keluar: PersonalExpense[] = [];
    const warnings: string[] = [];

    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
      if (rows.length === 0) continue;

      const sampleKeys = Object.keys(rows[0]);
      const isCombinedCsv = sampleKeys.includes('Kategori Transaksi');

      if (isCombinedCsv) {
        rows.forEach((row, idx) => {
          const catTag = String(row['Kategori Transaksi'] || '').toUpperCase();
          if (catTag.includes('REVENUE_ORDER')) {
            const mapped = mapSpreadsheetOrderRow(row, idx);
            if (mapped) orders.push(mapped);
          } else if (catTag.includes('BUSINESS_EXPENSE')) {
            const date = String(row['Tanggal (Date)'] || '').trim();
            const desc = String(row['Nama / Deskripsi'] || '').trim();
            const amount = parseNumericCell(row['Nominal (Rp)']);
            if (date && desc && amount > 0) {
              kas_keluar.push({
                id: String(row['ID Transaksi'] || `IMP-BIZ-${Date.now()}-${idx}`).trim(),
                date,
                itemDescription: desc,
                category: normalizeExpenseCategory(String(row['Layanan / Kategori'] || 'Misc')),
                amount,
              });
            }
          } else if (catTag.includes('PERSONAL_EXPENSE')) {
            const date = String(row['Tanggal (Date)'] || '').trim();
            const desc = String(row['Nama / Deskripsi'] || '').trim();
            const amount = parseNumericCell(row['Nominal (Rp)']);
            if (date && desc && amount > 0) {
              jajan_keluar.push({
                id: String(row['ID Transaksi'] || `IMP-PRS-${Date.now()}-${idx}`).trim(),
                date,
                itemDescription: desc,
                amount,
              });
            }
          }
        });
      } else if (
        sheetName.toLowerCase().includes('pengeluaran bisnis') ||
        sampleKeys.includes('Kategori Biaya')
      ) {
        rows.forEach((row, idx) => {
          const date = String(row['Tanggal (Date)'] ?? row['date'] ?? '').trim();
          const desc = String(row['Deskripsi Pengeluaran (Description)'] ?? row['itemDescription'] ?? '').trim();
          const amount = parseNumericCell(row['Nominal Pengeluaran (Rp)'] ?? row['amount']);
          if (date && desc && amount > 0) {
            kas_keluar.push({
              id: String(row['Expense ID'] ?? row['id'] ?? `IMP-BIZ-${Date.now()}-${idx}`).trim(),
              date,
              itemDescription: desc,
              category: normalizeExpenseCategory(String(row['Kategori Biaya'] ?? row['category'] ?? 'Misc')),
              amount,
            });
          }
        });
      } else if (
        sheetName.toLowerCase().includes('uang jajan') ||
        sampleKeys.includes('Nominal Jajan (Rp)')
      ) {
        rows.forEach((row, idx) => {
          const date = String(row['Tanggal (Date)'] ?? row['date'] ?? '').trim();
          const desc = String(row['Deskripsi Penarikan / Pengeluaran'] ?? row['itemDescription'] ?? '').trim();
          const amount = parseNumericCell(row['Nominal Jajan (Rp)'] ?? row['amount']);
          if (date && desc && amount > 0) {
            jajan_keluar.push({
              id: String(row['Expense ID'] ?? row['id'] ?? `IMP-PRS-${Date.now()}-${idx}`).trim(),
              date,
              itemDescription: desc,
              amount,
            });
          }
        });
      } else if (
        sheetName.toLowerCase().includes('revenue') ||
        sampleKeys.some((k) => k.includes('Client Name') || k.includes('Pelanggan') || k === 'clientName')
      ) {
        rows.forEach((row, idx) => {
          const mapped = mapSpreadsheetOrderRow(row, idx);
          if (mapped) {
            orders.push(mapped);
          } else if (String(row['Tanggal (Date)'] || '').toUpperCase().includes('TOTAL')) {
            warnings.push(`Baris ringkasan (${sheetName} #${idx + 2}) dilewati otomatis.`);
          }
        });
      }
    }

    if (orders.length === 0 && kas_keluar.length === 0 && jajan_keluar.length === 0) {
      throw new Error(
        'Tidak ditemukan kolom data Markicu yang valid pada file ini. Gunakan file ekspor Markicu (.json/.xlsx/.csv) atau unduh Contoh Format.'
      );
    }

    return {
      payload: {
        app: 'Markicu Financial Terminal',
        version: 2,
        exportedAt: new Date().toISOString(),
        orders,
        kas_keluar,
        jajan_keluar,
        staff_accounts: [],
        reserve_targets: [],
      },
      fileName,
      fileSizeBytes,
      fileFormat,
      counts: {
        orders: orders.length,
        biz: kas_keluar.length,
        prs: jajan_keluar.length,
        staff: 0,
        targets: 0,
      },
      warnings,
    };
  }

  throw new Error('Format file tidak didukung. Harap unggah file .json, .xlsx, atau .csv.');
}

/**
 * Trigger browser file download helper
 */
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
