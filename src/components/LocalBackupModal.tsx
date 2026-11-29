import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  HardDrive,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Database,
  FileJson,
  FileSpreadsheet,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  Layers,
  Trash2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserRole, LocalBackupPayload } from '../types';
import {
  createLocalBackupPayload,
  restoreLocalBackupPayload,
  reseedSampleDataToLocal,
} from '../services/dbService';
import {
  downloadFullBackupJson,
  downloadSampleImportTemplate,
  parseImportFile,
  ParsedImportPreview,
} from '../utils/exportLogger';
import { formatDateIndo } from '../utils/formatters';
import {
  SpringModal,
  SegmentedPillControl,
  SpringSwitch,
  SPRING_CARD,
} from './MotionPrimitives';

export type BackupModalTab = 'export' | 'import';

interface LocalBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: BackupModalTab;
  role: UserRole;
  orderCount: number;
  bizCount: number;
  prsCount: number;
  staffCount: number;
  onNotify: (message: string) => void;
  isDemoMode?: boolean;
  demoBackupPayload?: LocalBackupPayload;
  onDemoRestore?: (payload: LocalBackupPayload, mode: 'replace' | 'merge') => {
    orders: number;
    biz: number;
    prs: number;
  };
  onDemoReseed?: () => void;
}

export function LocalBackupModal({
  isOpen,
  onClose,
  initialTab = 'export',
  role,
  orderCount,
  bizCount,
  prsCount,
  staffCount,
  onNotify,
  isDemoMode = false,
  demoBackupPayload,
  onDemoRestore,
  onDemoReseed,
}: LocalBackupModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [activeTab, setActiveTab] = useState<BackupModalTab>(initialTab);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const [preview, setPreview] = useState<ParsedImportPreview | null>(null);
  const [isReplaceMode, setIsReplaceMode] = useState(false);
  const [replaceConfirmed, setReplaceConfirmed] = useState(false);

  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setStatusMessage(null);
      setPreview(null);
      setIsReplaceMode(false);
      setReplaceConfirmed(false);
    }
  }, [isOpen, initialTab]);

  const handleDownloadBackup = async () => {
    setIsProcessing(true);
    setStatusMessage(null);
    try {
      const payload =
        isDemoMode && demoBackupPayload ? demoBackupPayload : await createLocalBackupPayload();
      downloadFullBackupJson(payload);
      setStatusMessage({
        type: 'success',
        text: isDemoMode
          ? `Simulasi cadangan data dummy diunduh (${payload.orders.length} pesanan, ${payload.kas_keluar.length} kas keluar, ${payload.jajan_keluar.length} uang jajan).`
          : `Cadangan penuh berhasil diunduh (${payload.orders.length} pesanan, ${payload.kas_keluar.length} kas keluar, ${payload.jajan_keluar.length} uang jajan).`,
      });
      onNotify(
        isDemoMode
          ? 'Data dummy demo berhasil diunduh (.json)'
          : 'Cadangan IndexedDB lokal berhasil diunduh (.json)'
      );
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal membuat file cadangan.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStageImportFile = async (file: File) => {
    setStatusMessage(null);
    setPreview(null);
    setReplaceConfirmed(false);
    setIsProcessing(true);

    try {
      const parsed = await parseImportFile(file);
      setPreview(parsed);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'File yang diunggah tidak dapat dibaca atau tidak valid.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!preview) return;
    if (role !== 'owner') {
      setStatusMessage({
        type: 'error',
        text: 'Hanya Pemilik yang diizinkan mengimpor atau memulihkan data ke IndexedDB lokal.',
      });
      return;
    }
    if (isReplaceMode && !replaceConfirmed) {
      setStatusMessage({
        type: 'error',
        text: 'Centang kotak konfirmasi sebelum menimpa seluruh data lokal.',
      });
      return;
    }

    setIsProcessing(true);
    setStatusMessage(null);

    try {
      const mode = isReplaceMode ? 'replace' : 'merge';
      const counts =
        isDemoMode && onDemoRestore
          ? onDemoRestore(preview.payload, mode)
          : await restoreLocalBackupPayload(preview.payload, mode);
      const modeLabel = isReplaceMode ? 'Pulihkan Penuh (Timpa Semua)' : 'Gabungkan Data';
      const msg = isDemoMode
        ? `Simulasi impor demo (${modeLabel}): ${counts.orders} pesanan, ${counts.biz} kas keluar, ${counts.prs} uang jajan.`
        : `Impor selesai melalui mode ${modeLabel}: ${counts.orders} pesanan, ${counts.biz} kas keluar, ${counts.prs} uang jajan.`;
      setStatusMessage({ type: 'success', text: msg });
      setPreview(null);
      setReplaceConfirmed(false);
      onNotify(msg);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan data impor ke IndexedDB.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleStageImportFile(file);
  };

  const handleReseedSamples = async () => {
    if (role !== 'owner') return;
    setIsProcessing(true);
    setStatusMessage(null);
    try {
      if (isDemoMode && onDemoReseed) {
        onDemoReseed();
        setStatusMessage({
          type: 'success',
          text: 'Dataset dummy demo berhasil diatur ulang.',
        });
        onNotify('Dataset contoh demo dimuat ulang');
        return;
      }
      await reseedSampleDataToLocal();
      setStatusMessage({
        type: 'success',
        text: 'Dataset bawaan berhasil dipulihkan ke IndexedDB lokal.',
      });
      onNotify('Dataset contoh berhasil dimuat ulang ke IndexedDB');
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memuat ulang data contoh.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  return (
    <SpringModal
      isOpen={isOpen}
      onClose={onClose}
      cardId="local-backup-modal-card"
      maxWidthClass="max-w-xl"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200/80 dark:border-zinc-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <HardDrive className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-semibold tracking-tight text-base text-slate-900 dark:text-white">
              Cadangkan &amp; Pemulihan Data
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Snapshot lokal IndexedDB &bull; Mendukung file JSON, Excel, dan CSV
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
          aria-label="Tutup modal cadangan"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Animated Spring Tab Switcher */}
      <div className="px-5 pt-4">
        <SegmentedPillControl
          layoutId="backupModalMainTabPill"
          value={activeTab}
          onChange={(tab) => {
            setActiveTab(tab);
            setStatusMessage(null);
          }}
          className="w-full grid grid-cols-2"
          options={[
            {
              id: 'export',
              label: 'Ekspor / Cadangkan',
              icon: <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />,
            },
            {
              id: 'import',
              label: 'Impor / Pulihkan',
              icon: <Upload className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
            },
          ]}
        />
      </div>

      {/* Body */}
      <div className="p-5 space-y-4 overflow-y-auto overscroll-contain">
        {/* Feedback Banner */}
        <AnimatePresence>
          {statusMessage && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className={`p-3.5 rounded-2xl text-xs flex items-start gap-2.5 border ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span className="font-medium leading-relaxed">{statusMessage.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {activeTab === 'export' ? (
            <motion.div
              key="tab-export"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              {/* IndexedDB Summary */}
              <div className="p-4 rounded-2xl glass-subcard space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-zinc-200 flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    MarkicuTerminalDB (IndexedDB)
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300">
                    Aktif &bull; Lokal
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center tabular-nums-pro">
                  <div className="p-2.5 rounded-xl bg-white/85 dark:bg-zinc-900/85">
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400">Pesanan</div>
                    <div className="font-display text-base font-semibold text-slate-900 dark:text-white">
                      {orderCount}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/85 dark:bg-zinc-900/85">
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400">Kas Keluar</div>
                    <div className="font-display text-base font-semibold text-rose-600 dark:text-rose-400">
                      {bizCount}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/85 dark:bg-zinc-900/85">
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400">Uang Jajan</div>
                    <div className="font-display text-base font-semibold text-violet-600 dark:text-violet-400">
                      {prsCount}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/85 dark:bg-zinc-900/85">
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400">PIN Staf</div>
                    <div className="font-display text-base font-semibold text-amber-600 dark:text-amber-400">
                      {staffCount}
                    </div>
                  </div>
                </div>
              </div>

              {/* Download Full JSON Snapshot */}
              <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                    <FileJson className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    Ekspor Snapshot JSON Lengkap
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
                    Unduh seluruh isi IndexedDB (pesanan, biaya, akun staf &amp; target dana) ke dalam satu file{' '}
                    <span className="font-semibold text-blue-700 dark:text-blue-300">.json</span> portabel.
                  </p>
                </div>
                <motion.button
                  id="btn-download-json-backup"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_CARD}
                  type="button"
                  disabled={isProcessing}
                  onClick={handleDownloadBackup}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-md shadow-blue-600/20 cursor-pointer shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh Cadangan (.json)</span>
                </motion.button>
              </div>

              {role === 'owner' && (
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-slate-500 dark:text-zinc-400">
                    Ingin menguji aplikasi dengan data contoh bawaan?
                  </span>
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={handleReseedSamples}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-200 dark:hover:bg-zinc-700 cursor-pointer shrink-0"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
                    <span>Muat Data Contoh</span>
                  </button>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="tab-import"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              {role !== 'owner' ? (
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Fitur Impor &amp; Pemulihan Data hanya tersedia untuk akun Pemilik. Beralihlah ke mode Pemilik untuk memulihkan data IndexedDB lokal.
                  </span>
                </div>
              ) : (
                <>
                  {/* Drag-and-Drop Zone */}
                  <motion.div
                    whileHover={{ scale: 1.005 }}
                    animate={{
                      scale: isDragging ? 1.015 : 1,
                    }}
                    transition={SPRING_CARD}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`p-6 rounded-2xl border-2 border-dashed text-center cursor-pointer transition-colors ${
                      isDragging
                        ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/40'
                        : 'border-slate-300 dark:border-zinc-700 hover:border-blue-400 glass-subcard'
                    }`}
                  >
                    <input
                      id="input-import-backup-file"
                      ref={fileInputRef}
                      type="file"
                      accept=".json,.xlsx,.xls,.csv,application/json,text/csv"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleStageImportFile(file);
                        e.target.value = '';
                      }}
                    />
                    <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-2.5">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      Seret file cadangan ke sini atau klik untuk memilih (.json, .xlsx, .csv)
                    </div>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                      Mendukung file cadangan <strong>.json</strong> maupun ekspor laporan <strong>.xlsx / .csv</strong>
                    </p>
                  </motion.div>

                  {/* Download Sample Template Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl glass-subcard text-xs">
                    <span className="text-slate-600 dark:text-zinc-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      Ingin mencoba impor dengan file contoh yang aman?
                    </span>
                    <button
                      id="btn-download-sample-template"
                      type="button"
                      onClick={downloadSampleImportTemplate}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-blue-600 dark:text-blue-400 font-semibold hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      <span>Unduh Contoh Format</span>
                    </button>
                  </div>

                  {/* Pre-Import Validation & Preview Card */}
                  <AnimatePresence>
                    {preview && (
                      <motion.div
                        id="import-preview-card"
                        initial={{ opacity: 0, y: 12, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.98 }}
                        transition={SPRING_CARD}
                        className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/70 space-y-3.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                              {preview.fileFormat === 'json' ? (
                                <FileJson className="w-4 h-4" />
                              ) : (
                                <FileSpreadsheet className="w-4 h-4" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                {preview.fileName}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums-pro">
                                {preview.fileFormat.toUpperCase()} &bull; {formatFileSize(preview.fileSizeBytes)} &bull;{' '}
                                {formatDateIndo(preview.payload.exportedAt.split('T')[0])}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setPreview(null);
                              setReplaceConfirmed(false);
                            }}
                            className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="Hapus file pratinjau"
                            aria-label="Hapus file pratinjau"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Detected Record Counts */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center tabular-nums-pro">
                          <div className="p-2 rounded-xl bg-white/85 dark:bg-zinc-900/85">
                            <div className="text-[10px] text-slate-500">Pesanan</div>
                            <div className="font-display text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                              {preview.counts.orders}
                            </div>
                          </div>
                          <div className="p-2 rounded-xl bg-white/85 dark:bg-zinc-900/85">
                            <div className="text-[10px] text-slate-500">Kas Keluar</div>
                            <div className="font-display text-sm font-semibold text-rose-600 dark:text-rose-400">
                              {preview.counts.biz}
                            </div>
                          </div>
                          <div className="p-2 rounded-xl bg-white/85 dark:bg-zinc-900/85">
                            <div className="text-[10px] text-slate-500">Uang Jajan</div>
                            <div className="font-display text-sm font-semibold text-violet-600 dark:text-violet-400">
                              {preview.counts.prs}
                            </div>
                          </div>
                          <div className="p-2 rounded-xl bg-white/85 dark:bg-zinc-900/85">
                            <div className="text-[10px] text-slate-500">PIN Staf</div>
                            <div className="font-display text-sm font-semibold text-amber-600 dark:text-amber-400">
                              {preview.counts.staff}
                            </div>
                          </div>
                        </div>

                        {/* Animated Spring Restore Mode Toggle */}
                        <div className="p-3 rounded-xl bg-white/85 dark:bg-zinc-900/85 border border-slate-200/80 dark:border-zinc-800 space-y-2.5">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                                <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                <span>
                                  {isReplaceMode
                                    ? 'Timpa Semua Data (Pulihkan Penuh)'
                                    : 'Gabungkan Data (Smart Merge)'}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                                {isReplaceMode
                                  ? 'Menghapus catatan IndexedDB lokal yang ada sebelum memulihkan file ini.'
                                  : 'Mempertahankan data yang ada lalu menambah/memperbarui berdasarkan ID tanpa kehilangan data.'}
                              </div>
                            </div>

                            <SpringSwitch
                              id="switch-restore-mode"
                              checked={isReplaceMode}
                              onChange={(val) => {
                                setIsReplaceMode(val);
                                setReplaceConfirmed(false);
                              }}
                              ariaLabel="Ubah mode antara Gabungkan Data atau Timpa Semua Data"
                              activeColorClass="bg-rose-600 shadow-rose-500/30"
                              inactiveColorClass="bg-emerald-600 shadow-emerald-500/30"
                            />
                          </div>

                          {/* Safety confirmation step for Full Restore */}
                          <AnimatePresence>
                            {isReplaceMode && (
                              <motion.label
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="flex items-start gap-2 pt-2 border-t border-slate-200 dark:border-zinc-800 text-[11px] text-rose-700 dark:text-rose-300 cursor-pointer select-none overflow-hidden"
                              >
                                <input
                                  id="checkbox-confirm-replace"
                                  type="checkbox"
                                  checked={replaceConfirmed}
                                  onChange={(e) => setReplaceConfirmed(e.target.checked)}
                                  className="mt-0.5 rounded accent-rose-600 cursor-pointer"
                                />
                                <span className="flex items-center gap-1 font-medium">
                                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                  Saya yakin ingin menimpa seluruh catatan IndexedDB saat ini dengan file ini.
                                </span>
                              </motion.label>
                            )}
                          </AnimatePresence>
                        </div>

                        <motion.button
                          id="btn-confirm-import-data"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.97 }}
                          transition={SPRING_CARD}
                          type="button"
                          disabled={isProcessing || (isReplaceMode && !replaceConfirmed)}
                          onClick={handleConfirmImport}
                          className={`w-full py-2.5 px-4 rounded-full text-white text-xs font-semibold shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                            isReplaceMode
                              ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20'
                              : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>
                            {isProcessing
                              ? 'Memulihkan ke IndexedDB...'
                              : isReplaceMode
                              ? 'Konfirmasi Timpa Semua Data'
                              : 'Konfirmasi Impor Gabungan'}
                          </span>
                        </motion.button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-200/80 dark:border-zinc-800/80 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2 rounded-full bg-slate-100 dark:bg-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-200 cursor-pointer"
        >
          Tutup
        </button>
      </div>
    </SpringModal>
  );
}
