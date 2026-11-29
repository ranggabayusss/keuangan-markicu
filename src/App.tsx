import { useState, useEffect, useMemo } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import {
  ActiveView,
  RevenueOrder,
  BusinessExpense,
  PersonalExpense,
  UserRole,
  PaymentStatus,
  UserSession,
  StaffAccount,
  ReserveTarget,
  ThemeMode,
} from './types';
import { computeFinancialSummary, formatRupiah } from './utils/formatters';
import { downloadFullBackupJson } from './utils/exportLogger';
import { TerminalHeader } from './components/TerminalHeader';
import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { RevenueTable } from './components/RevenueTable';
import { BusinessExpensesTable } from './components/BusinessExpensesTable';
import { PersonalExpensesTable } from './components/PersonalExpensesTable';
import { StaffWorkbenchView } from './components/StaffWorkbenchView';
import { OrderEntryModal } from './components/OrderEntryModal';
import { ExpenseEntryModal } from './components/ExpenseEntryModal';
import { RoleSwitcherModal } from './components/RoleSwitcherModal';
import { DailyLogExportModal } from './components/DailyLogExportModal';
import { LocalBackupModal, BackupModalTab } from './components/LocalBackupModal';
import { LoginModal } from './components/LoginModal';
import { StaffManagementModal } from './components/StaffManagementModal';
import { PortfolioLanding } from './components/PortfolioLanding';
import {
  LayoutDashboard,
  ReceiptText,
  Building2,
  Coffee,
  RotateCcw,
  CheckCircle2,
  Download,
  HardDrive,
  Upload,
  Plus,
  Lock,
  Unlock,
  LogOut,
  Users,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_RESERVE_TARGETS,
  subscribeToOrders,
  subscribeToBusinessExpenses,
  subscribeToPersonalExpenses,
  subscribeToStaffAccounts,
  subscribeToReserveTargets,
  saveOrderToLocal,
  deleteOrderFromLocal,
  saveBizExpenseToLocal,
  deleteBizExpenseFromLocal,
  savePrsExpenseToLocal,
  deletePrsExpenseFromLocal,
  recordSessionToLocal,
  endSessionInLocal,
  saveStaffAccountToLocal,
  deleteStaffAccountFromLocal,
  saveReserveTargetToLocal,
  clearAllLedgerDataFromLocal,
  createLocalBackupPayload,
} from './services/dbService';

const STORAGE_KEYS = {
  THEME: 'markicu_theme_v1',
  ROLE: 'markicu_role_v1',
  PIN: 'markicu_pin_v1',
  AUTH: 'markicu_auth_v1',
  USER: 'markicu_user_v1',
  SESSION: 'markicu_session_v1',
};

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });

  useEffect(() => {
    const rootEl = document.documentElement;
    if (theme === 'dark') {
      rootEl.classList.add('dark');
    } else {
      rootEl.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#09090B' : '#F4F6FA');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ROLE);
      if (saved === 'staff' || saved === 'owner') return saved;
    } catch {
      // ignore
    }
    return 'owner';
  });

  const [ownerPin, setOwnerPin] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PIN);
      if (saved && saved.length >= 4 && saved !== '8888') return saved;
    } catch {
      // ignore
    }
    return '1234';
  });

  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>([]);
  const [reserveTargets, setReserveTargets] = useState<ReserveTarget[]>(DEFAULT_RESERVE_TARGETS);
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.AUTH) === 'true';
    } catch {
      return false;
    }
  });

  const [currentUserName, setCurrentUserName] = useState<string>(() => {
    try {
      const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
      if (!savedUser || savedUser === 'Owner' || savedUser === 'Owner / Lead Executive') {
        return 'Pemilik';
      }
      return savedUser;
    } catch {
      return 'Pemilik';
    }
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.SESSION) || '';
    } catch {
      return '';
    }
  });

  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.AUTH) !== 'true';
    } catch {
      return true;
    }
  });

  const [showLanding, setShowLanding] = useState<boolean>(() => {
    try {
      const authed = localStorage.getItem(STORAGE_KEYS.AUTH) === 'true';
      const enteredThisTab = sessionStorage.getItem('markicu_entered_app_v1') === 'true';
      return !(authed && enteredThisTab);
    } catch {
      return true;
    }
  });

  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ROLE, currentRole);
    } catch {
      // ignore
    }
  }, [currentRole]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PIN, ownerPin);
    } catch {
      // ignore
    }
  }, [ownerPin]);

  const handleLoginSuccess = (role: UserRole, userName: string) => {
    setCurrentRole(role);
    setCurrentUserName(userName);
    setIsAuthenticated(true);
    setIsLoginModalOpen(false);
    setShowLanding(false);

    const sessionId =
      activeSessionId || `SES-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    setActiveSessionId(sessionId);

    try {
      localStorage.setItem(STORAGE_KEYS.AUTH, 'true');
      localStorage.setItem(STORAGE_KEYS.ROLE, role);
      localStorage.setItem(STORAGE_KEYS.USER, userName);
      localStorage.setItem(STORAGE_KEYS.SESSION, sessionId);
      sessionStorage.setItem('markicu_entered_app_v1', 'true');
    } catch {
      // ignore
    }

    setActiveView(role === 'staff' ? 'staff_workbench' : 'dashboard');

    const sessionObj: UserSession = {
      sessionId,
      role,
      userName,
      loginTime: new Date().toISOString(),
      lastActive: new Date().toISOString(),
      deviceInfo:
        typeof navigator !== 'undefined' && /Mobi|Android|iPhone/i.test(navigator.userAgent)
          ? 'Perangkat Seluler'
          : 'Perangkat Desktop',
      status: 'active',
    };
    void recordSessionToLocal(sessionObj);

    showToast(`Berhasil masuk sebagai ${userName} (${role === 'owner' ? 'Pemilik' : 'Staf'})`);
  };

  const handleLogout = async () => {
    if (activeSessionId) {
      await endSessionInLocal(activeSessionId);
    }
    setIsAuthenticated(false);
    try {
      localStorage.setItem(STORAGE_KEYS.AUTH, 'false');
    } catch {
      // ignore
    }
    setIsLoginModalOpen(true);
    showToast('Sesi ditutup. Silakan pilih hak akses kembali.');
  };

  const [revenues, setRevenues] = useState<RevenueOrder[]>([]);
  const [businessExpenses, setBusinessExpenses] = useState<BusinessExpense[]>([]);
  const [personalExpenses, setPersonalExpenses] = useState<PersonalExpense[]>([]);

  useEffect(() => {
    document.title = 'Keuangan Markicu — Manajemen Arus Kas';
    const unsubOrders = subscribeToOrders(setRevenues);
    const unsubBiz = subscribeToBusinessExpenses(setBusinessExpenses);
    const unsubPrs = subscribeToPersonalExpenses(setPersonalExpenses);
    const unsubStaff = subscribeToStaffAccounts(setStaffAccounts);
    const unsubTargets = subscribeToReserveTargets(setReserveTargets);

    return () => {
      unsubOrders();
      unsubBiz();
      unsubPrs();
      unsubStaff();
      unsubTargets();
    };
  }, []);

  const [activeView, setActiveView] = useState<ActiveView>(() =>
    currentRole === 'staff' ? 'staff_workbench' : 'dashboard'
  );

  useEffect(() => {
    if (currentRole === 'staff' && activeView !== 'staff_workbench') {
      setActiveView('staff_workbench');
    } else if (currentRole === 'owner' && activeView === 'staff_workbench') {
      setActiveView('dashboard');
    }
  }, [currentRole, activeView]);

  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<RevenueOrder | null>(null);

  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [expenseModalDefaultType, setExpenseModalDefaultType] = useState<'business' | 'personal'>('business');
  const [editingExpense, setEditingExpense] = useState<BusinessExpense | PersonalExpense | null>(null);

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [backupModalInitialTab, setBackupModalInitialTab] = useState<BackupModalTab>('export');
  const [isResetting, setIsResetting] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const openBackupModal = (tab: BackupModalTab = 'export') => {
    setBackupModalInitialTab(tab);
    setIsBackupModalOpen(true);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3400);
  };

  const summary = useMemo(
    () => computeFinancialSummary(revenues, businessExpenses, personalExpenses),
    [revenues, businessExpenses, personalExpenses]
  );

  const handleSaveOrder = async (order: RevenueOrder) => {
    await saveOrderToLocal(order);
    showToast(editingOrder ? `Pesanan ${order.id} berhasil diperbarui` : `Pesanan ${order.id} berhasil dicatat`);
    setEditingOrder(null);
  };

  const handleDeleteOrder = async (id: string) => {
    if (currentRole !== 'owner') return;
    if (window.confirm('Hapus pesanan ini dari catatan pemasukan?')) {
      await deleteOrderFromLocal(id);
      showToast(`Pesanan ${id} berhasil dihapus`);
    }
  };

  const handleTogglePaymentStatus = async (id: string) => {
    const targetOrder = revenues.find((o) => o.id === id);
    if (targetOrder) {
      const nextStatus: PaymentStatus = targetOrder.paymentStatus === 'Paid' ? 'Pending' : 'Paid';
      await saveOrderToLocal({ ...targetOrder, paymentStatus: nextStatus });
      showToast(`Pesanan ${id} ditandai ${nextStatus === 'Paid' ? 'Lunas' : 'Menunggu Pembayaran'}`);
    }
  };

  const handleAddBusinessExpense = async (expense: BusinessExpense) => {
    if (currentRole !== 'owner') return;
    await saveBizExpenseToLocal(expense);
    showToast(`Kas Keluar berhasil dicatat: ${formatRupiah(expense.amount)}`);
  };

  const handleUpdateBusinessExpense = async (updated: BusinessExpense) => {
    if (currentRole !== 'owner') return;
    await saveBizExpenseToLocal(updated);
    showToast('Catatan Kas Keluar diperbarui');
  };

  const handleDeleteBusinessExpense = async (id: string) => {
    if (currentRole !== 'owner') return;
    if (window.confirm('Hapus catatan kas keluar ini?')) {
      await deleteBizExpenseFromLocal(id);
      showToast('Catatan kas keluar berhasil dihapus');
    }
  };

  const handleAddPersonalExpense = async (expense: PersonalExpense) => {
    if (currentRole !== 'owner') return;
    await savePrsExpenseToLocal(expense);
    showToast(`Uang Jajan berhasil dicatat: ${formatRupiah(expense.amount)}`);
  };

  const handleUpdatePersonalExpense = async (updated: PersonalExpense) => {
    if (currentRole !== 'owner') return;
    await savePrsExpenseToLocal(updated);
    showToast('Catatan Uang Jajan diperbarui');
  };

  const handleDeletePersonalExpense = async (id: string) => {
    if (currentRole !== 'owner') return;
    if (window.confirm('Hapus catatan uang jajan ini?')) {
      await deletePrsExpenseFromLocal(id);
      showToast('Catatan uang jajan berhasil dihapus');
    }
  };

  const handleSaveStaffAccount = async (account: StaffAccount) => {
    if (currentRole !== 'owner') return;
    await saveStaffAccountToLocal(account);
    showToast(`Akun staf ${account.name} disimpan di IndexedDB`);
  };

  const handleDeleteStaffAccount = async (id: string) => {
    if (currentRole !== 'owner') return;
    await deleteStaffAccountFromLocal(id);
    showToast('Akun staf dihapus dari IndexedDB');
  };

  const handleResetData = async () => {
    if (currentRole !== 'owner') return;
    const confirmed = window.confirm(
      'PERINGATAN: Hapus semua data transaksi di "Pemasukan", "Kas Keluar", dan "Uang Jajan" dari penyimpanan lokal?\n\nAnda dapat mengunduh cadangan JSON terlebih dahulu sebelum melanjutkan.'
    );
    if (!confirmed) return;

    try {
      setIsResetting(true);
      const counts = await clearAllLedgerDataFromLocal();
      showToast(
        `Database lokal berhasil dibersihkan (${counts.orders} pesanan, ${counts.biz} kas keluar, ${counts.prs} uang jajan).`
      );
    } catch (err) {
      console.error('Gagal membersihkan IndexedDB:', err);
      showToast('Gagal membersihkan database lokal.');
    } finally {
      setIsResetting(false);
    }
  };

  const handleExportFullJson = async () => {
    if (currentRole !== 'owner') return;
    const payload = await createLocalBackupPayload();
    downloadFullBackupJson(payload);
    showToast('Cadangan penuh IndexedDB (.json) berhasil diunduh');
  };

  const handleSwitchRole = (newRole: UserRole) => {
    const nextUserName = newRole === 'staff' ? 'Operator Shift' : 'Pemilik';
    setCurrentRole(newRole);
    setCurrentUserName(nextUserName);
    try {
      localStorage.setItem(STORAGE_KEYS.USER, nextUserName);
    } catch {
      // ignore
    }
    if (newRole === 'staff') {
      setActiveView('staff_workbench');
      showToast('Tampilan dikunci ke mode Staf Operasional');
    } else {
      setActiveView('dashboard');
      showToast('Akses penuh Pemilik dibuka');
    }
  };

  const handleEnterDemoFromLanding = () => {
    try {
      sessionStorage.setItem('markicu_entered_app_v1', 'true');
    } catch {
      // ignore
    }
    setShowLanding(false);
    setIsLoginModalOpen(true);
  };

  const handleContinueToDashboard = () => {
    try {
      sessionStorage.setItem('markicu_entered_app_v1', 'true');
    } catch {
      // ignore
    }
    setShowLanding(false);
    setIsLoginModalOpen(false);
  };

  const handleBackToPortfolio = () => {
    try {
      sessionStorage.removeItem('markicu_entered_app_v1');
    } catch {
      // ignore
    }
    setIsLoginModalOpen(false);
    setShowLanding(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {showLanding ? (
          <PortfolioLanding
            key="view-portfolio-landing"
            theme={theme}
            onToggleTheme={setTheme}
            hasActiveSession={isAuthenticated}
            currentRole={currentRole}
            currentUserName={currentUserName}
            onEnterDemo={handleEnterDemoFromLanding}
            onContinueToDashboard={handleContinueToDashboard}
          />
        ) : (
          <motion.div
            key="view-terminal-app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="min-h-screen flex flex-col bg-[#F4F6FA] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 transition-colors duration-300"
          >
        {/* Toast Alert */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              className="fixed bottom-20 sm:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl glass-card text-xs font-semibold shadow-2xl"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top Navigation Header */}
        <TerminalHeader
          activeView={activeView}
          onSelectView={setActiveView}
          onOpenOrderModal={() => {
            setEditingOrder(null);
            setIsOrderModalOpen(true);
          }}
          orderCount={revenues.length}
          bizExpenseCount={businessExpenses.length}
          personalExpenseCount={personalExpenses.length}
          currentRole={currentRole}
          currentUser={currentUserName}
          theme={theme}
          onToggleTheme={setTheme}
          onOpenRoleModal={() => setIsRoleModalOpen(true)}
          onOpenExportModal={() => setIsExportModalOpen(true)}
          onOpenBackupModal={openBackupModal}
          onOpenStaffModal={() => setIsStaffModalOpen(true)}
          onLogout={handleLogout}
        />

        {/* Main Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 pt-4 sm:pt-5 pb-24 sm:pb-10">
          {currentRole === 'staff' && (
            <StaffWorkbenchView
              orders={revenues}
              onOpenAddModal={() => {
                setEditingOrder(null);
                setIsOrderModalOpen(true);
              }}
              onTogglePaymentStatus={handleTogglePaymentStatus}
              onEditOrder={(order) => {
                setEditingOrder(order);
                setIsOrderModalOpen(true);
              }}
              onOpenRoleModal={() => setIsRoleModalOpen(true)}
              onOpenExportModal={() => setIsExportModalOpen(true)}
              onOpenBackupModal={openBackupModal}
            />
          )}

          {currentRole === 'owner' && (
            <AnimatePresence mode="wait">
              {activeView === 'dashboard' && (
                <ExecutiveDashboard
                  key="view-dashboard"
                  summary={summary}
                  revenues={revenues}
                  businessExpenses={businessExpenses}
                  personalExpenses={personalExpenses}
                  reserveTargets={reserveTargets}
                  onSaveReserveTarget={saveReserveTargetToLocal}
                  onOpenOrderModal={() => {
                    setEditingOrder(null);
                    setIsOrderModalOpen(true);
                  }}
                  onOpenExpenseModal={(type = 'business') => {
                    setEditingExpense(null);
                    setExpenseModalDefaultType(type);
                    setIsExpenseModalOpen(true);
                  }}
                  onNavigate={(view) => setActiveView(view)}
                  onOpenExportModal={() => setIsExportModalOpen(true)}
                  onOpenBackupModal={openBackupModal}
                  onOpenStaffModal={() => setIsStaffModalOpen(true)}
                />
              )}

              {activeView === 'revenue' && (
                <RevenueTable
                  key="view-revenue"
                  orders={revenues}
                  onOpenAddModal={() => {
                    setEditingOrder(null);
                    setIsOrderModalOpen(true);
                  }}
                  onEditOrder={(order) => {
                    setEditingOrder(order);
                    setIsOrderModalOpen(true);
                  }}
                  onDeleteOrder={handleDeleteOrder}
                  onTogglePaymentStatus={handleTogglePaymentStatus}
                  onOpenExportModal={() => setIsExportModalOpen(true)}
                />
              )}

              {activeView === 'business_expenses' && (
                <BusinessExpensesTable
                  key="view-biz"
                  expenses={businessExpenses}
                  onOpenAddModal={() => {
                    setEditingExpense(null);
                    setExpenseModalDefaultType('business');
                    setIsExpenseModalOpen(true);
                  }}
                  onEditExpense={(expense) => {
                    setEditingExpense(expense);
                    setExpenseModalDefaultType('business');
                    setIsExpenseModalOpen(true);
                  }}
                  onDeleteExpense={handleDeleteBusinessExpense}
                  activeBusinessFundBalance={summary.activeBusinessFundBalance}
                  onOpenExportModal={() => setIsExportModalOpen(true)}
                />
              )}

              {activeView === 'personal_expenses' && (
                <PersonalExpensesTable
                  key="view-prs"
                  expenses={personalExpenses}
                  onOpenAddModal={() => {
                    setEditingExpense(null);
                    setExpenseModalDefaultType('personal');
                    setIsExpenseModalOpen(true);
                  }}
                  onEditExpense={(expense) => {
                    setEditingExpense(expense);
                    setExpenseModalDefaultType('personal');
                    setIsExpenseModalOpen(true);
                  }}
                  onDeleteExpense={handleDeletePersonalExpense}
                  activePersonalFundBalance={summary.activePersonalFundBalance}
                  onOpenExportModal={() => setIsExportModalOpen(true)}
                />
              )}
            </AnimatePresence>
          )}
        </main>

        {/* Mobile Sticky Bottom Dock */}
        <nav
          aria-label="Navigasi Cepat Seluler"
          className="fixed bottom-2 left-3 right-3 z-40 glass-card rounded-3xl px-2 py-1.5 sm:hidden"
        >
          {currentRole === 'owner' ? (
            <div className="flex items-center justify-around">
              <button
                type="button"
                onClick={() => setActiveView('dashboard')}
                className={`flex flex-col items-center py-1 px-2 text-[10px] font-semibold cursor-pointer ${
                  activeView === 'dashboard' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-zinc-400'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 mb-0.5" />
                <span>Ringkasan</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveView('revenue')}
                className={`flex flex-col items-center py-1 px-2 text-[10px] font-semibold cursor-pointer ${
                  activeView === 'revenue' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-zinc-400'
                }`}
              >
                <ReceiptText className="w-4 h-4 mb-0.5" />
                <span>Pesanan</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingOrder(null);
                  setIsOrderModalOpen(true);
                }}
                className="flex items-center justify-center w-11 h-11 -mt-5 rounded-full bg-blue-600 text-white shadow-lg shadow-blue-600/30 cursor-pointer"
                aria-label="Tambah Pesanan Baru"
              >
                <Plus className="w-5 h-5 stroke-[2.5]" />
              </button>
              <button
                type="button"
                onClick={() => setActiveView('business_expenses')}
                className={`flex flex-col items-center py-1 px-2 text-[10px] font-semibold cursor-pointer ${
                  activeView === 'business_expenses' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-zinc-400'
                }`}
              >
                <Building2 className="w-4 h-4 mb-0.5" />
                <span>Kas</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveView('personal_expenses')}
                className={`flex flex-col items-center py-1 px-2 text-[10px] font-semibold cursor-pointer ${
                  activeView === 'personal_expenses' ? 'text-violet-600 dark:text-violet-400' : 'text-slate-500 dark:text-zinc-400'
                }`}
              >
                <Coffee className="w-4 h-4 mb-0.5" />
                <span>Jajan</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-around">
              <button
                type="button"
                onClick={() => setActiveView('staff_workbench')}
                className="flex flex-col items-center py-1 px-2 text-[10px] font-semibold text-blue-600 dark:text-blue-400"
              >
                <ReceiptText className="w-4 h-4 mb-0.5" />
                <span>Operasional</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingOrder(null);
                  setIsOrderModalOpen(true);
                }}
                className="flex items-center justify-center w-11 h-11 -mt-5 rounded-full bg-blue-600 text-white shadow-lg shadow-blue-600/30 cursor-pointer"
                aria-label="Tambah Pesanan Baru"
              >
                <Plus className="w-5 h-5 stroke-[2.5]" />
              </button>
              <button
                type="button"
                onClick={() => setIsExportModalOpen(true)}
                className="flex flex-col items-center py-1 px-2 text-[10px] font-semibold text-slate-500 dark:text-zinc-400"
              >
                <Download className="w-4 h-4 mb-0.5" />
                <span>Laporan</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex flex-col items-center py-1 px-2 text-[10px] font-semibold text-rose-500"
              >
                <LogOut className="w-4 h-4 mb-0.5" />
                <span>Keluar</span>
              </button>
            </div>
          )}
        </nav>

        {/* Modals */}
        <OrderEntryModal
          isOpen={isOrderModalOpen}
          onClose={() => {
            setIsOrderModalOpen(false);
            setEditingOrder(null);
          }}
          onSubmitOrder={handleSaveOrder}
          existingOrderToEdit={editingOrder}
          role={currentRole}
        />

        {currentRole === 'owner' && (
          <ExpenseEntryModal
            isOpen={isExpenseModalOpen}
            onClose={() => {
              setIsExpenseModalOpen(false);
              setEditingExpense(null);
            }}
            defaultType={expenseModalDefaultType}
            existingExpenseToEdit={editingExpense}
            onSubmitBusinessExpense={handleAddBusinessExpense}
            onSubmitPersonalExpense={handleAddPersonalExpense}
            onUpdateBusinessExpense={handleUpdateBusinessExpense}
            onUpdatePersonalExpense={handleUpdatePersonalExpense}
            businessBalance={summary.activeBusinessFundBalance}
            personalBalance={summary.activePersonalFundBalance}
          />
        )}

        <RoleSwitcherModal
          isOpen={isRoleModalOpen}
          onClose={() => setIsRoleModalOpen(false)}
          currentRole={currentRole}
          onSwitchRole={handleSwitchRole}
          ownerPin={ownerPin}
          onUpdateOwnerPin={(newPin) => {
            setOwnerPin(newPin);
            showToast('PIN Pemilik berhasil diperbarui');
          }}
        />

        <DailyLogExportModal
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          role={currentRole}
          revenues={revenues}
          businessExpenses={businessExpenses}
          personalExpenses={personalExpenses}
          onOpenBackupModal={() => openBackupModal('export')}
          onExportSuccess={(count, formatName) => {
            showToast(`Berhasil mengekspor ${count} data ke format ${formatName}`);
          }}
        />

        <LocalBackupModal
          isOpen={isBackupModalOpen}
          onClose={() => setIsBackupModalOpen(false)}
          initialTab={backupModalInitialTab}
          role={currentRole}
          orderCount={revenues.length}
          bizCount={businessExpenses.length}
          prsCount={personalExpenses.length}
          staffCount={staffAccounts.length}
          onNotify={showToast}
        />

        <LoginModal
          isOpen={isLoginModalOpen || !isAuthenticated}
          canDismiss={isAuthenticated}
          onClose={() => {
            if (isAuthenticated) setIsLoginModalOpen(false);
          }}
          onBackToPortfolio={handleBackToPortfolio}
          currentRole={currentRole}
          ownerPin={ownerPin}
          staffAccounts={staffAccounts}
          onLoginSuccess={handleLoginSuccess}
          onUpdateOwnerPin={(newPin) => {
            setOwnerPin(newPin);
            showToast('PIN Keamanan Pemilik berhasil diperbarui');
          }}
        />

        {currentRole === 'owner' && (
          <StaffManagementModal
            isOpen={isStaffModalOpen}
            onClose={() => setIsStaffModalOpen(false)}
            staffAccounts={staffAccounts}
            onSaveAccount={handleSaveStaffAccount}
            onDeleteAccount={handleDeleteStaffAccount}
            ownerPin={ownerPin}
          />
        )}

        {/* Footer */}
        <footer className="mt-auto mb-16 sm:mb-0 px-3 sm:px-6 pb-4">
          <div className="max-w-7xl mx-auto glass-card rounded-3xl px-4 sm:px-5 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 flex-wrap justify-center">
              <span className="font-display font-semibold text-slate-900 dark:text-white">
                KEUANGAN MARKICU
              </span>
              <span className="text-slate-400">&bull;</span>
              <button
                type="button"
                onClick={() => setIsRoleModalOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 font-semibold text-[11px] cursor-pointer"
              >
                {currentRole === 'owner' ? (
                  <>
                    <Unlock className="w-3 h-3 text-emerald-500" />
                    <span>Mode Pemilik</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3 text-amber-500" />
                    <span>Mode Staf</span>
                  </>
                )}
              </button>

              {currentRole === 'owner' && (
                <button
                  id="btn-footer-staff-pins"
                  type="button"
                  onClick={() => setIsStaffModalOpen(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-semibold text-[11px] cursor-pointer"
                >
                  <Users className="w-3 h-3" />
                  <span>PIN Staf</span>
                </button>
              )}

              {isAuthenticated && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:text-rose-600 font-semibold text-[11px] cursor-pointer"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Keluar</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 justify-center">
              <button
                id="btn-footer-import-data"
                type="button"
                onClick={() => openBackupModal('import')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold text-[11px] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Impor Data</span>
              </button>

              <button
                id="btn-footer-local-backup"
                type="button"
                onClick={() => openBackupModal('export')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 font-semibold text-[11px] cursor-pointer"
              >
                <HardDrive className="w-3.5 h-3.5 text-emerald-500" />
                <span>Cadangkan &amp; Impor</span>
              </button>

              <button
                id="btn-footer-export-daily"
                type="button"
                onClick={() => setIsExportModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold text-[11px] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Laporan Harian</span>
              </button>

              {currentRole === 'owner' && (
                <>
                  <button
                    type="button"
                    onClick={handleExportFullJson}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 font-semibold text-[11px] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>JSON Cepat</span>
                  </button>

                  <button
                    id="btn-reset-archive"
                    type="button"
                    onClick={handleResetData}
                    disabled={isResetting}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-semibold text-[11px] cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
                    <span>{isResetting ? 'Membersihkan...' : 'Reset Data'}</span>
                  </button>
                </>
              )}

              <button
                id="btn-footer-portfolio"
                type="button"
                onClick={handleBackToPortfolio}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 hover:text-blue-600 font-semibold text-[11px] cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Portofolio</span>
              </button>
            </div>
          </div>
        </footer>
      </motion.div>
      )}
      </AnimatePresence>
    </MotionConfig>
  );
}
