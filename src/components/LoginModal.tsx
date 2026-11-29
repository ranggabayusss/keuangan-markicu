import React, { useState, useEffect } from 'react';
import { UserRole, StaffAccount } from '../types';
import {
  Shield,
  ShieldCheck,
  User,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  ChevronRight,
  X,
  HardDrive,
  Users,
  CheckCircle2,
  Clock,
  UserX,
  HelpCircle,
  RotateCcw,
  Check,
  Copy,
  Info,
  ArrowLeft,
} from 'lucide-react';
import { SpringModal, SegmentedPillControl, SPRING_CARD } from './MotionPrimitives';
import { motion } from 'framer-motion';

interface LoginModalProps {
  isOpen: boolean;
  canDismiss?: boolean;
  onClose?: () => void;
  onBackToPortfolio?: () => void;
  currentRole: UserRole;
  ownerPin: string;
  staffAccounts?: StaffAccount[];
  onLoginSuccess: (role: UserRole, userName: string) => void;
  onUpdateOwnerPin?: (newPin: string) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  canDismiss = false,
  onClose,
  onBackToPortfolio,
  currentRole,
  ownerPin,
  staffAccounts = [],
  onLoginSuccess,
  onUpdateOwnerPin,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(currentRole);
  const [pinInput, setPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);

  const [isOwnerForgotModalOpen, setIsOwnerForgotModalOpen] = useState(false);
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [securityError, setSecurityError] = useState<string | null>(null);
  const [isSecurityAnswerCorrect, setIsSecurityAnswerCorrect] = useState(false);
  const [customNewPin, setCustomNewPin] = useState('');
  const [copiedPin, setCopiedPin] = useState(false);
  const [recoverySuccessMessage, setRecoverySuccessMessage] = useState<string | null>(null);

  const [selectedStaffId, setSelectedStaffId] = useState<string>('');
  const [staffPinInput, setStaffPinInput] = useState('');
  const [showStaffPin, setShowStaffPin] = useState(false);
  const [showStaffForgotHelp, setShowStaffForgotHelp] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedRole(currentRole);
      setError(null);
      setPinInput('');
      setStaffPinInput('');
    }
  }, [isOpen, currentRole]);

  useEffect(() => {
    if (staffAccounts.length > 0) {
      const isCurrentValid = staffAccounts.some((a) => a.id === selectedStaffId);
      if (!isCurrentValid) {
        const firstActive = staffAccounts.find((a) => a.status === 'active') || staffAccounts[0];
        if (firstActive) setSelectedStaffId(firstActive.id);
      }
    } else {
      setSelectedStaffId('');
    }
  }, [staffAccounts, selectedStaffId]);

  const activeStaffList = staffAccounts.filter((a) => a.status === 'active');
  const effectiveStaffId = staffAccounts.some((a) => a.id === selectedStaffId)
    ? selectedStaffId
    : activeStaffList[0]?.id || staffAccounts[0]?.id || '';
  const selectedAccount = staffAccounts.find((a) => a.id === effectiveStaffId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (selectedRole === 'owner') {
      const cleanPin = pinInput.trim();
      if (!cleanPin) {
        setError('Silakan masukkan PIN Keamanan Pemilik');
        return;
      }
      if (cleanPin !== ownerPin) {
        setError('PIN Pemilik salah! Periksa kembali PIN utama Anda.');
        return;
      }
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        onLoginSuccess('owner', 'Pemilik');
        if (onClose) onClose();
      }, 200);
    } else {
      if (staffAccounts.length === 0) {
        setError('Belum ada akun staf terdaftar di sistem.');
        return;
      }

      const targetId =
        selectedStaffId && staffAccounts.some((a) => a.id === selectedStaffId)
          ? selectedStaffId
          : effectiveStaffId;
      const account = staffAccounts.find((a) => a.id === targetId) || selectedAccount;
      if (!account) {
        setError('Akun staf tidak ditemukan.');
        return;
      }
      if (account.status === 'suspended') {
        setError(`Akses untuk ${account.name} sedang dinonaktifkan.`);
        return;
      }
      const cleanStaffPin = staffPinInput.trim();
      if (!cleanStaffPin) {
        setError(`Silakan masukkan PIN akses untuk ${account.name}`);
        return;
      }
      if (cleanStaffPin !== account.accessPin.trim()) {
        setError(`PIN akses tidak sesuai untuk ${account.name}.`);
        return;
      }

      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        onLoginSuccess('staff', `${account.name} (${account.shiftRole})`);
        if (onClose) onClose();
      }, 200);
    }
  };

  const handleVerifySecurityQuestion = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanAnswer = securityAnswer.trim().toLowerCase().replace(/\s+/g, ' ');
    if (cleanAnswer === 'rangga bayu saputra') {
      setIsSecurityAnswerCorrect(true);
      setSecurityError(null);
      setRecoverySuccessMessage(null);
    } else {
      setSecurityError('Jawaban tidak sesuai');
    }
  };

  const handleResetPinToDefault = () => {
    if (onUpdateOwnerPin) onUpdateOwnerPin('1234');
    setPinInput('1234');
    setRecoverySuccessMessage('PIN Pemilik berhasil direset kembali ke 1234');
  };

  const handleSaveCustomOwnerPin = () => {
    const clean = customNewPin.trim();
    if (!clean || clean.length < 4) {
      setSecurityError('PIN baru minimal harus terdiri dari 4 digit.');
      return;
    }
    if (onUpdateOwnerPin) onUpdateOwnerPin(clean);
    setPinInput(clean);
    setRecoverySuccessMessage(`PIN Pemilik baru berhasil disimpan (${clean})`);
  };

  const handleUsePinAndCloseRecovery = (pinToUse: string) => {
    setPinInput(pinToUse);
    setIsOwnerForgotModalOpen(false);
    setIsSecurityAnswerCorrect(false);
    setSecurityAnswer('');
    setSecurityError(null);
    setRecoverySuccessMessage(null);
    setError(null);
  };

  return (
    <>
      <SpringModal
        isOpen={isOpen}
        onClose={canDismiss ? onClose : undefined}
        dismissible={canDismiss}
        cardId="login-modal-container"
        maxWidthClass="max-w-md"
      >
        {/* Header */}
        <div className="relative px-5 py-4 border-b border-slate-200/80 dark:border-zinc-800/80">
          {canDismiss && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
              aria-label="Tutup modal"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center font-display font-bold text-white text-base shadow-md shadow-blue-600/20">
              M
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base text-slate-900 dark:text-white">
                  Keuangan Markicu
                </span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  MODE LOKAL
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Perawatan Sepatu &amp; Manajemen Arus Kas
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 overscroll-contain">
          <SegmentedPillControl
            layoutId="loginRoleSelectorPill"
            value={selectedRole}
            onChange={(r) => {
              setSelectedRole(r);
              setError(null);
            }}
            className="w-full grid grid-cols-2"
            options={[
              { id: 'owner', label: 'Pemilik (Utama)', icon: <Shield className="w-3.5 h-3.5 text-blue-600" /> },
              { id: 'staff', label: 'Staf Shift', icon: <Users className="w-3.5 h-3.5 text-amber-500" /> },
            ]}
          />

          <form onSubmit={handleSubmit} className="space-y-4">
            {selectedRole === 'owner' ? (
              <div className="space-y-2">
                <label
                  htmlFor="input-owner-pin"
                  className="text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wide flex items-center gap-1.5"
                >
                  <KeyRound className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>PIN Keamanan Pemilik</span>
                </label>

                <div className="relative">
                  <input
                    id="input-owner-pin"
                    type={showPin ? 'text' : 'password'}
                    inputMode="numeric"
                    maxLength={10}
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value);
                      setError(null);
                    }}
                    placeholder="Masukkan PIN Pemilik..."
                    autoFocus
                    className="w-full px-4 py-3 pr-10 rounded-2xl glass-subcard text-slate-900 dark:text-white font-semibold tabular-nums-pro tracking-widest text-center text-lg placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin(!showPin)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 cursor-pointer"
                    aria-label={showPin ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                  >
                    {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {staffAccounts.length === 0 ? (
                  <div className="p-4 rounded-2xl glass-subcard text-center space-y-2">
                    <UserX className="w-6 h-6 text-amber-500 mx-auto" />
                    <div className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                      Belum Ada Akun Staf Aktif
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedRole('owner')}
                      className="px-3.5 py-1.5 rounded-full bg-blue-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Beralih ke Masuk Pemilik
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-amber-500" />
                          <span>Pilih Akun Staf</span>
                        </span>
                        <span className="text-[10px] font-semibold tabular-nums-pro text-slate-500">
                          {activeStaffList.length} Aktif
                        </span>
                      </label>

                      <select
                        id="select-staff-account"
                        value={effectiveStaffId}
                        onChange={(e) => {
                          setSelectedStaffId(e.target.value);
                          setError(null);
                          setStaffPinInput('');
                        }}
                        className="w-full px-3.5 py-2.5 rounded-2xl glass-subcard text-slate-900 dark:text-white font-medium text-xs focus:outline-none focus:border-amber-500 cursor-pointer"
                      >
                        {staffAccounts.map((acc) => (
                          <option key={acc.id} value={acc.id} disabled={acc.status === 'suspended'}>
                            {acc.name} — {acc.shiftRole} {acc.status === 'suspended' ? '(Nonaktif)' : ''}
                          </option>
                        ))}
                      </select>

                      {selectedAccount && (
                        <div className="flex items-center justify-between px-3 py-1.5 rounded-full glass-subcard text-[11px]">
                          <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1 font-medium">
                            <Clock className="w-3 h-3" />
                            <span>{selectedAccount.shiftRole}</span>
                          </span>
                          <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                            {selectedAccount.status === 'active' ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="input-staff-pin"
                        className="text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase flex items-center gap-1.5"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                        <span>PIN Akses Staf</span>
                      </label>
                      <div className="relative">
                        <input
                          id="input-staff-pin"
                          type={showStaffPin ? 'text' : 'password'}
                          inputMode="numeric"
                          maxLength={8}
                          value={staffPinInput}
                          onChange={(e) => {
                            setStaffPinInput(e.target.value);
                            setError(null);
                          }}
                          placeholder={`PIN untuk ${selectedAccount?.name || 'Staf'}...`}
                          autoFocus
                          className="w-full px-4 py-2.5 pr-10 rounded-2xl glass-subcard text-slate-900 dark:text-white font-semibold tabular-nums-pro tracking-widest text-center text-base focus:outline-none focus:border-amber-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowStaffPin(!showStaffPin)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 cursor-pointer"
                          aria-label={showStaffPin ? 'Sembunyikan PIN staf' : 'Tampilkan PIN staf'}
                        >
                          {showStaffPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {error && (
              <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={SPRING_CARD}
              id="btn-submit-terminal-login"
              type="submit"
              disabled={isSubmitting || (selectedRole === 'staff' && staffAccounts.length === 0)}
              className={`w-full py-3 px-4 rounded-full font-bold text-sm text-white shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 ${
                selectedRole === 'owner'
                  ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/25'
                  : 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/25'
              }`}
            >
              <span>{selectedRole === 'owner' ? 'MASUK SEBAGAI PEMILIK' : 'MASUK SEBAGAI STAF'}</span>
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </motion.button>

            {selectedRole === 'owner' ? (
              <div className="text-center">
                <button
                  id="btn-owner-forgot-pin"
                  type="button"
                  onClick={() => {
                    setIsOwnerForgotModalOpen(true);
                    setSecurityAnswer('');
                    setSecurityError(null);
                    setIsSecurityAnswerCorrect(false);
                    setCustomNewPin('');
                    setRecoverySuccessMessage(null);
                  }}
                  className="text-xs text-slate-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Lupa PIN?</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2 text-center">
                <button
                  id="btn-staff-forgot-pin"
                  type="button"
                  onClick={() => setShowStaffForgotHelp((p) => !p)}
                  className="text-xs text-slate-500 dark:text-zinc-400 hover:text-amber-600 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Lupa PIN?</span>
                </button>
                {showStaffForgotHelp && (
                  <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2 text-left">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>Hubungi Pemilik untuk melihat atau mengatur ulang PIN akses staf Anda.</span>
                  </div>
                )}
              </div>
            )}
          </form>

          <div className="pt-3 border-t border-slate-200/70 dark:border-zinc-800 space-y-2.5">
            {/* Info Akses Demo Ringkas */}
            <div className="px-3 py-2 rounded-2xl glass-subcard text-[11px] flex items-center justify-between gap-2 tabular-nums-pro text-slate-600 dark:text-zinc-300">
              <span className="font-semibold text-blue-600 dark:text-blue-400">Info Akses Demo:</span>
              <span>
                Pemilik <strong className="text-slate-900 dark:text-white">1234</strong> &bull; Staf{' '}
                <strong className="text-slate-900 dark:text-white">2024 / 3030</strong>
              </span>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
              <span className="flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-emerald-500" />
                <span>Autentikasi Lokal IndexedDB</span>
              </span>
              <span>Mode Offline • Tanpa Cloud</span>
            </div>

            {onBackToPortfolio && (
              <button
                id="btn-back-to-portfolio"
                type="button"
                onClick={() => {
                  setError(null);
                  onBackToPortfolio();
                }}
                className="w-full py-2 px-3 rounded-full glass-subcard hover:border-blue-400 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Portofolio</span>
              </button>
            )}
          </div>
        </div>
      </SpringModal>

      {/* Owner PIN Recovery Modal */}
      <SpringModal
        isOpen={isOwnerForgotModalOpen}
        onClose={() => setIsOwnerForgotModalOpen(false)}
        zIndexClass="z-60"
        maxWidthClass="max-w-md"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200/80 dark:border-zinc-800/80">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
            <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
              Pemulihan Akses Pemilik
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setIsOwnerForgotModalOpen(false)}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            aria-label="Tutup pemulihan PIN"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!isSecurityAnswerCorrect ? (
            <form onSubmit={handleVerifySecurityQuestion} className="space-y-4">
              <div className="p-3.5 rounded-2xl glass-subcard space-y-1">
                <div className="text-[11px] font-bold uppercase text-blue-600 dark:text-blue-400">
                  Pertanyaan Keamanan
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  &ldquo;Siapa nama lengkap pemilik Markicu?&rdquo;
                </p>
              </div>
              <input
                id="input-security-answer"
                type="text"
                value={securityAnswer}
                onChange={(e) => {
                  setSecurityAnswer(e.target.value);
                  setSecurityError(null);
                }}
                placeholder="Tuliskan nama lengkap pemilik..."
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-2xl glass-subcard text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
              {securityError && (
                <div className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 text-xs font-bold">
                  {securityError}
                </div>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsOwnerForgotModalOpen(false)}
                  className="flex-1 py-2 rounded-full bg-slate-100 dark:bg-zinc-800 text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-blue-600 text-white font-bold text-xs cursor-pointer"
                >
                  Verifikasi
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Identitas Terverifikasi: Rangga Bayu Saputra</span>
              </div>
              {recoverySuccessMessage && (
                <div className="p-2.5 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 text-xs">
                  {recoverySuccessMessage}
                </div>
              )}
              <div className="p-4 rounded-2xl glass-subcard space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">PIN Saat Ini:</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(ownerPin);
                      setCopiedPin(true);
                      setTimeout(() => setCopiedPin(false), 2000);
                    }}
                    className="inline-flex items-center gap-1 text-blue-600 font-semibold cursor-pointer"
                  >
                    {copiedPin ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedPin ? 'Tersalin' : 'Salin'}</span>
                  </button>
                </div>
                <div className="text-center text-2xl font-bold font-semibold tabular-nums-pro tracking-widest text-blue-600 dark:text-blue-400">
                  {ownerPin}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleResetPinToDefault}
                  className="py-2 px-3 rounded-full bg-slate-100 dark:bg-zinc-800 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset (1234)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleUsePinAndCloseRecovery(ownerPin)}
                  className="py-2 px-3 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Gunakan</span>
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  id="input-custom-new-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength={8}
                  value={customNewPin}
                  onChange={(e) => setCustomNewPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="PIN baru (min. 4 digit)..."
                  className="flex-1 px-3 py-1.5 rounded-full glass-subcard text-xs font-semibold tabular-nums-pro"
                />
                <button
                  type="button"
                  onClick={handleSaveCustomOwnerPin}
                  disabled={customNewPin.trim().length < 4}
                  className="px-4 py-1.5 rounded-full bg-blue-600 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </div>
          )}
        </div>
      </SpringModal>
    </>
  );
};
