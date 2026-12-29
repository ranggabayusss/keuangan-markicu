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
import {
  INITIAL_REVENUE_ORDERS,
  INITIAL_BUSINESS_EXPENSES,
  INITIAL_PERSONAL_EXPENSES,
} from './data/initialData';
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
import {CloudLoginModal} from './components/CloudLoginModal';
import {cloudConfigured, cloudActive, cloudItems, logoutCloud, subscribeCloudChanges, subscribeCloudStatus, refreshCloud} from './services/cloudService';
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
  refreshLedgerSubscribers,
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
      metaTheme.setAttribute('content', theme === 'dark' ? '#090909' : '#F4F4F4');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const [currentRole, setCurrentRole] = useState<UserRole>('owner');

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

  // Authentication belongs only to this running document; never restore a previous login.
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUserName, setCurrentUserName] = useState('Pemilik');
  const [activeSessionId, setActiveSessionId] = useState('');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [cloudMode,setCloudMode]=useState(false);
  const [showCloudLogin,setShowCloudLogin]=useState(false);
  const [cloudStatus,setCloudStatus]=useState('local');
  const [cloudMessage,setCloudMessage]=useState('');
  const [showLanding, setShowLanding] = useState(true);

  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);

  useEffect(() => {
    // Remove only obsolete authentication keys from earlier versions. Leave PIN, theme and IndexedDB untouched.
    try {
      [STORAGE_KEYS.AUTH, STORAGE_KEYS.ROLE, STORAGE_KEYS.USER, STORAGE_KEYS.SESSION].forEach(key => localStorage.removeItem(key));
      sessionStorage.removeItem('markicu_entered_app_v1');
    } catch {
      // Storage may be blocked; in-memory authentication still starts logged out.
    }
    const lockRestoredPage = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      setIsAuthenticated(false);
      if(cloudActive()) void logoutCloud().catch(()=>{});
      setCloudMode(false);setShowCloudLogin(false);
      setActiveSessionId('');
      setIsLoginModalOpen(false);
      setShowLanding(true);
      setCurrentRole('owner');
      setCurrentUserName('Pemilik');
      setIsRoleModalOpen(false);
      setIsStaffModalOpen(false);
      setIsOrderModalOpen(false);
      setIsExpenseModalOpen(false);
      setIsExportModalOpen(false);
      setIsBackupModalOpen(false);
      setEditingOrder(null);
      setEditingExpense(null);
    };
    // Also lock a document restored from the browser back/forward cache.
    window.addEventListener('pageshow', lockRestoredPage);
    return () => window.removeEventListener('pageshow', lockRestoredPage);
  }, []);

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

    const sessionId = `SES-${crypto.randomUUID()}`;
    setActiveSessionId(sessionId);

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

  const handleCloudSuccess=(name:string)=>{
    // Start with cloud snapshot, never show or upload the device ledger automatically.
    setRevenues(cloudItems<RevenueOrder>('orders'));setBusinessExpenses(cloudItems<BusinessExpense>('kas_keluar'));setPersonalExpenses(cloudItems<PersonalExpense>('jajan_keluar'));setStaffAccounts([]);setReserveTargets(DEFAULT_RESERVE_TARGETS);
    setCloudMode(true);setCurrentRole('owner');setCurrentUserName(name);setActiveSessionId('');setActiveView('dashboard');setShowCloudLogin(false);setIsLoginModalOpen(false);setShowLanding(false);setIsAuthenticated(true);
  };
  const handleLogout = async () => {
    const closingSession = activeSessionId;
    const wasCloud=cloudActive();
    if(wasCloud){setRevenues([]);setBusinessExpenses([]);setPersonalExpenses([]);setReserveTargets(DEFAULT_RESERVE_TARGETS);setStaffAccounts([]);void logoutCloud().catch(()=>{});setCloudMode(false);}
    setIsAuthenticated(false);
    setActiveSessionId('');
    setCurrentRole('owner');
    setCurrentUserName('Pemilik');
    setIsRoleModalOpen(false);
    setIsStaffModalOpen(false);
    setIsOrderModalOpen(false);
    setIsExpenseModalOpen(false);
    setIsExportModalOpen(false);
    setIsBackupModalOpen(false);
    setEditingOrder(null);
    setEditingExpense(null);
    setShowLanding(true);
    setShowCloudLogin(cloudConfigured);setIsLoginModalOpen(!cloudConfigured);
    if (closingSession) {
      try { await endSessionInLocal(closingSession); } catch { /* logout must not depend on audit writes */ }
    }
  };

  const [revenues, setRevenues] = useState<RevenueOrder[]>([]);
  const [businessExpenses, setBusinessExpenses] = useState<BusinessExpense[]>([]);
  const [personalExpenses, setPersonalExpenses] = useState<PersonalExpense[]>([]);

  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const [demoRole, setDemoRole] = useState<UserRole>('owner');
  const [demoRevenues, setDemoRevenues] = useState<RevenueOrder[]>(() => [...INITIAL_REVENUE_ORDERS]);
  const [demoBizExpenses, setDemoBizExpenses] = useState<BusinessExpense[]>(() => [...INITIAL_BUSINESS_EXPENSES]);
  const [demoPrsExpenses, setDemoPrsExpenses] = useState<PersonalExpense[]>(() => [...INITIAL_PERSONAL_EXPENSES]);
  const [demoReserveTargets, setDemoReserveTargets] = useState<ReserveTarget[]>(() => [...DEFAULT_RESERVE_TARGETS]);

  useEffect(() => {
    document.title = 'Keuangan Markicu — Manajemen Arus Kas';
    const unsubOrders = subscribeToOrders(setRevenues);
    const unsubBiz = subscribeToBusinessExpenses(setBusinessExpenses);
    const unsubPrs = subscribeToPersonalExpenses(setPersonalExpenses);
    const unsubStaff = subscribeToStaffAccounts(setStaffAccounts);
    const unsubTargets = subscribeToReserveTargets(setReserveTargets);
    const unsubCloud=subscribeCloudChanges(refreshLedgerSubscribers);
    const unsubStatus=subscribeCloudStatus((state,message)=>{setCloudStatus(state);setCloudMessage(message||'');});

    return () => {
      unsubOrders();
      unsubBiz();
      unsubPrs();
      unsubStaff();
      unsubTargets();unsubCloud();unsubStatus();
    };
  }, [cloudMode]);

  const [activeView, setActiveView] = useState<ActiveView>(() =>
    currentRole === 'staff' ? 'staff_workbench' : 'dashboard'
  );

  const effectiveRole: UserRole = isDemoMode ? demoRole : currentRole;
  const effectiveUser = isDemoMode
    ? demoRole === 'owner'
      ? 'Pemilik (Demo)'
      : 'Staf (Demo)'
    : currentUserName;
  const activeRevenues = isDemoMode ? demoRevenues : revenues;
  const activeBusinessExpenses = isDemoMode ? demoBizExpenses : businessExpenses;
  const activePersonalExpenses = isDemoMode ? demoPrsExpenses : personalExpenses;
  const activeReserveTargets = isDemoMode ? demoReserveTargets : reserveTargets;

  useEffect(() => {
    if (effectiveRole === 'staff' && activeView !== 'staff_workbench') {
      setActiveView('staff_workbench');
    } else if (effectiveRole === 'owner' && activeView === 'staff_workbench') {
      setActiveView('dashboard');
    }
  }, [effectiveRole, activeView]);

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
    () => computeFinancialSummary(activeRevenues, activeBusinessExpenses, activePersonalExpenses),
    [activeRevenues, activeBusinessExpenses, activePersonalExpenses]
  );

  const handleSaveOrder = async (order: RevenueOrder) => {
    if (isDemoMode) {
      setDemoRevenues((prev) => {
        const exists = prev.some((o) => o.id === order.id);
        return exists ? prev.map((o) => (o.id === order.id ? order : o)) : [order, ...prev];
      });
      showToast(editingOrder ? `Pesanan dummy ${order.id} diperbarui` : `Pesanan dummy ${order.id} ditambahkan`);
      setEditingOrder(null);
      return;
    }
    await saveOrderToLocal(order);
    showToast(editingOrder ? `Pesanan ${order.id} berhasil diperbarui` : `Pesanan ${order.id} berhasil dicatat`);
    setEditingOrder(null);
  };

  const handleDeleteOrder = async (id: string) => {
    if (effectiveRole !== 'owner') return;
    if (window.confirm('Hapus pesanan ini dari catatan pemasukan?')) {
      if (isDemoMode) {
        setDemoRevenues((prev) => prev.filter((o) => o.id !== id));
        showToast(`Pesanan dummy ${id} dihapus`);
        return;
      }
      try {await deleteOrderFromLocal(id);} catch(e){showToast(e instanceof Error?e.message:'Gagal menghapus.');return;}
      showToast(`Pesanan ${id} berhasil dihapus`);
    }
  };

  const handleTogglePaymentStatus = async (id: string) => {
    const targetOrder = activeRevenues.find((o) => o.id === id);
    if (targetOrder) {
      const nextStatus: PaymentStatus = targetOrder.paymentStatus === 'Paid' ? 'Pending' : 'Paid';
      const updated = { ...targetOrder, paymentStatus: nextStatus };
      if (isDemoMode) {
        setDemoRevenues((prev) => prev.map((o) => (o.id === id ? updated : o)));
        showToast(`Pesanan dummy ${id} ditandai ${nextStatus === 'Paid' ? 'Lunas' : 'Menunggu Pembayaran'}`);
        return;
      }
      try {await saveOrderToLocal(updated);} catch(e){showToast(e instanceof Error?e.message:'Gagal menyimpan status.');return;}
      showToast(`Pesanan ${id} ditandai ${nextStatus === 'Paid' ? 'Lunas' : 'Menunggu Pembayaran'}`);
    }
  };

  const handleAddBusinessExpense = async (expense: BusinessExpense) => {
    if (effectiveRole !== 'owner') return;
    if (isDemoMode) {
      setDemoBizExpenses((prev) => [expense, ...prev]);
      showToast(`Kas Keluar dummy dicatat: ${formatRupiah(expense.amount)}`);
      return;
    }
    await saveBizExpenseToLocal(expense);
    showToast(`Kas Keluar berhasil dicatat: ${formatRupiah(expense.amount)}`);
  };

  const handleUpdateBusinessExpense = async (updated: BusinessExpense) => {
    if (effectiveRole !== 'owner') return;
    if (isDemoMode) {
      setDemoBizExpenses((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      showToast('Catatan Kas Keluar dummy diperbarui');
      return;
    }
    await saveBizExpenseToLocal(updated);
    showToast('Catatan Kas Keluar diperbarui');
  };

  const handleDeleteBusinessExpense = async (id: string) => {
    if (effectiveRole !== 'owner') return;
    if (window.confirm('Hapus catatan kas keluar ini?')) {
      if (isDemoMode) {
        setDemoBizExpenses((prev) => prev.filter((e) => e.id !== id));
        showToast('Catatan kas keluar dummy dihapus');
        return;
      }
      try {await deleteBizExpenseFromLocal(id);} catch(e){showToast(e instanceof Error?e.message:'Gagal menghapus.');return;}
      showToast('Catatan kas keluar berhasil dihapus');
    }
  };

  const handleAddPersonalExpense = async (expense: PersonalExpense) => {
    if (effectiveRole !== 'owner') return;
    if (isDemoMode) {
      setDemoPrsExpenses((prev) => [expense, ...prev]);
      showToast(`Uang Jajan dummy dicatat: ${formatRupiah(expense.amount)}`);
      return;
    }
    await savePrsExpenseToLocal(expense);
    showToast(`Uang Jajan berhasil dicatat: ${formatRupiah(expense.amount)}`);
  };

  const handleUpdatePersonalExpense = async (updated: PersonalExpense) => {
    if (effectiveRole !== 'owner') return;
    if (isDemoMode) {
      setDemoPrsExpenses((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      showToast('Catatan Uang Jajan dummy diperbarui');
      return;
    }
    await savePrsExpenseToLocal(updated);
    showToast('Catatan Uang Jajan diperbarui');
  };

  const handleDeletePersonalExpense = async (id: string) => {
    if (effectiveRole !== 'owner') return;
    if (window.confirm('Hapus catatan uang jajan ini?')) {
      if (isDemoMode) {
        setDemoPrsExpenses((prev) => prev.filter((e) => e.id !== id));
        showToast('Catatan uang jajan dummy dihapus');
        return;
      }
      try {await deletePrsExpenseFromLocal(id);} catch(e){showToast(e instanceof Error?e.message:'Gagal menghapus.');return;}
      showToast('Catatan uang jajan berhasil dihapus');
    }
  };

  const handleSaveReserveTarget = async (target: ReserveTarget) => {
    if (isDemoMode) {
      setDemoReserveTargets((prev) => prev.map((t) => (t.id === target.id ? target : t)));
      showToast(`Target demo "${target.label}" diperbarui`);
      return;
    }
    await saveReserveTargetToLocal(target);
  };

  const handleSaveStaffAccount = async (account: StaffAccount) => {
    if (isDemoMode || effectiveRole !== 'owner') return;
    await saveStaffAccountToLocal(account);
    showToast(`Akun staf ${account.name} disimpan di IndexedDB`);
  };

  const handleDeleteStaffAccount = async (id: string) => {
    if (isDemoMode || effectiveRole !== 'owner') return;
    await deleteStaffAccountFromLocal(id);
    showToast('Akun staf dihapus dari IndexedDB');
  };

  const handleResetData = async () => {
    if(cloudMode){showToast('Reset penuh tidak tersedia di mode Cloud.');return;}
    if (effectiveRole !== 'owner') return;
    if (isDemoMode) {
      setDemoRevenues([...INITIAL_REVENUE_ORDERS]);
      setDemoBizExpenses([...INITIAL_BUSINESS_EXPENSES]);
      setDemoPrsExpenses([...INITIAL_PERSONAL_EXPENSES]);
      setDemoReserveTargets([...DEFAULT_RESERVE_TARGETS]);
      showToast('Data dummy demo dikembalikan ke kondisi awal.');
      return;
    }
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
    if (effectiveRole !== 'owner') return;
    if (isDemoMode) {
      downloadFullBackupJson({
        app: 'Markicu Financial Terminal',
        version: 2,
        exportedAt: new Date().toISOString(),
        orders: demoRevenues,
        kas_keluar: demoBizExpenses,
        jajan_keluar: demoPrsExpenses,
        staff_accounts: [],
        reserve_targets: demoReserveTargets,
      });
      showToast('Data dummy demo (.json) berhasil diunduh');
      return;
    }
    const payload = await createLocalBackupPayload();
    downloadFullBackupJson(payload);
    showToast(cloudMode?'Cadangan cloud (.json) berhasil diunduh':'Cadangan penuh IndexedDB (.json) berhasil diunduh');
  };

  const handleSwitchRole = (newRole: UserRole) => {
    if(cloudMode)return;
    if (isDemoMode) {
      setDemoRole(newRole);
      setActiveView(newRole === 'staff' ? 'staff_workbench' : 'dashboard');
      showToast(newRole === 'staff' ? 'Pratinjau Demo: Mode Staf' : 'Pratinjau Demo: Mode Pemilik');
      return;
    }
    const nextUserName = newRole === 'staff' ? 'Operator Shift' : 'Pemilik';
    setCurrentRole(newRole);
    setCurrentUserName(nextUserName);
    if (newRole === 'staff') {
      setActiveView('staff_workbench');
      showToast('Tampilan dikunci ke mode Staf Operasional');
    } else {
      setActiveView('dashboard');
      showToast('Akses penuh Pemilik dibuka');
    }
  };

  const handleOpenAccountLoginFromLanding = () => {
    setIsDemoMode(false);
    setShowLanding(true);
    setShowCloudLogin(cloudConfigured);setIsLoginModalOpen(!cloudConfigured);
  };

  const handleContinueToDashboard = () => {
    if (!isAuthenticated) {
      handleOpenAccountLoginFromLanding();
      return;
    }
    setIsDemoMode(false);
    setShowLanding(false);
    setIsLoginModalOpen(false);
  };

  const handleBackToPortfolio = () => {
    setIsDemoMode(false);
    setIsLoginModalOpen(false);setShowCloudLogin(false);
    setShowLanding(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {showLanding || !isAuthenticated ? (
          <PortfolioLanding
            key="view-portfolio-landing"
            theme={theme}
            onToggleTheme={setTheme}
            hasActiveSession={isAuthenticated}
            currentRole={currentRole}
            currentUserName={currentUserName}
            onLoginAccount={handleOpenAccountLoginFromLanding}
            onContinueToDashboard={handleContinueToDashboard}
          />
        ) : (
          <motion.div
            key="view-terminal-app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            className="min-h-screen flex flex-col bg-[#F4F4F4] dark:bg-[#090909] text-slate-900 dark:text-zinc-100 transition-colors duration-300"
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

        {/* Demo Mode Strip Banner */}
        {isDemoMode && (
          <div id="demo-mode-banner" className="px-3 sm:px-6 pt-2">
            <div className="max-w-7xl mx-auto px-3.5 py-2 rounded-2xl bg-blue-50/95 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/70 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider">
                  Mode Demo &bull; Data Dummy
                </span>
                <span className="text-slate-600 dark:text-zinc-300 hidden md:inline">
                  Menampilkan data contoh simulasi secara lokal di memori peramban.
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  id="btn-demo-switch-owner"
                  type="button"
                  onClick={() => handleSwitchRole('owner')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                    demoRole === 'owner'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700'
                  }`}
                >
                  Tampilan Pemilik
                </button>
                <button
                  id="btn-demo-switch-staff"
                  type="button"
                  onClick={() => handleSwitchRole('staff')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                    demoRole === 'staff'
                      ? 'bg-amber-500 text-white'
                      : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700'
                  }`}
                >
                  Tampilan Staf
                </button>
                <button
                  id="btn-demo-open-login"
                  type="button"
                  onClick={handleOpenAccountLoginFromLanding}
                  className="px-2.5 py-1 rounded-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-[11px] font-semibold text-slate-700 dark:text-zinc-200 hover:border-blue-400 cursor-pointer"
                >
                  Masuk Akun Asli
                </button>
                <button
                  id="btn-demo-back-portfolio"
                  type="button"
                  onClick={handleBackToPortfolio}
                  className="px-2.5 py-1 rounded-full bg-slate-200/80 dark:bg-zinc-800 text-[11px] font-semibold text-slate-700 dark:text-zinc-200 cursor-pointer"
                >
                  Portofolio
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Top Navigation Header */}
        <TerminalHeader
          activeView={activeView}
          onSelectView={setActiveView}
          onOpenOrderModal={() => {
            setEditingOrder(null);
            setIsOrderModalOpen(true);
          }}
          orderCount={activeRevenues.length}
          bizExpenseCount={activeBusinessExpenses.length}
          personalExpenseCount={activePersonalExpenses.length}
          currentRole={effectiveRole}
          currentUser={effectiveUser}
          theme={theme}
          onToggleTheme={setTheme}
          onOpenRoleModal={() => {if(!cloudMode)setIsRoleModalOpen(true);}}
          onOpenExportModal={() => setIsExportModalOpen(true)}
          onOpenBackupModal={openBackupModal}
          onOpenStaffModal={!isDemoMode && !cloudMode ? () => setIsStaffModalOpen(true) : undefined}
          onLogout={isDemoMode ? handleBackToPortfolio : handleLogout}
          cloudMode={cloudMode}
        />

        {/* Main Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 pt-4 sm:pt-5 pb-24 sm:pb-10">
          {cloudMode && <div className="glass-card rounded-2xl p-3 mb-4 flex flex-wrap items-center justify-between gap-2 text-xs" aria-live="polite"><div className="space-y-1"><div className="font-semibold">Cloud Sync · <span className={cloudStatus==='synced'?'text-emerald-600 dark:text-emerald-400':'text-amber-600 dark:text-amber-400'}>{cloudStatus==='synced'?'Tersinkron':cloudStatus==='syncing'?'Menyinkronkan…':cloudStatus==='offline'?'Offline':'Periksa koneksi'}</span></div><p className="text-zinc-500 dark:text-zinc-400">{cloudMessage||'Data cloud terpisah dari data lokal. Impor cadangan hanya jika sudah siap.'}</p></div><button onClick={()=>void refreshCloud().catch(()=>{})} className="glass-subcard rounded-full px-3 py-1.5">Sinkronkan</button></div>}

          {effectiveRole === 'staff' && (
            <StaffWorkbenchView
              orders={activeRevenues}
              onOpenAddModal={() => {
                setEditingOrder(null);
                setIsOrderModalOpen(true);
              }}
              onTogglePaymentStatus={handleTogglePaymentStatus}
              onEditOrder={(order) => {
                setEditingOrder(order);
                setIsOrderModalOpen(true);
              }}
              onOpenRoleModal={() => {if(!cloudMode)setIsRoleModalOpen(true);}}
              onOpenExportModal={() => setIsExportModalOpen(true)}
              onOpenBackupModal={openBackupModal}
            />
          )}

          {effectiveRole === 'owner' && (
            <AnimatePresence mode="wait">
              {activeView === 'dashboard' && (
                <ExecutiveDashboard
                  cloudMode={cloudMode}
                  key="view-dashboard"
                  summary={summary}
                  revenues={activeRevenues}
                  businessExpenses={activeBusinessExpenses}
                  personalExpenses={activePersonalExpenses}
                  reserveTargets={activeReserveTargets}
                  onSaveReserveTarget={handleSaveReserveTarget}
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
                  onOpenStaffModal={!isDemoMode && !cloudMode ? () => setIsStaffModalOpen(true) : undefined}
                />
              )}

              {activeView === 'revenue' && (
                <RevenueTable
                  key="view-revenue"
                  orders={activeRevenues}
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
                  expenses={activeBusinessExpenses}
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
                  expenses={activePersonalExpenses}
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
          {effectiveRole === 'owner' ? (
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
                onClick={isDemoMode ? handleBackToPortfolio : handleLogout}
                className="flex flex-col items-center py-1 px-2 text-[10px] font-semibold text-rose-500"
              >
                <LogOut className="w-4 h-4 mb-0.5" />
                <span>{isDemoMode ? 'Portofolio' : 'Keluar'}</span>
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
          role={effectiveRole}
        />

        {effectiveRole === 'owner' && (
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
          isOpen={isRoleModalOpen && !cloudMode}
          onClose={() => setIsRoleModalOpen(false)}
          currentRole={effectiveRole}
          onSwitchRole={handleSwitchRole}
          ownerPin={isDemoMode ? '' : ownerPin}
          isDemoMode={isDemoMode}
          onUpdateOwnerPin={
            isDemoMode
              ? undefined
              : (newPin) => {
                  setOwnerPin(newPin);
                  showToast('PIN Pemilik berhasil diperbarui');
                }
          }
        />

        <DailyLogExportModal
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          role={effectiveRole}
          revenues={activeRevenues}
          businessExpenses={activeBusinessExpenses}
          personalExpenses={activePersonalExpenses}
          onOpenBackupModal={() => openBackupModal('export')}
          onExportSuccess={(count, formatName) => {
            showToast(`Berhasil mengekspor ${count} data ke format ${formatName}`);
          }}
        />

        <LocalBackupModal
          isOpen={isBackupModalOpen}
          onClose={() => setIsBackupModalOpen(false)}
          initialTab={backupModalInitialTab}
          role={effectiveRole}
          orderCount={activeRevenues.length}
          bizCount={activeBusinessExpenses.length}
          prsCount={activePersonalExpenses.length}
          staffCount={isDemoMode ? 0 : staffAccounts.length}
          onNotify={showToast}
          cloudMode={cloudMode}
          isDemoMode={isDemoMode}
          demoBackupPayload={
            isDemoMode
              ? {
                  app: 'Markicu Financial Terminal',
                  version: 2,
                  exportedAt: new Date().toISOString(),
                  orders: demoRevenues,
                  kas_keluar: demoBizExpenses,
                  jajan_keluar: demoPrsExpenses,
                  staff_accounts: [],
                  reserve_targets: demoReserveTargets,
                }
              : undefined
          }
          onDemoRestore={(payload, mode) => {
            if (mode === 'replace') {
              setDemoRevenues(payload.orders);
              setDemoBizExpenses(payload.kas_keluar);
              setDemoPrsExpenses(payload.jajan_keluar);
              if (payload.reserve_targets?.length) {
                setDemoReserveTargets(payload.reserve_targets);
              }
            } else {
              setDemoRevenues((prev) => {
                const map = new Map(prev.map((item) => [item.id, item]));
                payload.orders.forEach((item) => map.set(item.id, item));
                return Array.from(map.values());
              });
              setDemoBizExpenses((prev) => {
                const map = new Map(prev.map((item) => [item.id, item]));
                payload.kas_keluar.forEach((item) => map.set(item.id, item));
                return Array.from(map.values());
              });
              setDemoPrsExpenses((prev) => {
                const map = new Map(prev.map((item) => [item.id, item]));
                payload.jajan_keluar.forEach((item) => map.set(item.id, item));
                return Array.from(map.values());
              });
            }
            return {
              orders: payload.orders.length,
              biz: payload.kas_keluar.length,
              prs: payload.jajan_keluar.length,
            };
          }}
        />


        {!isDemoMode && !cloudMode && effectiveRole === 'owner' && (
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
                onClick={() => {if(!cloudMode)setIsRoleModalOpen(true);}}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 font-semibold text-[11px] cursor-pointer"
              >
                {effectiveRole === 'owner' ? (
                  <>
                    <Unlock className="w-3 h-3 text-emerald-500" />
                    <span>{cloudMode ? 'Pemilik Cloud' : isDemoMode ? 'Mode Demo Pemilik' : 'Mode Pemilik'}</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3 text-amber-500" />
                    <span>{isDemoMode ? 'Mode Demo Staf' : 'Mode Staf'}</span>
                  </>
                )}
              </button>

              {!isDemoMode && !cloudMode && effectiveRole === 'owner' && (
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

              {!isDemoMode && isAuthenticated && (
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
              {!isDemoMode && (
                <button
                  id="btn-footer-import-data"
                  type="button"
                  onClick={() => openBackupModal('import')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold text-[11px] cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Impor Data</span>
                </button>
              )}

              {!isDemoMode && (
                <button
                  id="btn-footer-local-backup"
                  type="button"
                  onClick={() => openBackupModal('export')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 font-semibold text-[11px] cursor-pointer"
                >
                  <HardDrive className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Cadangkan &amp; Impor</span>
                </button>
              )}

              <button
                id="btn-footer-export-daily"
                type="button"
                onClick={() => setIsExportModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold text-[11px] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Laporan Harian</span>
              </button>

              {effectiveRole === 'owner' && (
                <>
                  <button
                    type="button"
                    onClick={handleExportFullJson}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 font-semibold text-[11px] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>JSON Cepat</span>
                  </button>

                  {!cloudMode && <button
                    id="btn-reset-archive"
                    type="button"
                    onClick={handleResetData}
                    disabled={isResetting}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-semibold text-[11px] cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
                    <span>{isResetting ? 'Membersihkan...' : 'Reset Data'}</span>
                  </button>}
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
        <LoginModal
          isOpen={!isDemoMode && isLoginModalOpen && !showCloudLogin && !cloudMode}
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

        <CloudLoginModal open={showCloudLogin} onLogin={handleCloudSuccess} onLocal={()=>{setShowCloudLogin(false);setIsLoginModalOpen(true);}} onClose={handleBackToPortfolio}/>
    </MotionConfig>
  );
}
