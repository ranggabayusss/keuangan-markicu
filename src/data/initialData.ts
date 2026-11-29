import { RevenueOrder, BusinessExpense, PersonalExpense, PaymentMethod, PaymentStatus } from '../types';
import { calculateOrderMetrics } from '../utils/formatters';

function createOrder(
  id: string,
  date: string,
  clientName: string,
  serviceType: string,
  basePrice: number,
  discountAmount: number,
  qty: number,
  paymentMethod: PaymentMethod,
  paymentStatus: PaymentStatus,
  serviceNotes: string
): RevenueOrder {
  const totalRevenue = Math.max(0, (basePrice * qty) - discountAmount);
  const metrics = calculateOrderMetrics(qty, totalRevenue);
  return {
    id,
    date,
    clientName,
    serviceType,
    basePrice,
    discountAmount,
    qty,
    totalRevenue,
    paymentMethod,
    paymentStatus,
    serviceNotes,
    ...metrics,
  };
}

export const INITIAL_REVENUE_ORDERS: RevenueOrder[] = [
  createOrder('MKC-001', '2026-09-08', 'Reza Pratama', 'Unyellowing Treatment', 55000, 10000, 2, 'QRIS', 'Paid', 'AJ1 High Unyellowing & Deep Clean'),
  createOrder('MKC-002', '2026-09-10', 'Dinda Larasati', 'Delicate Suede Care', 50000, 0, 1, 'Cash', 'Paid', 'New Balance 990v5 Suede Revitalize'),
  createOrder('MKC-003', '2026-09-12', 'Bagus Wicaksono', 'Signature Deep Care', 35000, 5000, 3, 'Bank Transfer', 'Paid', 'Converse Chuck 70 Sole Reglue (3 Pairs)'),
  createOrder('MKC-004', '2026-09-14', 'Farhan Aditya', 'Repaint & Color Restoration', 80000, 0, 1, 'QRIS', 'Paid', 'Nike Dunk Low Toe Box Repaint'),
  createOrder('MKC-005', '2026-09-16', 'Clara Stephanie', 'Leather Treatment & Conditioning', 45000, 0, 2, 'Bank Transfer', 'Paid', 'Dr. Martens 1460 Leather Balm & Wax'),
  createOrder('MKC-006', '2026-09-18', 'Satria Nugraha', 'Signature Deep Care', 35000, 15000, 4, 'QRIS', 'Paid', 'Batch 4 Pasang Sneaker Deep Clean Express'),
  createOrder('MKC-007', '2026-09-20', 'Kevin Chandra', 'Delicate Suede Care', 50000, 0, 2, 'Cash', 'Paid', 'Yeezy 350 Boost Midsole Whitening + Insole Sanitize'),
  createOrder('MKC-008', '2026-09-21', 'Aris Munandar', 'Signature Deep Care', 35000, 0, 1, 'Bank Transfer', 'Pending', 'Salomon XT-6 Mud Removal & Reproofing'),
];

export const INITIAL_BUSINESS_EXPENSES: BusinessExpense[] = [
  {
    id: 'EXP-B-001',
    date: '2026-09-09',
    itemDescription: 'Angelus Acrylic Leather Paint (Flat Black + White + Neutral)',
    category: 'Chemicals',
    amount: 185000,
  },
  {
    id: 'EXP-B-002',
    date: '2026-09-11',
    itemDescription: 'Barge All-Purpose Cement & Thinner Canister',
    category: 'Chemicals',
    amount: 140000,
  },
  {
    id: 'EXP-B-003',
    date: '2026-09-13',
    itemDescription: 'Set 3 Brush Premium Horsehair & Brass Sole Brush',
    category: 'Tools',
    amount: 115000,
  },
  {
    id: 'EXP-B-004',
    date: '2026-09-15',
    itemDescription: 'Instagram Ads Campaign Restorasi Sepatu',
    category: 'Marketing',
    amount: 150000,
  },
  {
    id: 'EXP-B-005',
    date: '2026-09-17',
    itemDescription: 'Hot Air Gun Mini Workbench (Unyellowing curing)',
    category: 'Tools',
    amount: 95000,
  },
  {
    id: 'EXP-B-006',
    date: '2026-09-19',
    itemDescription: 'Custom Dustbag & Box Seal Hangtags Markicu (100 pcs)',
    category: 'Misc',
    amount: 125000,
  },
];

export const INITIAL_PERSONAL_EXPENSES: PersonalExpense[] = [
  {
    id: 'EXP-P-001',
    date: '2026-09-10',
    itemDescription: 'Kopi Susu Double Shot Workshop',
    amount: 35000,
  },
  {
    id: 'EXP-P-002',
    date: '2026-09-13',
    itemDescription: 'Makan Siang Nasi Padang Rendang',
    amount: 45000,
  },
  {
    id: 'EXP-P-003',
    date: '2026-09-16',
    itemDescription: 'Bensin Motor Pickup & Drop Sepatu Client',
    amount: 50000,
  },
  {
    id: 'EXP-P-004',
    date: '2026-09-19',
    itemDescription: 'Jajan Roti Bakar & Teh Hangat Sesi Malam',
    amount: 40000,
  },
];
