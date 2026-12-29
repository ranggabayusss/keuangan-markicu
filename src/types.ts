export type ExpenseCategory = 'Tools' | 'Chemicals' | 'Marketing' | 'Misc';

export type PaymentMethod = 'Cash' | 'QRIS' | 'Bank Transfer';

export type PaymentStatus = 'Pending' | 'Paid';

export type ThemeMode = 'light' | 'dark';

export interface ServiceCatalogItem {
  id: string;
  name: string;
  basePrice: number;
  description?: string;
}

export interface RevenueOrder {
  cloudRevision?: number;
  id: string;
  date: string; // YYYY-MM-DD
  clientName: string;
  serviceType?: string; // e.g. "Signature Deep Care"
  basePrice?: number; // Base rate per shoe (Rp)
  discountAmount?: number; // Optional discount (Rp)
  qty: number; // Number of Shoes
  totalRevenue: number; // Rp = (basePrice * qty) - discountAmount
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  serviceNotes?: string; // e.g. "Deep Clean + Repaint"
  // Automated Calculated values (stored or derived)
  modalHpp: number; // qty * 5000
  netProfit: number; // totalRevenue - modalHpp
  businessFund: number; // netProfit / 2 (Kas Markicu)
  personalFund: number; // netProfit / 2 (Uang Jajan)
}

export interface BusinessExpense {
  cloudRevision?: number;
  id: string;
  date: string; // YYYY-MM-DD
  itemDescription: string;
  category: ExpenseCategory;
  amount: number; // Rp
}

export interface PersonalExpense {
  cloudRevision?: number;
  id: string;
  date: string; // YYYY-MM-DD
  itemDescription: string;
  amount: number; // Rp
}

export type UserRole = 'owner' | 'staff';

export interface UserSession {
  sessionId: string;
  role: UserRole;
  userName: string;
  loginTime: string;
  lastActive: string;
  deviceInfo?: string;
  status: 'active' | 'logged_out';
}

export interface StaffAccount {
  id: string;
  name: string;
  shiftRole: string;
  accessPin: string;
  status: 'active' | 'suspended';
  createdAt: string;
  updatedAt?: string;
  notes?: string;
}

export interface ReserveTarget {
  cloudRevision?: number;
  id: 'kas_reserve' | 'hpp_buffer' | 'jajan_cap';
  label: string;
  subtitle: string;
  targetAmount: number;
  accent: 'blue' | 'emerald' | 'amber' | 'violet';
}

export interface LocalBackupPayload {
  app: 'Markicu Financial Terminal';
  version: number;
  exportedAt: string;
  orders: RevenueOrder[];
  kas_keluar: BusinessExpense[];
  jajan_keluar: PersonalExpense[];
  staff_accounts: StaffAccount[];
  reserve_targets: ReserveTarget[];
}

export type ActiveView =
  | 'dashboard'
  | 'revenue'
  | 'business_expenses'
  | 'personal_expenses'
  | 'staff_workbench';

export interface FinancialSummary {
  activeBusinessFundBalance: number; // Sum(businessFund) - Sum(businessExpenses)
  activePersonalFundBalance: number; // Sum(personalFund) - Sum(personalExpenses)
  availableModalHpp: number; // Sum(modalHpp)
  totalGrossRevenue: number;
  totalNetProfit: number;
  totalBusinessExpenses: number;
  totalPersonalExpenses: number;
  totalShoesRestored: number;
}
