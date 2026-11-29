import {
  LayoutDashboard,
  ReceiptText,
  Building2,
  Coffee,
  Plus,
  Lock,
  Unlock,
  HardDrive,
  LogOut,
  Users,
  Sun,
  Moon,
  Download,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ActiveView, ThemeMode, UserRole } from '../types';
import { SegmentedPillControl, SpringSwitch, SPRING_CARD } from './MotionPrimitives';
import { BackupModalTab } from './LocalBackupModal';
import { ShinyText, Magnet } from './reactbits';

interface TerminalHeaderProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  onOpenOrderModal?: () => void;
  orderCount: number;
  bizExpenseCount: number;
  personalExpenseCount: number;
  currentRole: UserRole;
  currentUser?: string;
  theme: ThemeMode;
  onToggleTheme: (next: ThemeMode) => void;
  onOpenRoleModal: () => void;
  onOpenExportModal?: () => void;
  onOpenBackupModal: (tab?: BackupModalTab) => void;
  onOpenStaffModal?: () => void;
  onLogout?: () => void;
}

export function TerminalHeader({
  activeView,
  onSelectView,
  onOpenOrderModal,
  orderCount,
  bizExpenseCount,
  personalExpenseCount,
  currentRole,
  currentUser,
  theme,
  onToggleTheme,
  onOpenRoleModal,
  onOpenExportModal,
  onOpenBackupModal,
  onOpenStaffModal,
  onLogout,
}: TerminalHeaderProps) {
  const ownerNavOptions = [
    {
      id: 'dashboard' as ActiveView,
      label: 'Ringkasan',
      icon: <LayoutDashboard className="w-3.5 h-3.5" />,
    },
    {
      id: 'revenue' as ActiveView,
      label: 'Pemasukan',
      icon: <ReceiptText className="w-3.5 h-3.5" />,
      badge: orderCount,
    },
    {
      id: 'business_expenses' as ActiveView,
      label: 'Kas Keluar',
      icon: <Building2 className="w-3.5 h-3.5" />,
      badge: bizExpenseCount,
    },
    {
      id: 'personal_expenses' as ActiveView,
      label: 'Uang Jajan',
      icon: <Coffee className="w-3.5 h-3.5" />,
      badge: personalExpenseCount,
    },
  ];

  const staffNavOptions = [
    {
      id: 'staff_workbench' as ActiveView,
      label: 'Operasional Staf',
      icon: <ReceiptText className="w-3.5 h-3.5" />,
      badge: orderCount,
    },
  ];

  const cleanedLetters = (currentUser || (currentRole === 'owner' ? 'PM' : 'ST'))
    .replace(/\([^)]*\)/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p.replace(/[^a-zA-Z0-9]/g, '')[0] || '')
    .filter(Boolean)
    .join('');

  const initials = (cleanedLetters.length >= 2
    ? cleanedLetters.slice(0, 2)
    : currentRole === 'owner'
    ? 'PM'
    : 'ST'
  ).toUpperCase();

  return (
    <header className="sticky top-0 z-30 pt-safe px-3 sm:px-6 pt-2 sm:pt-3">
      <div className="max-w-7xl mx-auto glass-card rounded-2xl sm:rounded-3xl px-3 sm:px-5 py-2.5 sm:py-3">
        {/* Baris 1: Merek di Kiri + Kontrol Utilitas di Kanan */}
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <motion.div
              whileHover={{ rotate: -4, scale: 1.05 }}
              transition={SPRING_CARD}
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center font-display font-bold text-white text-xs sm:text-base shadow-md shadow-blue-600/20 shrink-0"
            >
              M
            </motion.div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-display font-semibold text-[13px] sm:text-base text-slate-900 dark:text-white tracking-normal whitespace-nowrap">
                  Keuangan Markicu
                </h1>
                <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200/80 dark:border-emerald-800/70 shrink-0 whitespace-nowrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <ShinyText variant="emerald">Mode Lokal &bull; Offline</ShinyText>
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-zinc-400">
                <span className="md:hidden inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Mode Lokal
                </span>
                <span className="hidden md:inline whitespace-nowrap">Perawatan Sepatu &amp; Arus Kas</span>
                {currentUser && (
                  <>
                    <span>&bull;</span>
                    <span className="font-semibold text-slate-700 dark:text-zinc-200 truncate max-w-[160px]">
                      {currentUser}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Aksi Kanan */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <SpringSwitch
              id="btn-theme-toggle"
              checked={theme === 'dark'}
              onChange={(isDark) => onToggleTheme(isDark ? 'dark' : 'light')}
              ariaLabel="Ubah Tema Terang atau Gelap"
              activeColorClass="bg-zinc-800 border border-zinc-700"
              inactiveColorClass="bg-slate-200 border border-slate-300/70"
              leftIcon={<Sun className="w-3.5 h-3.5 text-amber-500" />}
              rightIcon={<Moon className="w-3.5 h-3.5 text-blue-400" />}
            />

            <motion.button
              id="btn-header-local-backup"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CARD}
              onClick={() => onOpenBackupModal('export')}
              className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/90 dark:border-emerald-800/80 text-emerald-700 dark:text-emerald-300 text-xs font-semibold cursor-pointer whitespace-nowrap"
              title="Cadangkan & Impor Data Lokal"
              aria-label="Cadangkan dan Impor"
            >
              <HardDrive className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">Cadangkan &amp; Impor</span>
            </motion.button>

            {onOpenExportModal && (
              <motion.button
                id="btn-header-export"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_CARD}
                onClick={onOpenExportModal}
                className="hidden sm:flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-slate-100 dark:bg-zinc-800/90 border border-slate-200/80 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
                title="Unduh Laporan Harian (.xlsx / .csv / .json)"
              >
                <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                <span className="hidden lg:inline">Laporan Harian</span>
              </motion.button>
            )}

            {currentRole === 'owner' && onOpenStaffModal && (
              <motion.button
                id="btn-header-staff-accounts"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_CARD}
                onClick={onOpenStaffModal}
                className="hidden sm:flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200/90 dark:border-amber-800/80 text-amber-700 dark:text-amber-300 text-xs font-semibold cursor-pointer whitespace-nowrap"
                title="Kelola Akun & PIN Staf"
              >
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden lg:inline">PIN Staf</span>
              </motion.button>
            )}

            <motion.button
              id="btn-role-badge"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CARD}
              onClick={onOpenRoleModal}
              className={`flex items-center gap-1 sm:gap-1.5 p-1 sm:pr-2.5 rounded-full border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                currentRole === 'owner'
                  ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                  : 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
              }`}
              title="Ganti Hak Akses atau Kelola PIN Pemilik"
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0 ${
                  currentRole === 'owner' ? 'bg-blue-600' : 'bg-amber-500'
                }`}
              >
                {initials}
              </span>
              {currentRole === 'owner' ? (
                <Unlock className="hidden sm:block w-3 h-3 shrink-0" />
              ) : (
                <Lock className="hidden sm:block w-3 h-3 shrink-0" />
              )}
              <span className="hidden sm:inline text-[11px] font-semibold">
                {currentRole === 'owner' ? 'Pemilik' : 'Staf'}
              </span>
            </motion.button>

            {onLogout && (
              <motion.button
                id="btn-header-logout"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                transition={SPRING_CARD}
                onClick={onLogout}
                className="p-1.5 sm:p-2 rounded-full bg-slate-100 dark:bg-zinc-800/80 border border-slate-200/80 dark:border-zinc-700 text-slate-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer transition-colors"
                title="Keluar / Kembali"
                aria-label="Keluar"
              >
                <LogOut className="w-3.5 h-3.5" />
              </motion.button>
            )}
          </div>
        </div>

        {/* Baris 2: Tab Navigasi Rapi untuk Tablet & Desktop */}
        <div className="hidden sm:flex items-center justify-between gap-3 mt-2.5 pt-2.5 border-t border-slate-200/70 dark:border-zinc-800/80 overflow-x-auto no-scrollbar">
          {currentRole === 'owner' ? (
            <>
              <SegmentedPillControl
                options={ownerNavOptions}
                value={activeView}
                onChange={onSelectView}
                layoutId="headerMainNavPill"
                size="sm"
              />
              {onOpenOrderModal && (
                <Magnet strength={0.14} className="hidden md:inline-flex">
                  <motion.button
                    id="btn-header-add-order"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_CARD}
                    onClick={onOpenOrderModal}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-600/25 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Tambah Pesanan</span>
                  </motion.button>
                </Magnet>
              )}
            </>
          ) : (
            <div className="flex items-center justify-between gap-2 w-full">
              <SegmentedPillControl
                options={staffNavOptions}
                value={activeView}
                onChange={onSelectView}
                layoutId="headerStaffNavPill"
                size="sm"
              />
              {onOpenOrderModal && (
                <motion.button
                  id="btn-header-add-order-staff"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_CARD}
                  onClick={onOpenOrderModal}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-600/25 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Tambah Pesanan</span>
                </motion.button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
