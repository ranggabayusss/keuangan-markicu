import React, { useState } from 'react';
import { StaffAccount } from '../types';
import {
  Users,
  UserPlus,
  ShieldCheck,
  KeyRound,
  Trash2,
  Edit2,
  Copy,
  Check,
  RefreshCw,
  X,
  AlertTriangle,
  Lock,
  Eye,
  EyeOff,
  UserCheck,
  UserX,
  Sparkles,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { SpringModal, SPRING_CARD } from './MotionPrimitives';

interface StaffManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  staffAccounts: StaffAccount[];
  onSaveAccount: (account: StaffAccount) => Promise<void>;
  onDeleteAccount: (id: string) => Promise<void>;
  ownerPin: string;
}

const SHIFT_PRESETS = [
  'Shift Pagi (09:00 - 16:00)',
  'Shift Sore (15:00 - 21:00)',
  'Kasir & Layanan Depan',
  'Teknisi Senior Perawatan',
  'Paruh Waktu / Akhir Pekan',
];

export const StaffManagementModal: React.FC<StaffManagementModalProps> = ({
  isOpen,
  onClose,
  staffAccounts,
  onSaveAccount,
  onDeleteAccount,
  ownerPin,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [shiftRole, setShiftRole] = useState(SHIFT_PRESETS[0]);
  const [accessPin, setAccessPin] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<'active' | 'suspended'>('active');

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showPinsMap, setShowPinsMap] = useState<Record<string, boolean>>({});
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const generateRandomPin = () => {
    setAccessPin(Math.floor(1000 + Math.random() * 9000).toString());
  };

  const handleStartAdd = () => {
    setEditingId(null);
    setName('');
    setShiftRole(SHIFT_PRESETS[0]);
    setAccessPin(Math.floor(1000 + Math.random() * 9000).toString());
    setNotes('');
    setStatus('active');
    setError(null);
    setIsAdding(true);
  };

  const handleStartEdit = (account: StaffAccount) => {
    setIsAdding(true);
    setEditingId(account.id);
    setName(account.name);
    setShiftRole(account.shiftRole);
    setAccessPin(account.accessPin);
    setNotes(account.notes || '');
    setStatus(account.status);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const cleanPin = accessPin.trim();
    if (!cleanName) {
      setError('Nama staf wajib diisi');
      return;
    }
    if (!cleanPin || cleanPin.length < 3) {
      setError('PIN akses minimal terdiri dari 3 atau 4 digit angka');
      return;
    }
    if (cleanPin === ownerPin) {
      setError(`PIN tidak boleh sama dengan PIN Pemilik (${ownerPin})`);
      return;
    }
    const duplicate = staffAccounts.find((a) => a.accessPin === cleanPin && a.id !== editingId);
    if (duplicate) {
      setError(`PIN ${cleanPin} sudah digunakan oleh ${duplicate.name}.`);
      return;
    }

    setIsSaving(true);
    try {
      await onSaveAccount({
        id: editingId || `STF-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
        name: cleanName,
        shiftRole: shiftRole.trim() || 'Operator Shift',
        accessPin: cleanPin,
        status,
        createdAt: editingId
          ? staffAccounts.find((a) => a.id === editingId)?.createdAt || new Date().toISOString()
          : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        notes: notes.trim(),
      });
      setIsAdding(false);
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan akun staf ke IndexedDB');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (account: StaffAccount) => {
    await onSaveAccount({
      ...account,
      status: account.status === 'active' ? 'suspended' : 'active',
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCopyAccess = (account: StaffAccount) => {
    const text = `[AKSES KEUANGAN MARKICU]\nNama Staf: ${account.name}\nShift: ${account.shiftRole}\nPIN Akses: ${account.accessPin}`;
    navigator.clipboard.writeText(text);
    setCopiedId(account.id);
    setTimeout(() => setCopiedId((curr) => (curr === account.id ? null : curr)), 2500);
  };

  const activeCount = staffAccounts.filter((a) => a.status === 'active').length;

  return (
    <SpringModal isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200/80 dark:border-zinc-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Pengelola Akses &amp; PIN Staf
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 tabular-nums-pro">
              {activeCount} Aktif / {staffAccounts.length} Total &bull; PIN Pemilik: {ownerPin}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isAdding && (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CARD}
              type="button"
              onClick={handleStartAdd}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Tambah Akun Staf</span>
            </motion.button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            aria-label="Tutup modal pengelola staf"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 overflow-y-auto space-y-4">
        {isAdding && (
          <div className="p-4 rounded-2xl glass-subcard space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/70 dark:border-zinc-800">
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                {editingId ? 'Ubah Akses Akun Staf' : 'Formulir Akun Staf Baru'}
              </span>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Batal
              </button>
            </div>

            {error && (
              <div className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase text-slate-600 dark:text-zinc-400 block mb-1">
                    Nama Staf *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Rian Saputra"
                    required
                    className="w-full px-3 py-2 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-xs"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold uppercase text-slate-600 dark:text-zinc-400">
                      PIN Masuk *
                    </label>
                    <button
                      type="button"
                      onClick={generateRandomPin}
                      className="text-[10px] font-semibold text-blue-600 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      Acak PIN
                    </button>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={8}
                    value={accessPin}
                    onChange={(e) => setAccessPin(e.target.value.replace(/\D/g, ''))}
                    required
                    className="w-full px-3 py-2 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-xs font-semibold tabular-nums-pro font-bold tracking-widest"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase text-slate-600 dark:text-zinc-400 block mb-1">
                  Peran / Shift
                </label>
                <input
                  type="text"
                  value={shiftRole}
                  onChange={(e) => setShiftRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-xs"
                />
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {SHIFT_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setShiftRole(preset)}
                      className={`px-2 py-0.5 rounded-full text-[10px] border cursor-pointer ${
                        shiftRole === preset
                          ? 'bg-blue-600 text-white border-blue-600 font-bold'
                          : 'bg-white dark:bg-zinc-900 text-slate-500 border-slate-200 dark:border-zinc-700'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'active' | 'suspended')}
                  className="px-3 py-2 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-xs"
                >
                  <option value="active">Aktif (Dapat Masuk)</option>
                  <option value="suspended">Nonaktif (Ditangguhkan)</option>
                </select>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Catatan opsional..."
                  className="px-3 py-2 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {isSaving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingId ? 'Simpan Perubahan' : 'Terbitkan Akun'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Staff List */}
        <div className="space-y-2.5">
          {staffAccounts.map((account) => {
            const isVisible = showPinsMap[account.id] || false;
            const isSuspended = account.status === 'suspended';
            const isCopied = copiedId === account.id;

            return (
              <div
                key={account.id}
                className={`p-3.5 rounded-2xl glass-subcard flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isSuspended ? 'opacity-65' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {account.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">{account.name}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          isSuspended
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        }`}
                      >
                        {isSuspended ? 'Nonaktif' : 'Aktif'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400">{account.shiftRole}</div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-center">
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-xs font-semibold tabular-nums-pro">
                    <KeyRound className="w-3 h-3 text-slate-400" />
                    <span className="font-bold text-blue-600 dark:text-blue-400">
                      {isVisible ? account.accessPin : '••••'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowPinsMap((p) => ({ ...p, [account.id]: !p[account.id] }))}
                      className="text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label={isVisible ? 'Sembunyikan PIN' : 'Lihat PIN'}
                    >
                      {isVisible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyAccess(account)}
                    className="p-2 rounded-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-500 cursor-pointer"
                    title="Salin detail akses"
                    aria-label="Salin detail akses"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(account)}
                    className="p-2 rounded-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-500 cursor-pointer"
                    title="Aktifkan atau nonaktifkan akun"
                    aria-label="Aktifkan atau nonaktifkan akun"
                  >
                    {isSuspended ? <UserCheck className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStartEdit(account)}
                    className="p-2 rounded-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-500 cursor-pointer"
                    title="Ubah akun staf"
                    aria-label="Ubah akun staf"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {deleteConfirmId === account.id ? (
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950 text-xs font-bold text-rose-600">
                      <button
                        type="button"
                        onClick={async () => {
                          await onDeleteAccount(account.id);
                          setDeleteConfirmId(null);
                        }}
                        className="cursor-pointer"
                      >
                        Hapus
                      </button>
                      <span>/</span>
                      <button type="button" onClick={() => setDeleteConfirmId(null)} className="cursor-pointer">
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(account.id)}
                      className="p-2 rounded-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-rose-500 cursor-pointer"
                      title="Hapus akun staf"
                      aria-label="Hapus akun staf"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-slate-200/80 dark:border-zinc-800/80 flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-emerald-500" />
          <span>Tersimpan lokal di IndexedDB</span>
        </span>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 font-semibold text-slate-700 dark:text-zinc-200 cursor-pointer"
        >
          Tutup
        </button>
      </div>
    </SpringModal>
  );
};
