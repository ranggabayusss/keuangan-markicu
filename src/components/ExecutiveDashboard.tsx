import { useState, useMemo } from 'react';
import {
  TrendingUp,
  Building2,
  Coffee,
  ShieldAlert,
  Plus,
  Minus,
  ArrowUpRight,
  Clock,
  Users,
  Wallet,
  Sparkles,
  Check,
  Edit3,
  Package,
  Wrench,
  FlaskConical,
  Megaphone,
  MoreHorizontal,
  Upload,
  CheckCircle2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  RevenueOrder,
  BusinessExpense,
  PersonalExpense,
  FinancialSummary,
  ActiveView,
  ReserveTarget,
} from '../types';
import { formatRupiah, formatDateIndo } from '../utils/formatters';
import {
  ChartTimeRange,
  ChartAggregation,
  buildCashflowChartData,
  buildBalanceSparkline,
} from '../utils/chartHelpers';
import {
  CircularGauge,
  SegmentedPillControl,
  SPRING_CARD,
} from './MotionPrimitives';
import { BackupModalTab } from './LocalBackupModal';
import {
  CountUp,
  ShinyText,
  SpotlightCard,
  Magnet,
  AnimatedListItem,
} from './reactbits';

interface ExecutiveDashboardProps {
  summary: FinancialSummary;
  revenues: RevenueOrder[];
  businessExpenses: BusinessExpense[];
  personalExpenses: PersonalExpense[];
  reserveTargets: ReserveTarget[];
  onSaveReserveTarget: (target: ReserveTarget) => Promise<void>;
  onOpenOrderModal: () => void;
  onOpenExpenseModal?: (type?: 'business' | 'personal') => void;
  onNavigate: (view: ActiveView) => void;
  onOpenExportModal?: () => void;
  onOpenBackupModal?: (tab?: BackupModalTab) => void;
  onOpenStaffModal?: () => void;
}

export function ExecutiveDashboard({
  summary,
  revenues,
  businessExpenses,
  personalExpenses,
  reserveTargets,
  onSaveReserveTarget,
  onOpenOrderModal,
  onOpenExpenseModal,
  onNavigate,
  onOpenExportModal,
  onOpenBackupModal,
  onOpenStaffModal,
}: ExecutiveDashboardProps) {
  const [touchChart] = useState(() => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches);
  const [timeRange, setTimeRange] = useState<ChartTimeRange>('ALL');
  const [aggregation, setAggregation] = useState<ChartAggregation>('daily');
  const [editingTargetId, setEditingTargetId] = useState<string | null>(null);
  const [targetDraftValue, setTargetDraftValue] = useState<string>('');

  const handleTimeRangeChange = (range: ChartTimeRange) => {
    setTimeRange(range);
    if (range === '1W' || range === '1M') {
      setAggregation('daily');
    } else if (range === '3M' || range === '6M') {
      setAggregation('weekly');
    } else if (range === '1Y') {
      setAggregation('monthly');
    }
  };

  const totalActiveBalance = summary.activeBusinessFundBalance + summary.activePersonalFundBalance;
  const profitMarginPct =
    summary.totalGrossRevenue > 0
      ? (summary.totalNetProfit / summary.totalGrossRevenue) * 100
      : 0;

  const sparklineData = useMemo(
    () => buildBalanceSparkline(revenues, businessExpenses, personalExpenses),
    [revenues, businessExpenses, personalExpenses]
  );

  const cashflowData = useMemo(
    () => buildCashflowChartData(revenues, businessExpenses, personalExpenses, timeRange, aggregation),
    [revenues, businessExpenses, personalExpenses, timeRange, aggregation]
  );

  const periodCashflowTotals = useMemo(() => {
    return cashflowData.reduce(
      (acc, pt) => ({
        income: acc.income + pt.income,
        expense: acc.expense + pt.expense,
      }),
      { income: 0, expense: 0 }
    );
  }, [cashflowData]);

  const expenseCategories = useMemo(() => {
    const totals: Record<'Chemicals' | 'Tools' | 'Marketing' | 'Misc', number> = {
      Chemicals: 0,
      Tools: 0,
      Marketing: 0,
      Misc: 0,
    };

    businessExpenses.forEach((exp) => {
      if (totals[exp.category] !== undefined) {
        totals[exp.category] += exp.amount;
      } else {
        totals.Misc += exp.amount;
      }
    });

    const totalCombinedExpenses = summary.totalBusinessExpenses + summary.totalPersonalExpenses;

    const items = [
      {
        id: 'Chemicals',
        label: 'Bahan Kimia',
        amount: totals.Chemicals,
        colorClass: 'bg-rose-500',
        pillClass: 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900/70',
        icon: <FlaskConical className="w-3.5 h-3.5" />,
      },
      {
        id: 'Tools',
        label: 'Alat & Perlengkapan',
        amount: totals.Tools,
        colorClass: 'bg-orange-500',
        pillClass: 'bg-orange-50 text-orange-700 border-orange-200/80 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-900/70',
        icon: <Wrench className="w-3.5 h-3.5" />,
      },
      {
        id: 'Marketing',
        label: 'Pemasaran',
        amount: totals.Marketing,
        colorClass: 'bg-amber-500',
        pillClass: 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900/70',
        icon: <Megaphone className="w-3.5 h-3.5" />,
      },
      {
        id: 'Misc',
        label: 'Operasional Lain',
        amount: totals.Misc,
        colorClass: 'bg-slate-500 dark:bg-zinc-400',
        pillClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700',
        icon: <MoreHorizontal className="w-3.5 h-3.5" />,
      },
      {
        id: 'Personal',
        label: 'Uang Jajan (T3)',
        amount: summary.totalPersonalExpenses,
        colorClass: 'bg-violet-500',
        pillClass: 'bg-violet-50 text-violet-700 border-violet-200/80 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-900/70',
        icon: <Coffee className="w-3.5 h-3.5" />,
      },
    ];

    return { items, totalCombinedExpenses };
  }, [businessExpenses, summary.totalBusinessExpenses, summary.totalPersonalExpenses]);

  const reserveCards = useMemo(() => {
    return reserveTargets.map((target) => {
      let currentAmount = 0;
      if (target.id === 'kas_reserve') {
        currentAmount = Math.max(0, summary.activeBusinessFundBalance);
      } else if (target.id === 'hpp_buffer') {
        currentAmount = Math.max(0, summary.availableModalHpp);
      } else {
        currentAmount = Math.max(0, summary.activePersonalFundBalance);
      }
      const pct = target.targetAmount > 0 ? Math.min(100, (currentAmount / target.targetAmount) * 100) : 0;
      return {
        ...target,
        currentAmount,
        pct,
      };
    });
  }, [reserveTargets, summary]);

  const formatMethodLabel = (method: string) => {
    if (method === 'Cash') return 'Tunai';
    if (method === 'Bank Transfer') return 'Transfer Bank';
    return method;
  };

  const formatCategoryLabel = (cat: string) => {
    if (cat === 'Chemicals') return 'Bahan Kimia';
    if (cat === 'Tools') return 'Alat';
    if (cat === 'Marketing') return 'Pemasaran';
    return 'Lainnya';
  };

  const recentActivities = useMemo(() => {
    const orderActs = revenues.slice(0, 4).map((r, i) => ({
      id: `act-rev-${r.id || i}`,
      type: 'revenue' as const,
      date: r.date,
      title: `${r.clientName} (${r.qty} Pasang)`,
      amount: r.totalRevenue,
      sub: `${r.serviceType || 'Perawatan Sepatu'} • ${formatMethodLabel(r.paymentMethod)}`,
      status: r.paymentStatus,
    }));

    const bizActs = businessExpenses.slice(0, 3).map((b, i) => ({
      id: `act-biz-${b.id || i}`,
      type: 'biz_exp' as const,
      date: b.date,
      title: b.itemDescription,
      amount: -b.amount,
      sub: `Kas Markicu • ${formatCategoryLabel(b.category)}`,
      status: 'Tercatat' as const,
    }));

    const prsActs = personalExpenses.slice(0, 3).map((p, i) => ({
      id: `act-prs-${p.id || i}`,
      type: 'prs_exp' as const,
      date: p.date,
      title: p.itemDescription,
      amount: -p.amount,
      sub: 'Uang Jajan (T3)',
      status: 'Penarikan' as const,
    }));

    return [...orderActs, ...bizActs, ...prsActs]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 6);
  }, [revenues, businessExpenses, personalExpenses]);

  const handleSaveTarget = async (target: ReserveTarget) => {
    const num = parseInt(targetDraftValue.replace(/[^0-9]/g, ''), 10);
    if (!isNaN(num) && num > 0) {
      await onSaveReserveTarget({ ...target, targetAmount: num });
    }
    setEditingTargetId(null);
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header Ringkasan & Aksi Cepat */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/70">
              <Sparkles className="w-3 h-3" />
              <span>RINGKASAN KEUANGAN</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/70">
              <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <ShinyText variant="emerald">Data Terverifikasi</ShinyText>
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 tabular-nums-pro">
              <CountUp to={revenues.length} duration={0.65} /> Transaksi &bull;{' '}
              <CountUp to={summary.totalShoesRestored} duration={0.65} /> Pasang
            </span>
          </div>
          <h2 className="font-display font-semibold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight mt-1">
            Ringkasan Keuangan
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenBackupModal && (
            <motion.button
              id="btn-dashboard-import-data"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CARD}
              onClick={() => onOpenBackupModal('import')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-card text-xs font-semibold text-blue-700 dark:text-blue-300 cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Impor Data</span>
            </motion.button>
          )}
          {onOpenStaffModal && (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CARD}
              onClick={onOpenStaffModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-card text-xs font-semibold text-amber-700 dark:text-amber-300 cursor-pointer whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5" />
              <span>PIN Staf</span>
            </motion.button>
          )}
          {onOpenExportModal && (
            <motion.button
              id="btn-dashboard-export-daily"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CARD}
              onClick={onOpenExportModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-card text-xs font-semibold text-slate-700 dark:text-zinc-200 cursor-pointer whitespace-nowrap"
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Laporan Harian</span>
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* GRID BENTO ATAS: KARTU 1 (Saldo Kas) + KARTU 2 (Pemasukan) + KARTU 3 (Pengeluaran) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* KARTU 1: SALDO KAS MARKICU & TOTAL DANA AKTIF */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.04 }}
          whileHover={{ y: -2 }}
          className="lg:col-span-5"
        >
          <SpotlightCard
            id="summary-card-balance"
            className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between h-full"
          >
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-blue-500/10 dark:bg-blue-500/15 blur-2xl pointer-events-none" />

          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25">
                  <Wallet className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    Saldo Kas Markicu
                  </span>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
                    Total Dana Aktif Gabungan
                  </h3>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/70 tabular-nums-pro whitespace-nowrap">
                <TrendingUp className="w-3 h-3" />
                <span>Margin {profitMarginPct.toFixed(1)}%</span>
              </span>
            </div>

            <div className="markicu-balance-hero mt-5 flex flex-wrap sm:flex-nowrap items-end justify-between gap-3">
              <div>
                <div className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums-pro">
                  <CountUp to={totalActiveBalance} formatter={(v) => formatRupiah(v)} />
                </div>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 tabular-nums-pro">
                  Kas Markicu + Saldo Uang Jajan (di luar HPP {formatRupiah(summary.availableModalHpp)})
                </p>
              </div>

              <div className="w-28 sm:w-32 h-14 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sparklineData}>
                    <defs>
                      <linearGradient id="balanceSparkGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#e5e5e5" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#e5e5e5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="balance"
                      stroke="#e5e5e5"
                      strokeWidth={2.2}
                      fill="url(#balanceSparkGrad)"
                      isAnimationActive={true}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mt-4">
              <button
                type="button"
                onClick={() => onNavigate('business_expenses')}
                className="p-3 rounded-2xl glass-subcard text-left hover:border-blue-300 dark:hover:border-blue-700 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
                  <span>Saldo Kas Markicu</span>
                  <Building2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                </div>
                <div className="font-display text-sm sm:text-base font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums-pro mt-0.5">
                  <CountUp to={summary.activeBusinessFundBalance} formatter={(v) => formatRupiah(v)} />
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('personal_expenses')}
                className="p-3 rounded-2xl glass-subcard text-left hover:border-violet-300 dark:hover:border-violet-700 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
                  <span>Saldo Uang Jajan</span>
                  <Coffee className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                </div>
                <div className="font-display text-sm sm:text-base font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums-pro mt-0.5">
                  <CountUp to={summary.activePersonalFundBalance} formatter={(v) => formatRupiah(v)} />
                </div>
              </button>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-zinc-800/80 flex flex-wrap items-center gap-2">
            <Magnet strength={0.16} className="flex-1 min-w-[130px]">
              <motion.button
                id="btn-balance-add-order"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_CARD}
                onClick={onOpenOrderModal}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-md shadow-blue-600/20 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Tambah Pesanan</span>
              </motion.button>
            </Magnet>

            {onOpenExpenseModal && (
              <motion.button
                id="btn-balance-add-expense"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_CARD}
                onClick={() => onOpenExpenseModal('business')}
                className="flex-1 min-w-[120px] flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/70 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Catat Biaya</span>
              </motion.button>
            )}

            <motion.button
              id="btn-balance-transfer-export"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CARD}
              onClick={() => (onOpenBackupModal ? onOpenBackupModal('export') : onOpenExportModal?.())}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Cadangkan</span>
            </motion.button>
          </div>
          </SpotlightCard>
        </motion.div>

        {/* KARTU 2: TOTAL PEMASUKAN */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
          whileHover={{ y: -2 }}
          className="lg:col-span-4"
        >
          <SpotlightCard
            id="summary-card-income"
            className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between h-full"
          >
          <div className="absolute -bottom-14 -right-14 w-40 h-40 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />

          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/25">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Total Pemasukan
                  </span>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
                    Omzet Kotor &amp; Bagi Hasil
                  </h3>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/70 tabular-nums-pro whitespace-nowrap">
                {revenues.length} Transaksi
              </span>
            </div>

            <div className="mt-5">
              <div className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums-pro">
                <CountUp to={summary.totalGrossRevenue} formatter={(v) => formatRupiah(v)} />
              </div>
              <div className="flex items-center gap-2 mt-1.5 text-xs">
                <span className="text-slate-500 dark:text-zinc-400">Laba Bersih:</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums-pro">
                  {formatRupiah(summary.totalNetProfit)}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 mt-4">
              <div className="p-3 rounded-2xl glass-subcard flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
                    Alokasi Kas Bisnis (50%)
                  </span>
                </div>
                <span className="text-xs font-semibold tabular-nums-pro text-slate-900 dark:text-white">
                  {formatRupiah(Math.round(summary.totalNetProfit / 2))}
                </span>
              </div>

              <div className="p-3 rounded-2xl glass-subcard flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-violet-500" />
                  <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
                    Alokasi Uang Jajan (50%)
                  </span>
                </div>
                <span className="text-xs font-semibold tabular-nums-pro text-slate-900 dark:text-white">
                  {formatRupiah(summary.totalNetProfit - Math.round(summary.totalNetProfit / 2))}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-amber-50/80 dark:bg-amber-950/35 border border-amber-200/80 dark:border-amber-800/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span className="text-xs font-medium text-amber-800 dark:text-amber-300">
                    Dana Bahan &amp; HPP
                  </span>
                </div>
                <span className="text-xs font-semibold tabular-nums-pro text-amber-800 dark:text-amber-300">
                  {formatRupiah(summary.availableModalHpp)}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('revenue')}
            className="mt-4 w-full py-2 px-3 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-semibold text-slate-700 dark:text-zinc-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Lihat Buku Pemasukan</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          </SpotlightCard>
        </motion.div>

        {/* KARTU 3: TOTAL PENGELUARAN */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.12 }}
          whileHover={{ y: -2 }}
          className="lg:col-span-3"
        >
          <SpotlightCard
            id="summary-card-expenses"
            className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between h-full"
          >
          <div>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Total Pengeluaran
                </span>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
                  Rincian Pengeluaran
                </h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/70 tabular-nums-pro whitespace-nowrap">
                {businessExpenses.length + personalExpenses.length} Data
              </span>
            </div>

            <div className="mt-4">
              <div className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-rose-600 dark:text-rose-400 tabular-nums-pro">
                <CountUp
                  to={expenseCategories.totalCombinedExpenses}
                  formatter={(v) => formatRupiah(v)}
                />
              </div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 tabular-nums-pro">
                Bisnis {formatRupiah(summary.totalBusinessExpenses)} + Jajan {formatRupiah(summary.totalPersonalExpenses)}
              </div>
            </div>

            <div className="space-y-3 mt-4">
              {expenseCategories.items.map((cat) => {
                const pct =
                  expenseCategories.totalCombinedExpenses > 0
                    ? Math.round((cat.amount / expenseCategories.totalCombinedExpenses) * 100)
                    : 0;
                return (
                  <div key={cat.id} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] gap-2">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border font-medium truncate ${cat.pillClass}`}>
                        {cat.icon}
                        <span className="truncate">{cat.label}</span>
                      </span>
                      <span className="font-semibold tabular-nums-pro text-slate-800 dark:text-zinc-200 shrink-0">
                        {formatRupiah(cat.amount)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-zinc-800 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                        className={`h-full rounded-full ${cat.colorClass}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('business_expenses')}
            className="mt-4 w-full py-2 px-3 rounded-full bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/50 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Lihat Kas Keluar</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          </SpotlightCard>
        </motion.div>
      </div>

      {/* BARIS KEDUA: KARTU 4 (Grafik Arus Kas) + KARTU 5 (Progres Target Dana) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* KARTU 4: GRAFIK ARUS KAS */}
        <motion.div
          id="chart-cashflow-bars"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.16 }}
          className="lg:col-span-7 glass-card rounded-3xl p-5 sm:p-6 flex flex-col"
        >
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-200/70 dark:border-zinc-800/80">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                Analitik Keuangan
              </span>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <h3 className="font-display font-semibold tracking-tight text-lg text-slate-900 dark:text-white">
                  Grafik Arus Kas
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 tabular-nums-pro">
                  +{formatRupiah(periodCashflowTotals.income)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 tabular-nums-pro">
                  -{formatRupiah(periodCashflowTotals.expense)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SegmentedPillControl
                layoutId="cashflowRangePill"
                size="sm"
                value={timeRange}
                onChange={handleTimeRangeChange}
                options={[
                  { id: '1W', label: '7H' },
                  { id: '1M', label: '30H' },
                  { id: '3M', label: '3B' },
                  { id: '6M', label: '6B' },
                  { id: '1Y', label: '1T' },
                  { id: 'ALL', label: 'Semua' },
                ]}
              />

              <SegmentedPillControl
                layoutId="cashflowAggPill"
                size="sm"
                value={aggregation}
                onChange={setAggregation}
                options={[
                  { id: 'daily', label: 'Harian' },
                  { id: 'weekly', label: 'Mingguan' },
                  { id: 'monthly', label: 'Bulanan' },
                ]}
              />
            </div>
          </div>

          <div className="markicu-chart-legend mb-3 text-slate-600 dark:text-zinc-300"><span><i className="markicu-chart-income" />Pemasukan</span><span><i className="markicu-chart-expense" />Pengeluaran</span></div>
          <div className="h-64 sm:h-72 w-full min-w-0">
            {cashflowData.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-zinc-500 text-xs space-y-2">
                <p>Belum ada data arus kas untuk rentang waktu yang dipilih.</p>
                {timeRange !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => handleTimeRangeChange('ALL')}
                    className="px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-300 font-semibold cursor-pointer"
                  >
                    Tampilkan Semua Data
                  </button>
                )}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cashflowData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={4}>
                  <defs>
                    <pattern id="markicuExpensePattern" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                      <rect width="7" height="7" fill="var(--markicu-chart-out)" />
                      <path d="M 0 0 L 0 7" stroke="var(--markicu-chart-stripe)" strokeWidth="2" />
                    </pattern>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--markicu-chart-grid)" vertical={false} />
                  <XAxis
                    dataKey="displayDate"
                    tick={{ fill: 'var(--markicu-chart-tick)', fontSize: 12, fontFamily: 'Inter' }}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={14}
                  />
                  <YAxis
                    tick={{ fill: 'var(--markicu-chart-tick)', fontSize: 12, fontFamily: 'Inter' }}
                    tickFormatter={(val) => formatRupiah(val, false)}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    trigger={touchChart ? 'click' : 'hover'}
                    cursor={{ fill: 'var(--markicu-chart-cursor)', radius: 10 }}
                    wrapperStyle={{ zIndex: 20 }}
                    content={({ active, payload }) => {
                      if (!active || !payload || !payload.length) return null;
                      const pt = payload[0].payload;
                      return (
                        <div className="markicu-chart-tooltip rounded-2xl p-3 shadow-xl text-sm tabular-nums-pro space-y-1 min-w-[190px] border border-slate-200 dark:border-zinc-700">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                            {pt.periodLabel}
                          </div>
                          <div className="flex justify-between gap-4 text-emerald-600 dark:text-emerald-400 font-semibold">
                            <span><i className="markicu-chart-income inline-block w-2.5 h-2.5 rounded-sm mr-1" />Pemasukan:</span>
                            <span>+{formatRupiah(pt.income)}</span>
                          </div>
                          <div className="flex justify-between gap-4 text-rose-600 dark:text-rose-400 font-semibold">
                            <span><i className="markicu-chart-expense inline-block w-2.5 h-2.5 rounded-sm mr-1" />Pengeluaran:</span>
                            <span>-{formatRupiah(pt.expense)}</span>
                          </div>
                          <div className="pt-1 border-t border-slate-200 dark:border-zinc-700 flex justify-between gap-4 text-slate-900 dark:text-white font-semibold">
                            <span>Arus Bersih:</span>
                            <span>{formatRupiah(pt.net)}</span>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Bar
                    dataKey="income"
                    name="Pemasukan"
                    fill="var(--markicu-chart-in)"
                    radius={[8, 8, 3, 3]}
                    maxBarSize={24}
                  />
                  <Bar
                    dataKey="expense"
                    name="Pengeluaran"
                    fill="url(#markicuExpensePattern)"
                    radius={[8, 8, 3, 3]}
                    maxBarSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* KARTU 5: TARGET DANA & CADANGAN */}
        <motion.div
          id="card-reserve-gauges"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.2 }}
          className="lg:col-span-5 glass-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200/70 dark:border-zinc-800/80">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                TARGET DANA &amp; CADANGAN
              </span>
              <h3 className="font-display font-semibold tracking-tight text-lg text-slate-900 dark:text-white">
                Progres Target Dana
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
              Lokal
            </span>
          </div>

          <div className="space-y-3.5">
            {reserveCards.map((item) => {
              const isEditing = editingTargetId === item.id;
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl glass-subcard flex items-center gap-3.5 transition-all"
                >
                  <CircularGauge percentage={item.pct} size={70} strokeWidth={6} accent={item.accent} />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                        {item.label}
                      </h4>
                      {!isEditing ? (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTargetId(item.id);
                            setTargetDraftValue(String(item.targetAmount));
                          }}
                          className="p-1 rounded-full text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                          title="Ubah nominal target"
                          aria-label={`Ubah target ${item.label}`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSaveTarget(item)}
                          className="p-1 rounded-full bg-emerald-500 text-white cursor-pointer"
                          title="Simpan target"
                          aria-label="Simpan target"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                      {item.subtitle}
                    </p>

                    <AnimatePresence mode="wait">
                      {isEditing ? (
                        <motion.div
                          key="edit"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-2 flex items-center gap-1.5"
                        >
                          <input
                            type="text"
                            inputMode="numeric"
                            value={targetDraftValue}
                            onChange={(e) => setTargetDraftValue(e.target.value.replace(/[^0-9]/g, ''))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveTarget(item);
                              if (e.key === 'Escape') setEditingTargetId(null);
                            }}
                            className="w-full px-2.5 py-1 rounded-xl bg-white dark:bg-zinc-900 border border-blue-400 text-xs font-semibold tabular-nums-pro text-slate-900 dark:text-white focus:outline-none"
                            autoFocus
                          />
                        </motion.div>
                      ) : (
                        <motion.div key="view" className="mt-2 space-y-1">
                          <div className="flex items-center justify-between text-[11px] tabular-nums-pro">
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {formatRupiah(item.currentAmount)}
                            </span>
                            <span className="text-slate-500 dark:text-zinc-400">
                              / {formatRupiah(item.targetAmount)}
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-zinc-800 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${item.pct}%` }}
                              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                              className={`h-full rounded-full ${
                                item.accent === 'blue'
                                  ? 'bg-blue-600'
                                  : item.accent === 'amber'
                                  ? 'bg-amber-500'
                                  : item.accent === 'violet'
                                  ? 'bg-violet-500'
                                  : 'bg-emerald-500'
                              }`}
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* ARUS AKTIVITAS TERBARU */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.24 }}
        className="glass-card rounded-3xl p-5 sm:p-6"
      >
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200/70 dark:border-zinc-800/80">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="font-display font-semibold tracking-tight text-base text-slate-900 dark:text-white">
              Aktivitas Transaksi Terbaru
            </h3>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Tersimpan di IndexedDB
          </span>
        </div>

        {recentActivities.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 dark:text-zinc-500">
            Belum ada transaksi tercatat. Tambahkan pesanan baru atau impor file cadangan.
          </div>
        ) : (
          <div className="divide-y divide-slate-200/70 dark:divide-zinc-800/70">
            {recentActivities.map((act, idx) => (
              <AnimatedListItem
                key={act.id}
                index={idx}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                      act.type === 'revenue'
                        ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                        : act.type === 'biz_exp'
                        ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                        : 'bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400'
                    }`}
                  >
                    {act.type === 'revenue' ? (
                      <Package className="w-4 h-4" />
                    ) : act.type === 'biz_exp' ? (
                      <Building2 className="w-4 h-4" />
                    ) : (
                      <Coffee className="w-4 h-4" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {act.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400 truncate">
                      {act.sub}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div
                    className={`text-sm font-semibold tabular-nums-pro ${
                      act.type === 'revenue'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {act.amount > 0 ? `+${formatRupiah(act.amount)}` : formatRupiah(act.amount)}
                  </div>
                  <div className="flex items-center justify-end gap-1.5 mt-0.5">
                    <span className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums-pro">
                      {formatDateIndo(act.date)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase ${
                        act.status === 'Paid'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : act.status === 'Pending'
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      {act.status === 'Paid' ? 'Selesai' : act.status === 'Pending' ? 'Menunggu' : act.status}
                    </span>
                  </div>
                </div>
              </AnimatedListItem>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
