import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Trash2,
  Edit2,
  ArrowUpDown,
  Wrench,
  FlaskConical,
  Megaphone,
  MoreHorizontal,
  Download,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { BusinessExpense, ExpenseCategory } from '../types';
import { formatRupiah, formatDateIndo } from '../utils/formatters';
import { SegmentedPillControl, SPRING_CARD } from './MotionPrimitives';
import { Magnet, AnimatedTableRow, AnimatedListItem } from './reactbits';

interface BusinessExpensesTableProps {
  expenses: BusinessExpense[];
  onOpenAddModal: () => void;
  onEditExpense?: (expense: BusinessExpense) => void;
  onDeleteExpense: (id: string) => void;
  activeBusinessFundBalance: number;
  onOpenExportModal?: () => void;
}

export function BusinessExpensesTable({
  expenses,
  onOpenAddModal,
  onEditExpense,
  onDeleteExpense,
  activeBusinessFundBalance,
  onOpenExportModal,
}: BusinessExpensesTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | ExpenseCategory>('ALL');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const filteredExpenses = useMemo(() => {
    return expenses
      .filter((exp) => {
        const matchesCategory = selectedCategory === 'ALL' || exp.category === selectedCategory;
        const query = searchTerm.toLowerCase();
        const matchesSearch =
          exp.itemDescription.toLowerCase().includes(query) ||
          exp.id.toLowerCase().includes(query) ||
          exp.date.includes(query);
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        return sortOrder === 'desc' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date);
      });
  }, [expenses, selectedCategory, searchTerm, sortOrder]);

  const totalSpent = useMemo(() => {
    return filteredExpenses.reduce((acc, exp) => acc + exp.amount, 0);
  }, [filteredExpenses]);

  const categoryBreakdown = useMemo(() => {
    const map: Record<ExpenseCategory, number> = {
      Tools: 0,
      Chemicals: 0,
      Marketing: 0,
      Misc: 0,
    };
    expenses.forEach((e) => {
      if (map[e.category] !== undefined) {
        map[e.category] += e.amount;
      } else {
        map.Misc += e.amount;
      }
    });
    return map;
  }, [expenses]);

  const getCategoryBadge = (cat: ExpenseCategory) => {
    switch (cat) {
      case 'Tools':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800 text-[10px] font-semibold whitespace-nowrap">
            <Wrench className="w-3 h-3" />
            Alat
          </span>
        );
      case 'Chemicals':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800 text-[10px] font-semibold whitespace-nowrap">
            <FlaskConical className="w-3 h-3" />
            Bahan Kimia
          </span>
        );
      case 'Marketing':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800 text-[10px] font-semibold whitespace-nowrap">
            <Megaphone className="w-3 h-3" />
            Pemasaran
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700 text-[10px] font-semibold whitespace-nowrap">
            <MoreHorizontal className="w-3 h-3" />
            Lainnya
          </span>
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-4 pb-12"
    >
      {/* Header */}
      <div className="glass-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
              Tabel 2 &bull; Kas Keluar
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
              Memotong Saldo Kas Markicu
            </span>
          </div>
          <h2 className="font-display font-semibold tracking-tight text-xl sm:text-2xl text-slate-900 dark:text-white mt-1">
            Buku Kas Keluar (Biaya Bisnis)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenExportModal && (
            <motion.button
              id="btn-biz-export-log"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CARD}
              onClick={onOpenExportModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Laporan Harian</span>
            </motion.button>
          )}

          <Magnet strength={0.16}>
            <motion.button
              id="btn-add-biz-expense"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CARD}
              onClick={onOpenAddModal}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-md shadow-rose-600/20 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Catat Biaya</span>
            </motion.button>
          </Magnet>
        </div>
      </div>

      {/* Ringkasan Kategori */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="glass-card rounded-2xl p-3.5 col-span-2 sm:col-span-1">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Saldo Kas Markicu
          </div>
          <div className="font-display text-lg font-semibold tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums-pro mt-0.5">
            {formatRupiah(activeBusinessFundBalance)}
          </div>
        </div>

        {[
          { key: 'Chemicals' as const, label: 'Bahan Kimia' },
          { key: 'Tools' as const, label: 'Alat' },
          { key: 'Marketing' as const, label: 'Pemasaran' },
          { key: 'Misc' as const, label: 'Lainnya' },
        ].map((cat) => (
          <div key={cat.key} className="glass-card rounded-2xl p-3.5">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              {cat.label}
            </div>
            <div className="font-display text-base font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums-pro mt-0.5">
              {formatRupiah(categoryBreakdown[cat.key])}
            </div>
          </div>
        ))}
      </div>

      {/* Filter & Pencarian */}
      <div className="glass-card rounded-2xl p-3 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="overflow-x-auto no-scrollbar">
          <SegmentedPillControl
            layoutId="bizExpCategoryPill"
            size="sm"
            value={selectedCategory}
            onChange={setSelectedCategory}
            options={[
              { id: 'ALL', label: 'Semua' },
              { id: 'Chemicals', label: 'Bahan Kimia' },
              { id: 'Tools', label: 'Alat' },
              { id: 'Marketing', label: 'Pemasaran' },
              { id: 'Misc', label: 'Lainnya' },
            ]}
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari keterangan pengeluaran..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-full bg-slate-100/90 dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 pl-9 pr-4 py-1.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-rose-500"
            />
          </div>

          <button
            type="button"
            onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-300 cursor-pointer whitespace-nowrap"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>{sortOrder === 'desc' ? 'Terbaru' : 'Terlama'}</span>
          </button>
        </div>
      </div>

      {/* Tabel Desktop */}
      <div className="hidden md:block glass-card rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/70 text-slate-500 dark:text-zinc-400 uppercase tracking-wider text-[10px] font-semibold">
                <th className="py-3.5 px-4">TANGGAL &amp; ID</th>
                <th className="py-3.5 px-4">KETERANGAN</th>
                <th className="py-3.5 px-4">KATEGORI</th>
                <th className="py-3.5 px-4 text-right">NOMINAL (RP)</th>
                <th className="py-3.5 px-4 text-center">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-zinc-800/70">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400 dark:text-zinc-500">
                    Tidak ada pengeluaran bisnis yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((exp, idx) => (
                  <AnimatedTableRow
                    key={`biz-exp-row-${exp.id || idx}`}
                    index={idx}
                    className="hover:bg-slate-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 tabular-nums-pro">
                      <div className="font-semibold text-slate-900 dark:text-white">{formatDateIndo(exp.date)}</div>
                      <div className="text-[10px] text-slate-400 dark:text-zinc-500">{exp.id}</div>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800 dark:text-zinc-200">
                      {exp.itemDescription}
                    </td>
                    <td className="py-3 px-4">{getCategoryBadge(exp.category)}</td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums-pro text-rose-600 dark:text-rose-400">
                      -{formatRupiah(exp.amount)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        {onEditExpense && (
                          <button
                            type="button"
                            onClick={() => onEditExpense(exp)}
                            className="p-1.5 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                            title="Ubah pengeluaran"
                            aria-label="Ubah pengeluaran"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteExpense(exp.id)}
                          className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                          title="Hapus pengeluaran"
                          aria-label="Hapus pengeluaran"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </AnimatedTableRow>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 dark:border-zinc-800 bg-slate-50/90 dark:bg-zinc-900/90 font-semibold text-slate-900 dark:text-white tabular-nums-pro text-xs">
                <td colSpan={3} className="py-3.5 px-4 uppercase tracking-wider text-[11px]">
                  Total Kas Keluar ({filteredExpenses.length} Data)
                </td>
                <td className="py-3.5 px-4 text-right text-rose-600 dark:text-rose-400">
                  -{formatRupiah(totalSpent)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Kartu Mobile */}
      <div className="md:hidden space-y-3">
        {filteredExpenses.length === 0 ? (
          <div className="glass-card rounded-3xl p-8 text-center text-xs text-slate-500">
            Belum ada pengeluaran bisnis
          </div>
        ) : (
          filteredExpenses.map((exp, idx) => (
            <AnimatedListItem key={`biz-exp-card-${exp.id || idx}`} index={idx} className="glass-card rounded-3xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] tabular-nums-pro text-slate-500 dark:text-zinc-400">
                    {formatDateIndo(exp.date)} &bull; {exp.id}
                  </div>
                  <div className="font-semibold text-sm text-slate-900 dark:text-white mt-0.5">
                    {exp.itemDescription}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {onEditExpense && (
                    <button
                      type="button"
                      onClick={() => onEditExpense(exp)}
                      className="p-2 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 cursor-pointer"
                      aria-label="Ubah pengeluaran"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteExpense(exp.id)}
                    className="p-2 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 cursor-pointer"
                    aria-label="Hapus pengeluaran"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                {getCategoryBadge(exp.category)}
                <div className="text-sm font-semibold tabular-nums-pro text-rose-600 dark:text-rose-400">
                  -{formatRupiah(exp.amount)}
                </div>
              </div>
            </AnimatedListItem>
          ))
        )}
      </div>
    </motion.div>
  );
}
