import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  ShieldCheck,
  Lock,
  Download,
  HardDrive,
  Clock,
  CheckCircle2,
  Edit3,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { RevenueOrder, PaymentMethod } from '../types';
import { formatRupiah, formatDateIndo } from '../utils/formatters';
import { SegmentedPillControl, SPRING_CARD } from './MotionPrimitives';
import { BackupModalTab } from './LocalBackupModal';
import { CountUp, Magnet, AnimatedTableRow, AnimatedListItem } from './reactbits';

interface StaffWorkbenchViewProps {
  orders: RevenueOrder[];
  onOpenAddModal: () => void;
  onOpenRoleModal: () => void;
  onOpenExportModal: () => void;
  onOpenBackupModal?: (tab?: BackupModalTab) => void;
  onTogglePaymentStatus: (orderId: string) => void;
  onEditOrder?: (order: RevenueOrder) => void;
}

export function StaffWorkbenchView({
  orders,
  onOpenAddModal,
  onOpenRoleModal,
  onOpenExportModal,
  onOpenBackupModal,
  onTogglePaymentStatus,
  onEditOrder,
}: StaffWorkbenchViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'Paid' | 'Pending'>('all');

  const formatMethodLabel = (method?: PaymentMethod) => {
    if (method === 'Bank Transfer') return 'Transfer Bank';
    if (method === 'QRIS') return 'QRIS';
    return 'Tunai';
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      const q = searchTerm.toLowerCase();
      const methodLabel = formatMethodLabel(ord.paymentMethod).toLowerCase();
      const matchesSearch =
        ord.clientName.toLowerCase().includes(q) ||
        ord.id.toLowerCase().includes(q) ||
        ord.date.includes(q) ||
        methodLabel.includes(q) ||
        (ord.serviceNotes && ord.serviceNotes.toLowerCase().includes(q));

      const matchesStatus =
        paymentFilter === 'all' ? true : (ord.paymentStatus || 'Pending') === paymentFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, paymentFilter]);

  const basicMetrics = useMemo(() => {
    const totalOrders = filteredOrders.length;
    const totalShoes = filteredOrders.reduce((acc, o) => acc + o.qty, 0);
    const totalRevenue = filteredOrders.reduce((acc, o) => acc + o.totalRevenue, 0);
    const pendingCount = filteredOrders.filter((o) => (o.paymentStatus || 'Pending') === 'Pending').length;
    const paidCount = filteredOrders.filter((o) => o.paymentStatus === 'Paid').length;
    return { totalOrders, totalShoes, totalRevenue, pendingCount, paidCount };
  }, [filteredOrders]);

  const getMethodClass = (method?: PaymentMethod) => {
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
      className="space-y-5 pb-14"
    >
      {/* Banner Operasional Staf */}
      <div className="glass-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display font-semibold tracking-tight text-base text-slate-900 dark:text-white">
                Operasional Staf
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                AKSES TERBATAS
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              Khusus untuk pencatatan pesanan pelanggan &amp; verifikasi pembayaran
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Magnet strength={0.16}>
            <motion.button
              id="btn-staff-add-order"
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

          {onOpenBackupModal && (
            <motion.button
              id="btn-staff-backup"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CARD}
              onClick={() => onOpenBackupModal('export')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <HardDrive className="w-3.5 h-3.5" />
              <span>Cadangkan &amp; Impor</span>
            </motion.button>
          )}

          <motion.button
            id="btn-staff-export-daily"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_CARD}
            onClick={onOpenExportModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Laporan Harian</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_CARD}
            onClick={onOpenRoleModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>PIN Pemilik</span>
          </motion.button>
        </div>
      </div>

      {/* Kartu Statistik Dasar Staf */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="glass-card rounded-2xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            PESANAN TERCATAT
          </div>
          <div className="font-display text-xl font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums-pro mt-0.5">
            <CountUp to={basicMetrics.totalOrders} formatter={(v) => `${v} Transaksi`} />
          </div>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            SEPATU DIPROSES
          </div>
          <div className="font-display text-xl font-semibold tracking-tight text-blue-600 dark:text-blue-400 tabular-nums-pro mt-0.5">
            <CountUp to={basicMetrics.totalShoes} formatter={(v) => `${v} Pasang`} />
          </div>
        </div>
        <div className="col-span-2 sm:col-span-1 glass-card rounded-2xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            TOTAL TERCATAT
          </div>
          <div className="font-display text-xl font-semibold tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums-pro mt-0.5">
            <CountUp to={basicMetrics.totalRevenue} formatter={(v) => formatRupiah(v)} />
          </div>
        </div>
      </div>

      {/* Pencarian & Filter Status */}
      <div className="glass-card rounded-2xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Cari pesanan berdasarkan nama pelanggan, ID, tanggal, atau metode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-full bg-slate-100/90 dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 pl-9 pr-4 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
          />
        </div>

        <SegmentedPillControl
          layoutId="staffStatusFilterPill"
          size="sm"
          value={paymentFilter}
          onChange={setPaymentFilter}
          options={[
            { id: 'all', label: 'Semua', badge: orders.length },
            { id: 'Pending', label: 'Menunggu', badge: basicMetrics.pendingCount },
            { id: 'Paid', label: 'Lunas', badge: basicMetrics.paidCount },
          ]}
        />
      </div>

      {/* Tabel Desktop */}
      <div className="hidden md:block glass-card rounded-3xl overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/70 text-slate-500 dark:text-zinc-400 uppercase tracking-wider text-[10px] font-semibold">
              <th className="py-3.5 px-4">ID PESANAN</th>
              <th className="py-3.5 px-4">TANGGAL</th>
              <th className="py-3.5 px-4">PELANGGAN &amp; LAYANAN</th>
              <th className="py-3.5 px-3 text-center">JML</th>
              <th className="py-3.5 px-4 text-right">TOTAL (RP)</th>
              <th className="py-3.5 px-4 text-center">METODE</th>
              <th className="py-3.5 px-4 text-center">STATUS PEMBAYARAN</th>
              {onEditOrder && <th className="py-3.5 px-3 text-center">AKSI</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/60 dark:divide-zinc-800/70">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={onEditOrder ? 8 : 7} className="py-10 text-center text-slate-400">
                  Tidak ada pesanan yang cocok dengan pencarian.
                </td>
              </tr>
            ) : (
              filteredOrders.map((ord, idx) => {
                const isPaid = ord.paymentStatus === 'Paid';
                return (
                  <AnimatedTableRow
                    key={`staff-ord-row-${ord.id || idx}`}
                    index={idx}
                    className="hover:bg-slate-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white tabular-nums-pro">
                      {ord.id}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-zinc-300 tabular-nums-pro">
                      {formatDateIndo(ord.date)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">{ord.clientName}</div>
                      {ord.serviceType && (
                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                          {ord.serviceType}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center font-semibold text-slate-900 dark:text-white tabular-nums-pro">
                      {ord.qty}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-slate-900 dark:text-white tabular-nums-pro">
                      {formatRupiah(ord.totalRevenue)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border whitespace-nowrap ${getMethodClass(
                          ord.paymentMethod
                        )}`}
                      >
                        {formatMethodLabel(ord.paymentMethod)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <motion.button
                        whileTap={{ scale: 0.94 }}
                        type="button"
                        onClick={() => onTogglePaymentStatus(ord.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer whitespace-nowrap ${
                          isPaid
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800'
                            : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800'
                        }`}
                      >
                        {isPaid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                        <span>{isPaid ? 'Lunas (Terverifikasi)' : 'Verifikasi • Tandai Lunas'}</span>
                      </motion.button>
                    </td>
                    {onEditOrder && (
                      <td className="py-3 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => onEditOrder(ord)}
                          className="p-1.5 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                          title="Ubah pesanan"
                          aria-label="Ubah pesanan"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </AnimatedTableRow>
                );
              })
            )}
          </tbody>
          <tfoot>
            <tr className="border-t border-slate-200 dark:border-zinc-800 bg-slate-50/90 dark:bg-zinc-900/90 font-semibold text-slate-900 dark:text-white tabular-nums-pro text-xs">
              <td colSpan={3} className="py-3.5 px-4 uppercase tracking-wider text-[11px]">
                Total ({filteredOrders.length} Transaksi)
              </td>
              <td className="py-3.5 px-3 text-center">{basicMetrics.totalShoes}</td>
              <td className="py-3.5 px-4 text-right">{formatRupiah(basicMetrics.totalRevenue)}</td>
              <td colSpan={onEditOrder ? 3 : 2} className="py-3.5 px-4 text-right text-[11px] text-slate-500">
                {basicMetrics.paidCount} Lunas &bull; {basicMetrics.pendingCount} Menunggu
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Kartu Mobile */}
      <div className="md:hidden space-y-3">
        {filteredOrders.map((ord, idx) => {
          const isPaid = ord.paymentStatus === 'Paid';
          return (
            <AnimatedListItem key={`staff-ord-card-${ord.id || idx}`} index={idx} className="glass-card rounded-3xl p-4 space-y-2.5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[11px] text-slate-500 tabular-nums-pro">
                    {ord.id} &bull; {formatDateIndo(ord.date)}
                  </div>
                  <div className="font-semibold text-sm text-slate-900 dark:text-white">{ord.clientName}</div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-xs font-semibold tabular-nums-pro">
                  {ord.qty} Pasang
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-zinc-800">
                <div className="font-display font-semibold text-base text-slate-900 dark:text-white tabular-nums-pro">
                  {formatRupiah(ord.totalRevenue)}
                </div>
                <button
                  type="button"
                  onClick={() => onTogglePaymentStatus(ord.id)}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                    isPaid
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800'
                      : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800'
                  }`}
                >
                  {isPaid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                  <span>{isPaid ? 'Lunas (Terverifikasi)' : 'Verifikasi • Tandai Lunas'}</span>
                </button>
              </div>
            </AnimatedListItem>
          );
        })}
      </div>
    </motion.div>
  );
}
