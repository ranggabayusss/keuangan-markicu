import { useState, useMemo } from 'react';
import {
  X,
  Download,
  Calendar,
  FileSpreadsheet,
  FileText,
  FileJson,
  Lock,
  Unlock,
  CheckSquare,
  Square,
  Building2,
  Coffee,
  ReceiptText,
  AlertCircle,
  HardDrive,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { RevenueOrder, BusinessExpense, PersonalExpense, UserRole } from '../types';
import {
  DateFilterPreset,
  ExportFilterOptions,
  ExportCategoriesSelection,
  filterByDateRange,
  generateDailyLogExport,
} from '../utils/exportLogger';
import { formatRupiah } from '../utils/formatters';
import { SpringModal, SegmentedPillControl, SPRING_CARD } from './MotionPrimitives';

interface DailyLogExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  role: UserRole;
  revenues: RevenueOrder[];
  businessExpenses: BusinessExpense[];
  personalExpenses: PersonalExpense[];
  onExportSuccess?: (count: number, formatName: string) => void;
  onOpenBackupModal?: () => void;
}

export function DailyLogExportModal({
  isOpen,
  onClose,
  role,
  revenues,
  businessExpenses,
  personalExpenses,
  onExportSuccess,
  onOpenBackupModal,
}: DailyLogExportModalProps) {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  const [preset, setPreset] = useState<DateFilterPreset>('today');
  const [startDate, setStartDate] = useState<string>(todayStr);
  const [endDate, setEndDate] = useState<string>(todayStr);
  const [format, setFormat] = useState<'xlsx' | 'csv' | 'json'>('xlsx');
  const [isExporting, setIsExporting] = useState(false);

  const [includeRevenue, setIncludeRevenue] = useState(true);
  const [includeBizExpenses, setIncludeBizExpenses] = useState(true);
  const [includePrsExpenses, setIncludePrsExpenses] = useState(true);

  const filterOptions: ExportFilterOptions = { preset, startDate, endDate };

  const filteredRevenues = filterByDateRange(revenues, filterOptions);
  const filteredBizExpenses = filterByDateRange(businessExpenses, filterOptions);
  const filteredPrsExpenses = filterByDateRange(personalExpenses, filterOptions);

  const totalFilteredShoes = filteredRevenues.reduce((acc, o) => acc + o.qty, 0);
  const totalFilteredRevenueRp = filteredRevenues.reduce((acc, o) => acc + o.totalRevenue, 0);
  const totalFilteredBizExpenseRp = filteredBizExpenses.reduce((acc, b) => acc + b.amount, 0);
  const totalFilteredPrsExpenseRp = filteredPrsExpenses.reduce((acc, p) => acc + p.amount, 0);

  const effectiveCategories: ExportCategoriesSelection = {
    revenueOrders: role === 'owner' ? includeRevenue : true,
    businessExpenses: role === 'owner' ? includeBizExpenses : false,
    personalExpenses: role === 'owner' ? includePrsExpenses : false,
  };

  const handleDownload = () => {
    if (
      role === 'owner' &&
      !effectiveCategories.revenueOrders &&
      !effectiveCategories.businessExpenses &&
      !effectiveCategories.personalExpenses
    ) {
      return;
    }

    setIsExporting(true);
    try {
      const result = generateDailyLogExport({
        role,
        format,
        options: filterOptions,
        revenues,
        businessExpenses,
        personalExpenses,
        categories: effectiveCategories,
      });

      if (onExportSuccess) {
        const totalItems = result.exportedOrders + result.exportedBizExp + result.exportedPrsExp;
        onExportSuccess(totalItems, format.toUpperCase());
      }
      onClose();
    } catch (err) {
      console.error('Gagal mengekspor laporan:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const presetButtons: { id: DateFilterPreset; label: string }[] = [
    { id: 'today', label: 'Hari Ini' },
    { id: 'yesterday', label: 'Kemarin' },
    { id: 'last7days', label: '7 Hari' },
    { id: 'this_month', label: 'Bulan Ini' },
    { id: 'all', label: 'Semua' },
    { id: 'custom', label: 'Kustom' },
  ];

  return (
    <SpringModal isOpen={isOpen} onClose={onClose} cardId="export-daily-log-card" maxWidthClass="max-w-xl">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200/80 dark:border-zinc-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                Unduh Laporan Arus Kas
              </h3>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase inline-flex items-center gap-1 ${
                  role === 'owner'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                }`}
              >
                {role === 'owner' ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                <span>{role === 'owner' ? 'Pemilik' : 'Staf'}</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {role === 'owner'
                ? 'Ekspor data pemasukan, kas keluar, dan uang jajan secara lokal'
                : 'Ekspor laporan pesanan pelanggan shift Anda secara lokal'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
          aria-label="Tutup modal laporan harian"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Body */}
      <div className="p-5 space-y-4 overflow-y-auto overscroll-contain">
        {/* Step 1: Date Range */}
        <div className="space-y-2">
          <label className="text-[11px] font-bold uppercase text-slate-600 dark:text-zinc-400 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-blue-600" />
            1. Periode Transaksi
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {presetButtons.map((btn) => (
              <button
                type="button"
                key={btn.id}
                id={`preset-${btn.id}`}
                onClick={() => setPreset(btn.id)}
                className={`py-1.5 px-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                  preset === btn.id
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border-slate-200 dark:border-zinc-800'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {preset === 'custom' && (
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <input
                type="date"
                id="input-export-start-date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-2xl glass-subcard px-3 py-1.5 text-xs font-semibold tabular-nums-pro"
              />
              <input
                type="date"
                id="input-export-end-date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-2xl glass-subcard px-3 py-1.5 text-xs font-semibold tabular-nums-pro"
              />
            </div>
          )}
        </div>

        {/* Step 2: Categories */}
        <div className="space-y-2">
          <label className="text-[11px] font-bold uppercase text-slate-600 dark:text-zinc-400 block">
            2. Kategori Data
          </label>

          <div className="space-y-2 text-xs">
            <div
              onClick={() => role === 'owner' && setIncludeRevenue((v) => !v)}
              className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                role === 'owner' ? 'cursor-pointer' : ''
              } ${
                effectiveCategories.revenueOrders
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                  : 'glass-subcard opacity-60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {role === 'owner' ? (
                  includeRevenue ? (
                    <CheckSquare className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400" />
                  )
                ) : (
                  <ReceiptText className="w-4 h-4 text-emerald-600" />
                )}
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">Pemasukan &amp; Pesanan</div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums-pro">
                    {filteredRevenues.length} Pesanan ({totalFilteredShoes} Pasang)
                  </div>
                </div>
              </div>
              {role === 'owner' && (
                <span className="font-bold font-semibold tabular-nums-pro text-emerald-600 dark:text-emerald-400">
                  {formatRupiah(totalFilteredRevenueRp)}
                </span>
              )}
            </div>

            {role === 'owner' ? (
              <>
                <div
                  onClick={() => setIncludeBizExpenses((v) => !v)}
                  className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                    includeBizExpenses
                      ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800'
                      : 'glass-subcard opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {includeBizExpenses ? (
                      <CheckSquare className="w-4 h-4 text-rose-600" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400" />
                    )}
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-rose-500" />
                        Kas Keluar (Biaya Bisnis)
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums-pro">
                        {filteredBizExpenses.length} Transaksi
                      </div>
                    </div>
                  </div>
                  <span className="font-bold font-semibold tabular-nums-pro text-rose-600 dark:text-rose-400">
                    -{formatRupiah(totalFilteredBizExpenseRp)}
                  </span>
                </div>

                <div
                  onClick={() => setIncludePrsExpenses((v) => !v)}
                  className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                    includePrsExpenses
                      ? 'bg-violet-50/70 dark:bg-violet-950/30 border-violet-200 dark:border-violet-800'
                      : 'glass-subcard opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {includePrsExpenses ? (
                      <CheckSquare className="w-4 h-4 text-violet-600" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400" />
                    )}
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Coffee className="w-3.5 h-3.5 text-violet-500" />
                        Uang Jajan (Pengeluaran Pribadi)
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums-pro">
                        {filteredPrsExpenses.length} Transaksi
                      </div>
                    </div>
                  </div>
                  <span className="font-bold font-semibold tabular-nums-pro text-violet-600 dark:text-violet-400">
                    -{formatRupiah(totalFilteredPrsExpenseRp)}
                  </span>
                </div>
              </>
            ) : (
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-[11px] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Ekspor untuk Staf dibatasi hanya untuk data pesanan pelanggan. Data kas keluar, Modal HPP, dan laba bersih tetap terjaga kerahasiaannya.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Step 3: Format */}
        <div className="space-y-2">
          <label className="text-[11px] font-bold uppercase text-slate-600 dark:text-zinc-400 block">
            3. Format File Ekspor
          </label>
          <SegmentedPillControl
            layoutId="exportModalFormatPill"
            value={format}
            onChange={setFormat}
            className="w-full grid grid-cols-3"
            options={[
              { id: 'xlsx', label: 'Excel (.xlsx)', icon: <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" /> },
              { id: 'csv', label: 'CSV (.csv)', icon: <FileText className="w-3.5 h-3.5 text-blue-500" /> },
              { id: 'json', label: 'JSON (.json)', icon: <FileJson className="w-3.5 h-3.5 text-violet-500" /> },
            ]}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-200/80 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-slate-100 dark:bg-zinc-800 text-xs font-semibold text-slate-600 dark:text-zinc-300 cursor-pointer"
          >
            Batal
          </button>
          {onOpenBackupModal && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenBackupModal();
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-semibold cursor-pointer"
            >
              <HardDrive className="w-3.5 h-3.5" />
              <span>Cadangan Penuh</span>
            </button>
          )}
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          transition={SPRING_CARD}
          type="button"
          id="btn-confirm-download-daily-log"
          onClick={handleDownload}
          disabled={
            isExporting ||
            (role === 'owner' &&
              !effectiveCategories.revenueOrders &&
              !effectiveCategories.businessExpenses &&
              !effectiveCategories.personalExpenses)
          }
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 cursor-pointer disabled:opacity-50"
        >
          <Download className="w-4 h-4 stroke-[2.5]" />
          <span>{isExporting ? 'Mengekspor...' : `Unduh (.${format})`}</span>
        </motion.button>
      </div>
    </SpringModal>
  );
}
