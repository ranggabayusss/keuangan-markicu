import { Fragment, useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Trash2,
  Edit2,
  ArrowUpDown,
  Download,
  Clock,
  CheckCircle2,
  ChevronDown,
  Layers,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { RevenueOrder, PaymentMethod } from '../types';
import { formatRupiah, formatDateIndo } from '../utils/formatters';
import { SegmentedPillControl, SPRING_CARD } from './MotionPrimitives';
import { Magnet, AnimatedTableRow, AnimatedListItem } from './reactbits';

interface RevenueTableProps {
  orders: RevenueOrder[];
  onOpenAddModal: () => void;
  onEditOrder: (order: RevenueOrder) => void;
  onDeleteOrder: (id: string) => void;
  onTogglePaymentStatus?: (id: string) => void;
  onOpenExportModal?: () => void;
}

const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'Cash', label: 'Tunai' },
  { value: 'QRIS', label: 'QRIS' },
  { value: 'Bank Transfer', label: 'Transfer Bank' },
];

export function RevenueTable({
  orders,
  onOpenAddModal,
  onEditOrder,
  onDeleteOrder,
  onTogglePaymentStatus,
  onOpenExportModal,
}: RevenueTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'Paid' | 'Pending'>('all');
  const [selectedMethods, setSelectedMethods] = useState<PaymentMethod[]>([]);
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  const toggleMethod = (method: PaymentMethod) => {
    setSelectedMethods((prev) =>
      prev.includes(method) ? prev.filter((m) => m !== method) : [...prev, method]
    );
  };

  const formatMethodLabel = (method?: PaymentMethod) => {
    if (method === 'Bank Transfer') return 'Transfer Bank';
    if (method === 'QRIS') return 'QRIS';
    return 'Tunai';
  };

  const filteredOrders = useMemo(() => {
    return orders
      .filter((ord) => {
        const query = searchTerm.toLowerCase();
        const methodText = formatMethodLabel(ord.paymentMethod).toLowerCase();
        const matchesSearch =
          ord.clientName.toLowerCase().includes(query) ||
          ord.id.toLowerCase().includes(query) ||
          (ord.serviceType && ord.serviceType.toLowerCase().includes(query)) ||
          (ord.serviceNotes && ord.serviceNotes.toLowerCase().includes(query)) ||
          methodText.includes(query) ||
          ord.date.includes(query);

        const matchesPayment =
          paymentFilter === 'all' ? true : (ord.paymentStatus || 'Pending') === paymentFilter;

        const matchesMethod =
          selectedMethods.length === 0 || selectedMethods.includes(ord.paymentMethod || 'Cash');

        return matchesSearch && matchesPayment && matchesMethod;
      })
      .sort((a, b) => {
        return sortOrder === 'desc' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date);
      });
  }, [orders, searchTerm, sortOrder, paymentFilter, selectedMethods]);

  const totals = useMemo(() => {
    return filteredOrders.reduce(
      (acc, ord) => {
        const q = Number(ord.qty) || Number((ord as unknown as { numberOfShoes?: number }).numberOfShoes) || 0;
        const rev = Number(ord.totalRevenue) || 0;
        const hpp = typeof ord.modalHpp === 'number' && !isNaN(ord.modalHpp) ? ord.modalHpp : q * 5000;
        const profit = typeof ord.netProfit === 'number' && !isNaN(ord.netProfit) ? ord.netProfit : rev - hpp;
        const bFund =
          typeof ord.businessFund === 'number' && !isNaN(ord.businessFund)
            ? ord.businessFund
            : Math.round(profit / 2);
        const pFund =
          typeof ord.personalFund === 'number' && !isNaN(ord.personalFund)
            ? ord.personalFund
            : profit - bFund;

        return {
          qty: acc.qty + q,
          revenue: acc.revenue + rev,
          hpp: acc.hpp + hpp,
          profit: acc.profit + profit,
          businessFund: acc.businessFund + bFund,
          personalFund: acc.personalFund + pFund,
        };
      },
      { qty: 0, revenue: 0, hpp: 0, profit: 0, businessFund: 0, personalFund: 0 }
    );
  }, [filteredOrders]);

  const getMethodBadgeClass = (method?: PaymentMethod) => {
    if (method === 'QRIS') {
      return 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800';
    }
    if (method === 'Bank Transfer') {
      return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800';
    }
    return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700';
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
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              Tabel 1 &bull; Pemasukan
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold tabular-nums-pro bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
              HPP = Jml &times; Rp 5.000
            </span>
          </div>
          <h2 className="font-display font-semibold tracking-tight text-xl sm:text-2xl text-slate-900 dark:text-white mt-1">
            Buku Pemasukan &amp; Pesanan
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenExportModal && (
            <motion.button
              id="btn-export-table-daily"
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
              id="btn-add-order-table"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CARD}
              onClick={onOpenAddModal}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-md shadow-blue-600/20 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Tambah Pesanan</span>
            </motion.button>
          </Magnet>
        </div>
      </div>

      {/* Ringkasan KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="glass-card rounded-2xl p-3.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Total Pemasukan
          </div>
          <div className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums-pro mt-0.5">
            {formatRupiah(totals.revenue)}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 tabular-nums-pro">
            {totals.qty} Pasang total
          </div>
        </div>

        <div className="glass-card rounded-2xl p-3.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Dana Bahan &amp; HPP
          </div>
          <div className="font-display text-lg font-semibold tracking-tight text-amber-600 dark:text-amber-300 tabular-nums-pro mt-0.5">
            {formatRupiah(totals.hpp)}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">Alokasi bahan baku</div>
        </div>

        <div className="glass-card rounded-2xl p-3.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Kas Markicu (50%)
          </div>
          <div className="font-display text-lg font-semibold tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums-pro mt-0.5">
            {formatRupiah(totals.businessFund)}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">Bagi hasil kas bisnis</div>
        </div>

        <div className="glass-card rounded-2xl p-3.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
            Uang Jajan (50%)
          </div>
          <div className="font-display text-lg font-semibold tracking-tight text-violet-600 dark:text-violet-400 tabular-nums-pro mt-0.5">
            {formatRupiah(totals.personalFund)}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">Bagi hasil pribadi</div>
        </div>
      </div>

      {/* Bilah Pencarian & Filter */}
      <div className="glass-card rounded-2xl p-3 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400 dark:text-zinc-500" />
          <input
            type="text"
            placeholder="Cari pesanan berdasarkan nama pelanggan, ID, tanggal, atau metode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-full bg-slate-100/90 dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 pl-9 pr-4 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedPillControl
            layoutId="revStatusFilterPill"
            size="sm"
            value={paymentFilter}
            onChange={setPaymentFilter}
            options={[
              { id: 'all', label: 'Semua' },
              { id: 'Pending', label: 'Menunggu' },
              { id: 'Paid', label: 'Lunas' },
            ]}
          />

          <div className="flex items-center gap-1">
            {PAYMENT_METHODS.map((method) => {
              const active = selectedMethods.includes(method.value);
              return (
                <button
                  key={method.value}
                  type="button"
                  onClick={() => toggleMethod(method.value)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border-slate-200 dark:border-zinc-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {method.label}
                </button>
              );
            })}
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
                <th className="py-3.5 px-4">ID PESANAN / TANGGAL</th>
                <th className="py-3.5 px-4">PELANGGAN &amp; LAYANAN</th>
                <th className="py-3.5 px-3 text-center">JML</th>
                <th className="py-3.5 px-4 text-right">TOTAL (RP)</th>
                <th className="py-3.5 px-3 text-center">METODE &amp; STATUS PEMBAYARAN</th>
                <th className="py-3.5 px-4 text-right text-emerald-600 dark:text-emerald-400">KAS (50%)</th>
                <th className="py-3.5 px-4 text-right text-violet-600 dark:text-violet-400">JAJAN (50%)</th>
                <th className="py-3.5 px-4 text-center">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-zinc-800/70">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400 dark:text-zinc-500">
                    Tidak ada pesanan yang cocok dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord, idx) => {
                  const isPaid = ord.paymentStatus === 'Paid';
                  const isExpanded = expandedRowId === ord.id;
                  return (
                    <Fragment key={`rev-row-${ord.id || idx}`}>
                      <AnimatedTableRow
                        index={idx}
                        className="hover:bg-slate-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="font-semibold tabular-nums-pro text-slate-900 dark:text-white">
                            {ord.id}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums-pro">
                            {formatDateIndo(ord.date)}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900 dark:text-white text-sm">
                            {ord.clientName}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            {ord.serviceType && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300">
                                <Layers className="w-2.5 h-2.5" />
                                {ord.serviceType}
                              </span>
                            )}
                            {ord.discountAmount && ord.discountAmount > 0 ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 tabular-nums-pro">
                                Diskon -{formatRupiah(ord.discountAmount)}
                              </span>
                            ) : null}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 dark:bg-zinc-800 font-semibold tabular-nums-pro text-slate-900 dark:text-white">
                            {ord.qty}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums-pro">
                          <div className="font-semibold text-slate-900 dark:text-white text-sm">
                            {formatRupiah(ord.totalRevenue)}
                          </div>
                          <div className="text-[10px] text-slate-400 dark:text-zinc-500">
                            HPP {formatRupiah(ord.modalHpp)}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="flex flex-col items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border whitespace-nowrap ${getMethodBadgeClass(
                                ord.paymentMethod
                              )}`}
                            >
                              {formatMethodLabel(ord.paymentMethod)}
                            </span>
                            <motion.button
                              whileTap={{ scale: 0.94 }}
                              type="button"
                              onClick={() => onTogglePaymentStatus && onTogglePaymentStatus(ord.id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border cursor-pointer whitespace-nowrap ${
                                isPaid
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800'
                                  : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800'
                              }`}
                            >
                              {isPaid ? (
                                <>
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>Lunas</span>
                                </>
                              ) : (
                                <>
                                  <Clock className="w-3 h-3" />
                                  <span>Menunggu</span>
                                </>
                              )}
                            </motion.button>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums-pro text-emerald-600 dark:text-emerald-400">
                          {formatRupiah(ord.businessFund)}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums-pro text-violet-600 dark:text-violet-400">
                          {formatRupiah(ord.personalFund)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => setExpandedRowId(isExpanded ? null : ord.id)}
                              className="p-1.5 rounded-full text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                              title="Lihat rincian"
                              aria-label="Lihat rincian"
                            >
                              <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform ${
                                  isExpanded ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditOrder(ord)}
                              className="p-1.5 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                              title="Ubah pesanan"
                              aria-label="Ubah pesanan"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteOrder(ord.id)}
                              className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                              title="Hapus pesanan"
                              aria-label="Hapus pesanan"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </AnimatedTableRow>
                      <AnimatePresence>
                        {isExpanded && (
                          <tr key={`rev-exp-${ord.id}`}>
                            <td colSpan={8} className="p-0 bg-slate-50/70 dark:bg-zinc-900/50">
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="px-6 py-3 flex flex-wrap items-center justify-between gap-4 text-[11px] tabular-nums-pro overflow-hidden"
                              >
                                <div className="text-slate-600 dark:text-zinc-300">
                                  <strong>Keterangan:</strong> {ord.serviceNotes || 'Perawatan standar'}
                                </div>
                                <div className="flex flex-wrap items-center gap-4">
                                  <span>
                                    Tarif: <strong>{formatRupiah(ord.basePrice ?? 35000)}</strong> &times; {ord.qty}
                                  </span>
                                  <span>
                                    HPP: <strong className="text-amber-600 dark:text-amber-400">{formatRupiah(ord.modalHpp)}</strong>
                                  </span>
                                  <span>
                                    Laba Bersih: <strong className="text-emerald-600 dark:text-emerald-400">{formatRupiah(ord.netProfit)}</strong>
                                  </span>
                                </div>
                              </motion.div>
                            </td>
                          </tr>
                        )}
                      </AnimatePresence>
                    </Fragment>
                  );
                })
              )}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 dark:border-zinc-800 bg-slate-50/90 dark:bg-zinc-900/90 font-semibold text-slate-900 dark:text-white tabular-nums-pro text-xs">
                <td colSpan={2} className="py-3.5 px-4 uppercase tracking-wider text-[11px]">
                  Total ({filteredOrders.length} Transaksi)
                </td>
                <td className="py-3.5 px-3 text-center">{totals.qty}</td>
                <td className="py-3.5 px-4 text-right">{formatRupiah(totals.revenue)}</td>
                <td className="py-3.5 px-3 text-center text-amber-600 dark:text-amber-400">
                  HPP {formatRupiah(totals.hpp)}
                </td>
                <td className="py-3.5 px-4 text-right text-emerald-600 dark:text-emerald-400">
                  {formatRupiah(totals.businessFund)}
                </td>
                <td className="py-3.5 px-4 text-right text-violet-600 dark:text-violet-400">
                  {formatRupiah(totals.personalFund)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Kartu Mobile */}
      <div className="md:hidden space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="glass-card rounded-3xl p-8 text-center text-xs text-slate-500">
            Belum ada pesanan ditemukan
          </div>
        ) : (
          filteredOrders.map((ord, idx) => {
            const isPaid = ord.paymentStatus === 'Paid';
            return (
              <AnimatedListItem key={`rev-card-${ord.id || idx}`} index={idx} className="glass-card rounded-3xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] tabular-nums-pro text-slate-500 dark:text-zinc-400">
                      {ord.id} &bull; {formatDateIndo(ord.date)}
                    </div>
                    <div className="font-semibold text-base text-slate-900 dark:text-white">{ord.clientName}</div>
                    {ord.serviceType && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300">
                        {ord.serviceType}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditOrder(ord)}
                      className="p-2 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 cursor-pointer"
                      aria-label="Ubah pesanan"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteOrder(ord.id)}
                      className="p-2 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 cursor-pointer"
                      aria-label="Hapus pesanan"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs tabular-nums-pro">
                  <div className="p-2.5 rounded-2xl glass-subcard">
                    <div className="text-[10px] text-slate-500 dark:text-zinc-400">Pemasukan ({ord.qty} Pasang)</div>
                    <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                      {formatRupiah(ord.totalRevenue)}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-2xl glass-subcard">
                    <div className="text-[10px] text-slate-500 dark:text-zinc-400">Dana HPP</div>
                    <div className="font-semibold text-amber-600 dark:text-amber-400 mt-0.5">
                      {formatRupiah(ord.modalHpp)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-zinc-800/80">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${getMethodBadgeClass(
                      ord.paymentMethod
                    )}`}
                  >
                    {formatMethodLabel(ord.paymentMethod)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onTogglePaymentStatus && onTogglePaymentStatus(ord.id)}
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                      isPaid
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800'
                        : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800'
                    }`}
                  >
                    {isPaid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                    <span>{isPaid ? 'Lunas' : 'Menunggu'}</span>
                  </button>
                </div>
              </AnimatedListItem>
            );
          })
        )}
      </div>
    </motion.div>
  );
}
