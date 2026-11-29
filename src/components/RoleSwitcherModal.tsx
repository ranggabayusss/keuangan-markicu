import React, { useState } from 'react';
import { X, Shield, Lock, Unlock, KeyRound, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { UserRole } from '../types';
import { SpringModal, SPRING_CARD } from './MotionPrimitives';

interface RoleSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRole: UserRole;
  onSwitchRole: (targetRole: UserRole) => void;
  ownerPin: string;
  onUpdateOwnerPin?: (newPin: string) => void;
  isDemoMode?: boolean;
}

export function RoleSwitcherModal({
  isOpen,
  onClose,
  currentRole,
  onSwitchRole,
  ownerPin,
  onUpdateOwnerPin,
  isDemoMode = false,
}: RoleSwitcherModalProps) {
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isChangingPin, setIsChangingPin] = useState(false);
  const [newPinInput, setNewPinInput] = useState('');

  const handleSelectRole = (role: UserRole) => {
    if (role === currentRole) {
      onClose();
      return;
    }

    if (role === 'staff') {
      onSwitchRole('staff');
      onClose();
      return;
    }

    if (isDemoMode) {
      onSwitchRole('owner');
      setPinInput('');
      setError(null);
      onClose();
      return;
    }

    if (pinInput !== ownerPin) {
      setError('PIN tidak sesuai. Periksa kembali PIN Pemilik.');
      return;
    }

    onSwitchRole('owner');
    setPinInput('');
    setError(null);
    onClose();
  };

  const handleSaveNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPinInput.length < 4) {
      setError('PIN baru minimal terdiri dari 4 digit');
      return;
    }
    if (onUpdateOwnerPin) {
      onUpdateOwnerPin(newPinInput);
      setIsChangingPin(false);
      setNewPinInput('');
      setError(null);
    }
  };

  return (
    <SpringModal isOpen={isOpen} onClose={onClose} cardId="role-modal-card" maxWidthClass="max-w-md">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200/80 dark:border-zinc-800/80">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
            Hak Akses &amp; Peran
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
          aria-label="Tutup modal hak akses"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-5 space-y-4 overflow-y-auto overscroll-contain">
        <p className="text-xs text-slate-500 dark:text-zinc-400">
          Pilih profil akses yang aktif di aplikasi:
        </p>

        {error && (
          <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Role 1: Owner */}
        <div
          className={`p-4 rounded-2xl border transition-all ${
            currentRole === 'owner'
              ? 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-300 dark:border-blue-800'
              : 'glass-subcard'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Unlock className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <span>Peran 1: Pemilik</span>
                {currentRole === 'owner' && (
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    AKTIF
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                Akses penuh ke ringkasan, HPP, Kas Markicu &amp; Uang Jajan
              </div>
            </div>
          </div>

          {currentRole === 'staff' && (
            <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-zinc-800 space-y-2">
              {isDemoMode ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={SPRING_CARD}
                  type="button"
                  onClick={() => handleSelectRole('owner')}
                  className="w-full py-2 px-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Beralih ke Tampilan Pemilik (Demo)</span>
                </motion.button>
              ) : (
                <>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 dark:text-zinc-300">
                    Masukkan PIN Pemilik untuk Membuka:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      maxLength={8}
                      placeholder="Masukkan PIN Pemilik..."
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSelectRole('owner');
                      }}
                      className="flex-1 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 px-3 py-1.5 text-sm text-slate-900 dark:text-white font-medium tabular-nums-pro focus:outline-none focus:border-blue-500"
                    />
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={() => handleSelectRole('owner')}
                      className="px-4 py-1.5 rounded-full bg-blue-600 text-white font-bold text-xs cursor-pointer"
                    >
                      Buka Akses
                    </motion.button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Role 2: Staff */}
        <div
          className={`p-4 rounded-2xl border transition-all ${
            currentRole === 'staff'
              ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
              : 'glass-subcard'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <span>Peran 2: Staf Operasional</span>
                {currentRole === 'staff' && (
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                    AKTIF
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                Terbatas pada Operasional Staf &amp; pencatatan pesanan saja
              </div>
            </div>
          </div>

          {currentRole === 'owner' && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={SPRING_CARD}
              type="button"
              onClick={() => handleSelectRole('staff')}
              className="mt-3 w-full py-2 px-3 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Kunci ke Mode Staf</span>
            </motion.button>
          )}
        </div>

        {/* Owner PIN Update */}
        {currentRole === 'owner' && !isDemoMode && onUpdateOwnerPin && (
          <div className="pt-2 border-t border-slate-200/80 dark:border-zinc-800">
            {!isChangingPin ? (
              <button
                type="button"
                onClick={() => setIsChangingPin(true)}
                className="text-xs font-medium text-slate-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1.5 cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Ubah PIN Pemilik (Saat ini: {ownerPin})</span>
              </button>
            ) : (
              <form onSubmit={handleSaveNewPin} className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Atur PIN Pemilik Baru:
                </label>
                <div className="flex gap-2">
                  <input
                    type="password"
                    placeholder="PIN baru 4-8 digit"
                    value={newPinInput}
                    onChange={(e) => setNewPinInput(e.target.value)}
                    className="flex-1 rounded-2xl glass-subcard px-3 py-1.5 text-xs text-slate-900 dark:text-white font-medium tabular-nums-pro focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-full bg-blue-600 text-white font-bold text-xs cursor-pointer"
                  >
                    Simpan
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsChangingPin(false)}
                    className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 text-xs cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </SpringModal>
  );
}
