import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Calculator,
  Check,
  AlertCircle,
  Clock,
  CheckCircle2,
  BadgePercent,
  Layers,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  calculateOrderMetrics,
  calculateRevenueTotal,
  formatRupiah,
  HPP_RATE_PER_SHOE,
  STANDARD_SERVICES,
} from '../utils/formatters';
import { RevenueOrder, UserRole, PaymentMethod, PaymentStatus } from '../types';
import {
  SpringModal,
  SegmentedPillControl,
  AnimatedNumber,
  SPRING_CARD,
} from './MotionPrimitives';

interface OrderEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitOrder: (order: RevenueOrder) => void | Promise<void>;
  existingOrderToEdit?: RevenueOrder | null;
  role?: UserRole;
}

export function OrderEntryModal({
  isOpen,
  onClose,
  onSubmitOrder,
  existingOrderToEdit,
  role = 'owner',
}: OrderEntryModalProps) {
  const [date, setDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [clientName, setClientName] = useState('');
  const [qty, setQty] = useState<number>(1);
  const [serviceType, setServiceType] = useState<string>('Signature Deep Care');
  const [basePrice, setBasePrice] = useState<number>(35000);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Pending');
  const [serviceNotes, setServiceNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (existingOrderToEdit) {
      setDate(existingOrderToEdit.date || new Date().toISOString().split('T')[0]);
      setClientName(existingOrderToEdit.clientName || '');
      const legacyQty = (existingOrderToEdit as unknown as { numberOfShoes?: number }).numberOfShoes;
      const validQty = Math.max(1, Number(existingOrderToEdit.qty) || Number(legacyQty) || 1);
      setQty(validQty);
      const matchedService = STANDARD_SERVICES.find(
        (s) => s.name === existingOrderToEdit.serviceType
      );
      setServiceType(
        existingOrderToEdit.serviceType || (matchedService ? matchedService.name : 'Signature Deep Care')
      );

      const parsedBasePrice =
        typeof existingOrderToEdit.basePrice === 'number' && !isNaN(existingOrderToEdit.basePrice)
          ? existingOrderToEdit.basePrice
          : matchedService
          ? matchedService.basePrice
          : validQty > 0
          ? Math.round((Number(existingOrderToEdit.totalRevenue) || 0) / validQty)
          : 35000;
      setBasePrice(parsedBasePrice || 35000);
      setDiscountAmount(Number(existingOrderToEdit.discountAmount) || 0);
      setPaymentMethod(existingOrderToEdit.paymentMethod || 'Cash');
      setPaymentStatus(existingOrderToEdit.paymentStatus || 'Pending');
      const legacyNotes = (existingOrderToEdit as unknown as { notes?: string }).notes;
      setServiceNotes(existingOrderToEdit.serviceNotes || legacyNotes || '');
    } else {
      setDate(new Date().toISOString().split('T')[0]);
      setClientName('');
      setQty(1);
      setServiceType('Signature Deep Care');
      setBasePrice(35000);
      setDiscountAmount(0);
      setPaymentMethod('Cash');
      setPaymentStatus('Pending');
      setServiceNotes('');
    }
    setError(null);
  }, [existingOrderToEdit, isOpen]);

  const handleServiceChange = (selectedName: string) => {
    setServiceType(selectedName);
    const service = STANDARD_SERVICES.find((s) => s.name === selectedName);
    if (service) {
      setBasePrice(service.basePrice);
    }
  };

  const totalRevenue = useMemo(
    () => calculateRevenueTotal(basePrice, qty, discountAmount),
    [basePrice, qty, discountAmount]
  );

  const metrics = useMemo(() => calculateOrderMetrics(qty, totalRevenue), [qty, totalRevenue]);

  const [saving,setSaving]=useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) {
      setError('Nama pelanggan wajib diisi');
      return;
    }
    if (qty < 1) {
      setError('Jumlah sepatu minimal 1 pasang');
      return;
    }
    if (basePrice < 0) {
      setError('Harga dasar tidak boleh bernilai negatif');
      return;
    }
    if (discountAmount < 0) {
      setError('Nominal diskon tidak boleh bernilai negatif');
      return;
    }
    if (discountAmount > basePrice * qty) {
      setError('Diskon tidak boleh melebihi subtotal (Harga Dasar × Jumlah)');
      return;
    }

    if(saving)return;setSaving(true);
    const orderId = existingOrderToEdit ? existingOrderToEdit.id : `ORD-${crypto.randomUUID()}`;
    try { await onSubmitOrder({
      cloudRevision:existingOrderToEdit?.cloudRevision,
      id: orderId,
      date,
      clientName: clientName.trim() || 'Pelanggan',
      serviceType,
      basePrice,
      discountAmount,
      qty,
      totalRevenue,
      paymentMethod,
      paymentStatus,
      serviceNotes: serviceNotes.trim(),
      ...metrics,
    });
    onClose();
    } catch(e) {setError(e instanceof Error?e.message:'Gagal menyimpan pesanan.');} finally {setSaving(false);}
  };

  return (
    <SpringModal isOpen={isOpen} onClose={onClose} cardId="order-modal-card" maxWidthClass="max-w-lg">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200/80 dark:border-zinc-800/80">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            {role === 'staff' ? 'Operasional Staf • Input Pesanan' : 'Tabel 1 • Buku Pemasukan'}
          </span>
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            {existingOrderToEdit ? 'Ubah Pesanan' : 'Pesanan Baru'}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          aria-label="Tutup modal pesanan"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 overscroll-contain">
        {error && (
          <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1.5 uppercase">
              Tanggal *
            </label>
            <input
              type="date"
              id="input-order-date"
              required
              value={date || ''}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-2xl glass-subcard px-3.5 py-2 text-sm text-slate-900 dark:text-white font-medium tabular-nums-pro focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1.5 uppercase">
              Jumlah Sepatu *
            </label>
            <input
              type="number"
              id="input-order-qty"
              min="1"
              step="1"
              required
              value={qty ?? 1}
              onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="w-full rounded-2xl glass-subcard px-3.5 py-2 text-sm text-slate-900 dark:text-white font-medium tabular-nums-pro focus:outline-none focus:border-blue-500"
            />
            {role === 'owner' ? (
              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium tabular-nums-pro mt-1 block">
                HPP: {qty} &times; {formatRupiah(HPP_RATE_PER_SHOE)} = {formatRupiah(qty * HPP_RATE_PER_SHOE)}
              </span>
            ) : (
              <span className="text-[10px] text-slate-500 mt-1 block">Total pasang sepatu</span>
            )}
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1.5 uppercase">
            Nama Pelanggan *
          </label>
          <input
            type="text"
            id="input-order-client"
            required
            placeholder="Contoh: Dimas Handoko"
            value={clientName || ''}
            onChange={(e) => setClientName(e.target.value)}
            className="w-full rounded-2xl glass-subcard px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Service & Auto-Pricing */}
        <div className="p-4 rounded-2xl glass-subcard space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1.5 uppercase flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-blue-500" />
                  Jenis Layanan *
                </span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400">Harga Otomatis</span>
              </label>
              <select
                id="select-service-type"
                required
                value={serviceType || 'Signature Deep Care'}
                onChange={(e) => handleServiceChange(e.target.value)}
                className="w-full rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 px-3 py-2 text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                {STANDARD_SERVICES.map((srv) => (
                  <option key={srv.id} value={srv.name}>
                    {srv.name} &bull; {formatRupiah(srv.basePrice)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1.5 uppercase block">
                Harga Dasar (Rp / Pasang) *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-xs font-medium tabular-nums-pro text-slate-400">Rp</span>
                <input
                  type="number"
                  id="input-base-price"
                  min="0"
                  step="1"
                  required
                  value={basePrice ?? 0}
                  onChange={(e) => setBasePrice(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white font-medium tabular-nums-pro focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/70 dark:border-zinc-800">
            <div>
              <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1.5 uppercase flex items-center gap-1">
                <BadgePercent className="w-3.5 h-3.5 text-amber-500" />
                Diskon (Rp)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-xs font-medium tabular-nums-pro text-slate-400">Rp</span>
                <input
                  type="number"
                  id="input-discount-amount"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={discountAmount === 0 ? '' : discountAmount ?? ''}
                  onChange={(e) => setDiscountAmount(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 pl-9 pr-3 py-2 text-sm text-amber-600 dark:text-amber-300 font-medium tabular-nums-pro focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="flex flex-wrap gap-1 mt-1.5">
                {[0, 5000, 10000, 15000].map((d) => (
                  <button
                    type="button"
                    key={d}
                    onClick={() => setDiscountAmount(d)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-medium tabular-nums-pro border cursor-pointer transition-colors ${
                      discountAmount === d
                        ? 'bg-amber-500 text-white border-amber-500 font-bold'
                        : 'bg-white dark:bg-zinc-900 text-slate-500 dark:text-zinc-400 border-slate-200 dark:border-zinc-700'
                    }`}
                  >
                    {d === 0 ? 'Tanpa Diskon' : `-${formatRupiah(d)}`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1.5 uppercase">
                Total Pemasukan
              </span>
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/70">
                <div className="text-lg font-display font-semibold tracking-tight text-emerald-700 dark:text-emerald-300 tabular-nums-pro">
                  <AnimatedNumber value={totalRevenue} formatter={(v) => formatRupiah(v)} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Method & Spring Status Toggle */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-4 rounded-2xl glass-subcard">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1.5 uppercase">
              Metode Pembayaran *
            </label>
            <select
              id="select-payment-method"
              required
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              className="w-full rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 px-3 py-2 text-sm text-slate-900 dark:text-white font-medium focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="Cash">Tunai</option>
              <option value="QRIS">QRIS</option>
              <option value="Bank Transfer">Transfer Bank</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1.5 uppercase">
              Status Pembayaran
            </label>
            <SegmentedPillControl
              layoutId="orderModalPaymentStatusPill"
              value={paymentStatus}
              onChange={setPaymentStatus}
              className="w-full justify-between"
              options={[
                { id: 'Pending', label: 'Menunggu', icon: <Clock className="w-3.5 h-3.5 text-amber-500" /> },
                { id: 'Paid', label: 'Lunas', icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> },
              ]}
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1.5 uppercase">
            Catatan Sepatu &amp; Layanan
          </label>
          <input
            type="text"
            id="input-order-notes"
            placeholder="Contoh: Jordan 1 High Unyellowing + Deep Clean"
            value={serviceNotes || ''}
            onChange={(e) => setServiceNotes(e.target.value)}
            className="w-full rounded-2xl glass-subcard px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Owner-Only Automated Calculation Preview */}
        {role === 'owner' && (
          <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-blue-700 dark:text-blue-300 uppercase">
              <span className="flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5" />
                Rincian Perhitungan Otomatis
              </span>
              <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white text-[9px]">Langsung</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-medium tabular-nums-pro">
              <div className="p-2.5 rounded-xl bg-white/80 dark:bg-zinc-900/80">
                <div className="text-[10px] text-slate-500">Modal HPP</div>
                <div className="font-bold text-amber-600 dark:text-amber-400">
                  {formatRupiah(metrics.modalHpp)}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/80 dark:bg-zinc-900/80">
                <div className="text-[10px] text-slate-500">Laba Bersih</div>
                <div className="font-bold text-slate-900 dark:text-white">
                  {formatRupiah(metrics.netProfit)}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/80 dark:bg-zinc-900/80">
                <div className="text-[10px] text-slate-500">Kas Markicu (50%)</div>
                <div className="font-bold text-emerald-600 dark:text-emerald-400">
                  {formatRupiah(metrics.businessFund)}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/80 dark:bg-zinc-900/80">
                <div className="text-[10px] text-slate-500">Uang Jajan (50%)</div>
                <div className="font-bold text-violet-600 dark:text-violet-400">
                  {formatRupiah(metrics.personalFund)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-slate-100 dark:bg-zinc-800 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            Batal
          </button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_CARD}
            type="submit"
            disabled={saving}
            id="btn-submit-order"
            className="flex items-center gap-1.5 px-5 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/25 cursor-pointer"
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            <span>{existingOrderToEdit ? 'Simpan Perubahan' : 'Catat Pesanan'}</span>
          </motion.button>
        </div>
      </form>
    </SpringModal>
  );
}
