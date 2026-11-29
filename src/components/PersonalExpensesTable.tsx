import { useState, useMemo } from 'react';
import { Search, Plus, Trash2, Edit2, ArrowUpDown, Coffee, ShoppingBag, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import { PersonalExpense } from '../types';
import { formatRupiah, formatDateIndo } from '../utils/formatters';
import { SPRING_CARD } from './MotionPrimitives';
import { Magnet, AnimatedTableRow, AnimatedListItem } from './reactbits';

interface PersonalExpensesTableProps {
  expenses: PersonalExpense[];
  onOpenAddModal: () => void;
  onEditExpense?: (expense: PersonalExpense) => void;
  onDeleteExpense: (id: string) => void;
  activePersonalFundBalance: number;
  onOpenExportModal?: () => void;
}

export function PersonalExpensesTable({
  expenses,
  onOpenAddModal,
  onEditExpense,
  onDeleteExpense,
  activePersonalFundBalance,
  onOpenExportModal,
}: PersonalExpensesTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const filteredExpenses = useMemo(() => {
    return expenses
      .filter((exp) => {
        const query = searchTerm.toLowerCase();
        return (
          exp.itemDescription.toLowerCase().includes(query) ||
          exp.id.toLowerCase().includes(query) ||
          exp.date.includes(query)
        );
      })
      .sort((a, b) => {
        return sortOrder === 'desc' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date);
      });
  }, [expenses, searchTerm, sortOrder]);

  const totalSpent = useMemo(() => {
    return filteredExpenses.reduce((acc, exp) => acc + exp.amount, 0);
  }, [filteredExpenses]);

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
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800">
              Tabel 3 &bull; Uang Jajan
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
              Memotong Saldo Uang Jajan
            </span>
          </div>
          <h2 className="font-display font-semibold tracking-tight text-xl sm:text-2xl text-slate-900 dark:text-white mt-1">
            Catatan Uang Jajan (Pengeluaran Pribadi)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenExportModal && (
            <motion.button
              id="btn-prs-export-log"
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
              id="btn-add-personal-expense"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CARD}
              onClick={onOpenAddModal}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold shadow-md shadow-violet-600/20 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Catat Jajan</span>
            </motion.button>
          </Magnet>
        </div>
      </div>

      {/* Kartu Saldo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="glass-card rounded-3xl p-4 sm:p-5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              Saldo Uang Jajan Tersedia
            </div>
            <div className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums-pro mt-1">
              {formatRupiah(activePersonalFundBalance)}
            </div>
            <div className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">Sisa jatah pribadi pemilik</div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 flex items-center justify-center text-violet-600 dark:text-violet-400">
            <Coffee className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card rounded-3xl p-4 sm:p-5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Total Jajan Tercatat
            </div>
            <div className="font-display text-2xl font-semibold tracking-tight text-rose-600 dark:text-rose-400 tabular-nums-pro mt-1">
              -{formatRupiah(totalSpent)}
            </div>
            <div className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 tabular-nums-pro">
              {filteredExpenses.length} Transaksi tercatat
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 flex items-center justify-center text-slate-600 dark:text-zinc-300">
            <ShoppingBag className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Pencarian & Urutkan */}
      <div className="glass-card rounded-2xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Cari keterangan pengeluaran pribadi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-full bg-slate-100/90 dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 pl-9 pr-4 py-1.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-violet-500"
          />
        </div>

        <button
          type="button"
          onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-300 cursor-pointer self-end sm:self-auto whitespace-nowrap"
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
          <span>{sortOrder === 'desc' ? 'Terbaru' : 'Terlama'}</span>
        </button>
      </div>

      {/* Tabel Desktop */}
      <div className="hidden md:block glass-card rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/70 text-slate-500 dark:text-zinc-400 uppercase tracking-wider text-[10px] font-semibold">
                <th className="py-3.5 px-4">TANGGAL &amp; ID</th>
                <th className="py-3.5 px-4">KETERANGAN</th>
                <th className="py-3.5 px-4">ALOKASI</th>
                <th className="py-3.5 px-4 text-right">NOMINAL (RP)</th>
                <th className="py-3.5 px-4 text-center">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-zinc-800/70">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400 dark:text-zinc-500">
                    Belum ada pengeluaran pribadi yang dicatat.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((exp, idx) => (
                  <AnimatedTableRow
                    key={`prs-exp-row-${exp.id || idx}`}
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
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800 text-[10px] font-semibold whitespace-nowrap">
                        <Coffee className="w-3 h-3" />
                        Jajan Pribadi
                      </span>
                    </td>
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
                            title="Ubah catatan"
                            aria-label="Ubah catatan"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteExpense(exp.id)}
                          className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                          title="Hapus catatan"
                          aria-label="Hapus catatan"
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
                  Total Uang Jajan Keluar ({filteredExpenses.length} Data)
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
            Belum ada pengeluaran pribadi
          </div>
        ) : (
          filteredExpenses.map((exp, idx) => (
            <AnimatedListItem key={`prs-exp-card-${exp.id || idx}`} index={idx} className="glass-card rounded-3xl p-4 space-y-3">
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
                      aria-label="Ubah catatan"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteExpense(exp.id)}
                    className="p-2 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 cursor-pointer"
                    aria-label="Hapus catatan"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300 text-[10px] font-semibold">
                  <Coffee className="w-3 h-3" />
                  Uang Jajan
                </span>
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
