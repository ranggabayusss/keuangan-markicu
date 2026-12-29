import Dexie, { Table } from 'dexie';
import {cloudActive, cloudItems, cleanItem, refreshCloud, saveCloudItem, deleteCloudItem, importCloud} from './cloudService';
import {
  RevenueOrder,
  BusinessExpense,
  PersonalExpense,
  UserSession,
  StaffAccount,
  ReserveTarget,
  LocalBackupPayload,
} from '../types';
import { calculateRevenueTotal } from '../utils/formatters';

const SEEDED_FLAG_KEY = 'markicu_indexeddb_seeded_v1';

export const DEFAULT_RESERVE_TARGETS: ReserveTarget[] = [
  {
    id: 'kas_reserve',
    label: 'Dana Cadangan Kas Markicu',
    subtitle: 'Cadangan ekspansi workshop & peralatan',
    targetAmount: 1000000,
    accent: 'blue',
  },
  {
    id: 'hpp_buffer',
    label: 'Dana Bahan & HPP',
    subtitle: 'Alokasi khusus restok cairan pembersih & sikat',
    targetAmount: 250000,
    accent: 'amber',
  },
  {
    id: 'jajan_cap',
    label: 'Target Saldo Uang Jajan',
    subtitle: 'Cadangan pembagian hasil pribadi pemilik',
    targetAmount: 500000,
    accent: 'violet',
  },
];

class MarkicuTerminalDB extends Dexie {
  orders!: Table<RevenueOrder, string>;
  kas_keluar!: Table<BusinessExpense, string>;
  jajan_keluar!: Table<PersonalExpense, string>;
  terminal_sessions!: Table<UserSession, string>;
  staff_accounts!: Table<StaffAccount, string>;
  reserve_targets!: Table<ReserveTarget, string>;

  constructor() {
    super('MarkicuTerminalDB');
    this.version(1).stores({
      orders: 'id, date, paymentStatus, paymentMethod, clientName',
      kas_keluar: 'id, date, category',
      jajan_keluar: 'id, date',
      terminal_sessions: 'sessionId, status, role',
      staff_accounts: 'id, status, accessPin',
      reserve_targets: 'id',
    });
  }
}

export const localDb = new MarkicuTerminalDB();

type StoreTopic =
  | 'orders'
  | 'kas_keluar'
  | 'jajan_keluar'
  | 'terminal_sessions'
  | 'staff_accounts'
  | 'reserve_targets';

const listeners: Record<StoreTopic, Set<() => void>> = {
  orders: new Set(),
  kas_keluar: new Set(),
  jajan_keluar: new Set(),
  terminal_sessions: new Set(),
  staff_accounts: new Set(),
  reserve_targets: new Set(),
};

const syncChannel =
  typeof BroadcastChannel !== 'undefined'
    ? new BroadcastChannel('markicu_local_db_sync')
    : null;

if (syncChannel) {
  syncChannel.onmessage = (event: MessageEvent<{ topic?: StoreTopic | 'all' }>) => {
    const topic = event.data?.topic;
    if (!topic || topic === 'all') {
      (Object.keys(listeners) as StoreTopic[]).forEach((t) => {
        listeners[t].forEach((fn) => fn());
      });
    } else if (listeners[topic]) {
      listeners[topic].forEach((fn) => fn());
    }
  };
}

function notifyTopic(topic: StoreTopic | 'all') {
  if (topic === 'all') {
    (Object.keys(listeners) as StoreTopic[]).forEach((t) => {
      listeners[t].forEach((fn) => fn());
    });
  } else {
    listeners[topic].forEach((fn) => fn());
  }
  syncChannel?.postMessage({ topic });
}

function normalizeOrder(raw: Partial<RevenueOrder> & { numberOfShoes?: number; notes?: string }): RevenueOrder {
  const qty = Math.max(1, Number(raw.qty) || Number(raw.numberOfShoes) || 1);
  const basePrice = typeof raw.basePrice === 'number' && !isNaN(raw.basePrice) ? raw.basePrice : 35000;
  const discountAmount = typeof raw.discountAmount === 'number' && !isNaN(raw.discountAmount) ? raw.discountAmount : 0;
  const totalRevenue =
    typeof raw.totalRevenue === 'number' && !isNaN(raw.totalRevenue)
      ? raw.totalRevenue
      : calculateRevenueTotal(basePrice, qty, discountAmount);
  const modalHpp = typeof raw.modalHpp === 'number' && !isNaN(raw.modalHpp) ? raw.modalHpp : qty * 5000;
  const netProfit = typeof raw.netProfit === 'number' && !isNaN(raw.netProfit) ? raw.netProfit : totalRevenue - modalHpp;
  const businessFund =
    typeof raw.businessFund === 'number' && !isNaN(raw.businessFund) ? raw.businessFund : Math.round(netProfit / 2);
  const personalFund =
    typeof raw.personalFund === 'number' && !isNaN(raw.personalFund) ? raw.personalFund : netProfit - businessFund;

  return {
    ...(raw.cloudRevision !== undefined ? { cloudRevision: raw.cloudRevision } : {}),
    id: String(raw.id || `ORD-${Date.now()}`).trim(),
    date: raw.date || new Date().toISOString().split('T')[0],
    clientName: raw.clientName || 'Pelanggan',
    serviceType: raw.serviceType || 'Signature Deep Care',
    basePrice,
    discountAmount,
    qty,
    totalRevenue,
    paymentMethod: raw.paymentMethod || 'Cash',
    paymentStatus: raw.paymentStatus || 'Pending',
    serviceNotes: raw.serviceNotes || raw.notes || '',
    modalHpp,
    netProfit,
    businessFund,
    personalFund,
  };
}

let initPromise: Promise<void> | null = null;

/**
 * Opens IndexedDB and initializes a new empty workspace.
 * Preserves existing data and imports legacy localStorage once.
 */
export function refreshLedgerSubscribers() { notifyTopic('all'); }

export function ensureInitialized(): Promise<void> {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    await localDb.open();

    const alreadySeeded = (() => {
      try {
        return localStorage.getItem(SEEDED_FLAG_KEY) === 'true';
      } catch {
        return false;
      }
    })();

    const [ordersCount, bizCount, prsCount, targetCount] = await Promise.all([
      localDb.orders.count(),
      localDb.kas_keluar.count(),
      localDb.jajan_keluar.count(),
      localDb.reserve_targets.count(),
    ]);

    if (targetCount === 0) {
      await localDb.reserve_targets.bulkPut(DEFAULT_RESERVE_TARGETS);
    }

    if (!alreadySeeded && ordersCount === 0 && bizCount === 0 && prsCount === 0) {
      try {
        const legacyOrders = JSON.parse(localStorage.getItem('markicu_revenue_v1') || '[]');
        const legacyBiz = JSON.parse(localStorage.getItem('markicu_biz_exp_v1') || '[]');
        const legacyPrs = JSON.parse(localStorage.getItem('markicu_prs_exp_v1') || '[]');

        if (Array.isArray(legacyOrders) && legacyOrders.length > 0) {
          await localDb.orders.bulkPut(legacyOrders.map(normalizeOrder));
        }
        if (Array.isArray(legacyBiz) && legacyBiz.length > 0) {
          await localDb.kas_keluar.bulkPut(legacyBiz);
        }
        if (Array.isArray(legacyPrs) && legacyPrs.length > 0) {
          await localDb.jajan_keluar.bulkPut(legacyPrs);
        }
      } catch {
        // Ignore malformed legacy storage; new workspaces start empty.
      }

      try {
        localStorage.setItem(SEEDED_FLAG_KEY, 'true');
      } catch {
        // Ignore storage restrictions
      }
    }
  })();

  return initPromise;
}

function createReactiveSubscription<T>(
  topic: StoreTopic,
  fetcher: () => Promise<T>,
  callback: (data: T) => void
): () => void {
  let active = true;

  const runFetch = async () => {
    try {
      const wasCloud=cloudActive();
      if (!wasCloud) await ensureInitialized();
      const result = await fetcher();
      if (active && wasCloud===cloudActive()) callback(result);
    } catch (err) {
      console.error(`[IndexedDB] Error reading ${topic}:`, err);
    }
  };

  listeners[topic].add(runFetch);
  void runFetch();

  return () => {
    active = false;
    listeners[topic].delete(runFetch);
  };
}

// ==========================================
// REACTIVE SUBSCRIPTIONS (INDEXEDDB)
// ==========================================

export const subscribeToOrders = (callback: (data: RevenueOrder[]) => void) =>
  createReactiveSubscription(
    'orders',
    async () => {
      const rows = cloudActive() ? cloudItems<RevenueOrder>('orders') : await localDb.orders.toArray();
      return rows
        .map(normalizeOrder)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    },
    callback
  );

export const subscribeToBusinessExpenses = (callback: (data: BusinessExpense[]) => void) =>
  createReactiveSubscription(
    'kas_keluar',
    async () => {
      const rows = cloudActive() ? cloudItems<BusinessExpense>('kas_keluar') : await localDb.kas_keluar.toArray();
      return rows
        .map((d) => ({
          id: String(d.id).trim(),
          ...(d.cloudRevision !== undefined ? {cloudRevision:d.cloudRevision} : {}),
          date: d.date || new Date().toISOString().split('T')[0],
          itemDescription: d.itemDescription || '',
          category: d.category || 'Chemicals',
          amount: Number(d.amount) || 0,
        }))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    },
    callback
  );

export const subscribeToPersonalExpenses = (callback: (data: PersonalExpense[]) => void) =>
  createReactiveSubscription(
    'jajan_keluar',
    async () => {
      const rows = cloudActive() ? cloudItems<PersonalExpense>('jajan_keluar') : await localDb.jajan_keluar.toArray();
      return rows
        .map((d) => ({
          id: String(d.id).trim(),
          ...(d.cloudRevision !== undefined ? {cloudRevision:d.cloudRevision} : {}),
          date: d.date || new Date().toISOString().split('T')[0],
          itemDescription: d.itemDescription || '',
          amount: Number(d.amount) || 0,
        }))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    },
    callback
  );

export const subscribeToActiveSessions = (callback: (sessions: UserSession[]) => void) =>
  createReactiveSubscription(
    'terminal_sessions',
    async () => {
      const rows = await localDb.terminal_sessions.toArray();
      return rows.sort((a, b) => b.loginTime.localeCompare(a.loginTime));
    },
    callback
  );

export const subscribeToStaffAccounts = (callback: (accounts: StaffAccount[]) => void) =>
  createReactiveSubscription(
    'staff_accounts',
    async () => {
      if (cloudActive()) return [];
      const rows = await localDb.staff_accounts.toArray();
      return rows
        .map((d) => ({
          id: String(d.id).trim(),
          name: d.name || 'Anggota Staf',
          shiftRole: d.shiftRole || 'Operator Shift',
          accessPin: String(d.accessPin || '1234'),
          status: (d.status === 'suspended' ? 'suspended' : 'active') as 'active' | 'suspended',
          createdAt: d.createdAt || new Date().toISOString(),
          updatedAt: d.updatedAt,
          notes: d.notes || '',
        }))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    callback
  );

export const subscribeToReserveTargets = (callback: (targets: ReserveTarget[]) => void) =>
  createReactiveSubscription(
    'reserve_targets',
    async () => {
      const rows = cloudActive() ? cloudItems<ReserveTarget>('reserve_targets') : await localDb.reserve_targets.toArray();
      if (rows.length === 0) return DEFAULT_RESERVE_TARGETS;
      return DEFAULT_RESERVE_TARGETS.map((def) => {
        const stored = rows.find((r) => r.id === def.id);
        return stored ? { ...def, targetAmount: stored.targetAmount, cloudRevision: stored.cloudRevision } : def;
      });
    },
    callback
  );

// ==========================================
// MUTATIONS (ORDERS, EXPENSES, SESSIONS, STAFF, TARGETS)
// ==========================================

export const saveOrderToLocal = async (order: RevenueOrder): Promise<void> => {
  if (cloudActive()) { await saveCloudItem('orders', normalizeOrder(order)); return; }
  await ensureInitialized();
  await localDb.orders.put(normalizeOrder(order));
  notifyTopic('orders');
};

export const bulkSaveOrdersToLocal = async (orders: RevenueOrder[]): Promise<void> => {
  await ensureInitialized();
  await localDb.orders.bulkPut(orders.map(normalizeOrder));
  notifyTopic('orders');
};

export const deleteOrderFromLocal = async (id: string): Promise<void> => {
  if (cloudActive()) { await deleteCloudItem('orders',id); return; }
  await ensureInitialized();
  await localDb.orders.delete(id);
  notifyTopic('orders');
};

export const saveBizExpenseToLocal = async (expense: BusinessExpense): Promise<void> => {
  if (cloudActive()) { await saveCloudItem('kas_keluar', expense); return; }
  await ensureInitialized();
  await localDb.kas_keluar.put({ ...expense, amount: Number(expense.amount) || 0 });
  notifyTopic('kas_keluar');
};

export const deleteBizExpenseFromLocal = async (id: string): Promise<void> => {
  if (cloudActive()) { await deleteCloudItem('kas_keluar',id); return; }
  await ensureInitialized();
  await localDb.kas_keluar.delete(id);
  notifyTopic('kas_keluar');
};

export const savePrsExpenseToLocal = async (expense: PersonalExpense): Promise<void> => {
  if (cloudActive()) { await saveCloudItem('jajan_keluar', expense); return; }
  await ensureInitialized();
  await localDb.jajan_keluar.put({ ...expense, amount: Number(expense.amount) || 0 });
  notifyTopic('jajan_keluar');
};

export const deletePrsExpenseFromLocal = async (id: string): Promise<void> => {
  if (cloudActive()) { await deleteCloudItem('jajan_keluar',id); return; }
  await ensureInitialized();
  await localDb.jajan_keluar.delete(id);
  notifyTopic('jajan_keluar');
};

export const recordSessionToLocal = async (session: UserSession): Promise<void> => {
  await ensureInitialized();
  await localDb.terminal_sessions.put(session);
  notifyTopic('terminal_sessions');
};

export const endSessionInLocal = async (sessionId: string): Promise<void> => {
  await ensureInitialized();
  await localDb.terminal_sessions.update(sessionId, {
    status: 'logged_out',
    lastActive: new Date().toISOString(),
  });
  notifyTopic('terminal_sessions');
};

export const saveStaffAccountToLocal = async (account: StaffAccount): Promise<boolean> => {
  await ensureInitialized();
  await localDb.staff_accounts.put(account);
  notifyTopic('staff_accounts');
  return true;
};

export const deleteStaffAccountFromLocal = async (id: string): Promise<boolean> => {
  await ensureInitialized();
  await localDb.staff_accounts.delete(id);
  notifyTopic('staff_accounts');
  return true;
};

export const saveReserveTargetToLocal = async (target: ReserveTarget): Promise<void> => {
  if (cloudActive()) { await saveCloudItem('reserve_targets', target); return; }
  await ensureInitialized();
  await localDb.reserve_targets.put(target);
  notifyTopic('reserve_targets');
};

// ==========================================
// RESET, RESEED & FULL JSON BACKUP / RESTORE
// ==========================================

export const clearAllLedgerDataFromLocal = async (): Promise<{
  orders: number;
  biz: number;
  prs: number;
}> => {
  if(cloudActive()) throw new Error('Reset penuh dinonaktifkan di Cloud.');
  await ensureInitialized();
  const [orders, biz, prs] = await Promise.all([
    localDb.orders.count(),
    localDb.kas_keluar.count(),
    localDb.jajan_keluar.count(),
  ]);

  await localDb.transaction('rw', [localDb.orders, localDb.kas_keluar, localDb.jajan_keluar], async () => {
    await localDb.orders.clear();
    await localDb.kas_keluar.clear();
    await localDb.jajan_keluar.clear();
  });

  try {
    localStorage.setItem(SEEDED_FLAG_KEY, 'true');
  } catch {
    // ignore
  }

  notifyTopic('all');
  return { orders, biz, prs };
};

export const createLocalBackupPayload = async (): Promise<LocalBackupPayload> => {
  if (cloudActive()) { await refreshCloud(); if(!cloudActive()) throw new Error('Sesi cloud berakhir.'); return {app:'Markicu Financial Terminal', version:2, exportedAt:new Date().toISOString(), orders:cloudItems<RevenueOrder>('orders').map(cleanItem),kas_keluar:cloudItems<BusinessExpense>('kas_keluar').map(cleanItem),jajan_keluar:cloudItems<PersonalExpense>('jajan_keluar').map(cleanItem),staff_accounts:[],reserve_targets:cloudItems<ReserveTarget>('reserve_targets').map(cleanItem)}; }
  await ensureInitialized();
  const [orders, kas_keluar, jajan_keluar, staff_accounts, reserve_targets] = await Promise.all([
    localDb.orders.toArray(),
    localDb.kas_keluar.toArray(),
    localDb.jajan_keluar.toArray(),
    localDb.staff_accounts.toArray(),
    localDb.reserve_targets.toArray(),
  ]);

  return {
    app: 'Markicu Financial Terminal',
    version: 2,
    exportedAt: new Date().toISOString(),
    orders: orders.map(normalizeOrder),
    kas_keluar,
    jajan_keluar,
    staff_accounts,
    reserve_targets: reserve_targets.length > 0 ? reserve_targets : DEFAULT_RESERVE_TARGETS,
  };
};

export const restoreLocalBackupPayload = async (
  payload: LocalBackupPayload,
  mode: 'replace' | 'merge' = 'replace'
): Promise<{ orders: number; biz: number; prs: number; staff: number; skipped?: number }> => {
  if (cloudActive()) {if(mode==='replace') throw new Error('Timpa penuh dinonaktifkan di Cloud. Gunakan impor gabungan.'); return importCloud(payload);}
  await ensureInitialized();

  const normalizedOrders = (payload.orders || []).map(normalizeOrder);
  const bizList = (payload.kas_keluar || []).map((b) => ({
    id: String(b.id).trim(),
    date: b.date || new Date().toISOString().split('T')[0],
    itemDescription: b.itemDescription || '',
    category: b.category || 'Misc',
    amount: Number(b.amount) || 0,
  }));
  const prsList = (payload.jajan_keluar || []).map((p) => ({
    id: String(p.id).trim(),
    date: p.date || new Date().toISOString().split('T')[0],
    itemDescription: p.itemDescription || '',
    amount: Number(p.amount) || 0,
  }));
  const staffList = payload.staff_accounts || [];
  const targetList = payload.reserve_targets || [];

  await localDb.transaction(
    'rw',
    [
      localDb.orders,
      localDb.kas_keluar,
      localDb.jajan_keluar,
      localDb.staff_accounts,
      localDb.reserve_targets,
    ],
    async () => {
      if (mode === 'replace') {
        await localDb.orders.clear();
        await localDb.kas_keluar.clear();
        await localDb.jajan_keluar.clear();
        if (staffList.length > 0) await localDb.staff_accounts.clear();
        if (targetList.length > 0) await localDb.reserve_targets.clear();
      }

      if (normalizedOrders.length > 0) await localDb.orders.bulkPut(normalizedOrders);
      if (bizList.length > 0) await localDb.kas_keluar.bulkPut(bizList);
      if (prsList.length > 0) await localDb.jajan_keluar.bulkPut(prsList);
      if (staffList.length > 0) await localDb.staff_accounts.bulkPut(staffList);
      if (targetList.length > 0) await localDb.reserve_targets.bulkPut(targetList);
    }
  );

  try {
    localStorage.setItem(SEEDED_FLAG_KEY, 'true');
  } catch {
    // ignore
  }

  notifyTopic('all');
  return {
    orders: normalizedOrders.length,
    biz: bizList.length,
    prs: prsList.length,
    staff: staffList.length,
  };
};
