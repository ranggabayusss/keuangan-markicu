import React, { useState, useEffect } from 'react';
import { X, Building2, Coffee, Check, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { ExpenseCategory, BusinessExpense, PersonalExpense } from '../types';
import { formatRupiah } from '../utils/formatters';
import {
  SpringModal,
  SegmentedPillControl,
  AnimatedNumber,
  SPRING_CARD,
} from './MotionPrimitives';

interface ExpenseEntryModalProps {
  isOpen: boolean;
  onClose: () => void | Promise<void>;
  defaultType?: 'business' | 'personal';
  existingExpenseToEdit?: BusinessExpense | PersonalExpense | null;
  onSubmitBusinessExpense: (expense: BusinessExpense) => void | Promise<void>;
  onSubmitPersonalExpense: (expense: PersonalExpense) => void | Promise<void>;
  onUpdateBusinessExpense?: (expense: BusinessExpense) => void | Promise<void>;
  onUpdatePersonalExpense?: (expense: PersonalExpense) => void | Promise<void>;
  businessBalance: number;
  personalBalance: number;
}

const CATEGORY_LABELS_ID: Record<ExpenseCategory, string> = {
  Chemicals: 'Bahan Kimia',
  Tools: 'Alat',
  Marketing: 'Pemasaran',
  Misc: 'Lainnya',
};

export function ExpenseEntryModal({
  isOpen,
  onClose,
  defaultType = 'business',
  existingExpenseToEdit,
  onSubmitBusinessExpense,
  onSubmitPersonalExpense,
  onUpdateBusinessExpense,
  onUpdatePersonalExpense,
  businessBalance,
  personalBalance,
}: ExpenseEntryModalProps) {
  const isEditing = Boolean(existingExpenseToEdit);
  const [expenseType, setExpenseType] = useState<'business' | 'personal'>(defaultType);
  const [date, setDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [itemDescription, setItemDescription] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Chemicals');
  const [rawAmount, setRawAmount] = useState<string>('50000');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (existingExpenseToEdit) {
        const isBiz = 'category' in existingExpenseToEdit;
        setExpenseType(isBiz ? 'business' : 'personal');
        setDate(existingExpenseToEdit.date || new Date().toISOString().split('T')[0]);
        setItemDescription(existingExpenseToEdit.itemDescription || '');
        if (isBiz) {
          setCategory((existingExpenseToEdit as BusinessExpense).category || 'Chemicals');
        }
        setRawAmount(String(existingExpenseToEdit.amount ?? 50000));
      } else {
        setExpenseType(defaultType);
        setDate(new Date().toISOString().split('T')[0]);
        setItemDescription('');
        setCategory('Chemicals');
        setRawAmount('50000');
      }
      setError(null);
    }
  }, [isOpen, defaultType, existingExpenseToEdit]);

  const numericAmount = rawAmount.trim() ? parseInt(rawAmount.replace(/[^0-9]/g, ''), 10) || 0 : 0;
  const categories: ExpenseCategory[] = ['Tools', 'Chemicals', 'Marketing', 'Misc'];
  // The current ledger balance already includes the original expense.
  const originalAmount = existingExpenseToEdit?.amount ?? 0;
  const projectedBalance =
    (expenseType === 'business' ? businessBalance : personalBalance) + originalAmount - numericAmount;

  const [saving,setSaving]=useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemDescription.trim()) {
      setError('Keterangan pengeluaran wajib diisi');
      return;
    }
    if (numericAmount <= 0) {
      setError('Nominal pengeluaran harus lebih dari 0');
      return;
    }

    if(saving)return;setSaving(true);
    try {
    if (isEditing && existingExpenseToEdit) {
      if (expenseType === 'business') {
        const updatedExp: BusinessExpense = {
          id: existingExpenseToEdit.id,
          cloudRevision:existingExpenseToEdit.cloudRevision,
          date,
          itemDescription: itemDescription.trim(),
          category,
          amount: numericAmount,
        };
        if (onUpdateBusinessExpense) {
          await onUpdateBusinessExpense(updatedExp);
        } else {
          await onSubmitBusinessExpense(updatedExp);
        }
      } else {
        const updatedExp: PersonalExpense = {
          id: existingExpenseToEdit.id,
          cloudRevision:existingExpenseToEdit.cloudRevision,
          date,
          itemDescription: itemDescription.trim(),
          amount: numericAmount,
        };
        if (onUpdatePersonalExpense) {
          await onUpdatePersonalExpense(updatedExp);
        } else {
          await onSubmitPersonalExpense(updatedExp);
        }
      }
    } else {
      const id = `EXP-${expenseType === 'business' ? 'B' : 'P'}-${crypto.randomUUID()}`;
      if (expenseType === 'business') {
        await onSubmitBusinessExpense({
          id,
          date,
          itemDescription: itemDescription.trim(),
          category,
          amount: numericAmount,
        });
      } else {
        await onSubmitPersonalExpense({
          id,
          date,
          itemDescription: itemDescription.trim(),
          amount: numericAmount,
        });
      }
    }

    onClose();
    } catch(e) {setError(e instanceof Error?e.message:'Gagal menyimpan biaya.');} finally {setSaving(false);}
  };

  return (
    <SpringModal isOpen={isOpen} onClose={onClose} cardId="expense-modal-card" maxWidthClass="max-w-lg">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200/80 dark:border-zinc-800/80">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            {expenseType === 'business' ? 'Tabel 2 • Biaya Bisnis' : 'Tabel 3 • Pengeluaran Pribadi'}
          </span>
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            {isEditing ? `Ubah Pengeluaran (${existingExpenseToEdit?.id})` : 'Catat Biaya Baru'}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          aria-label="Tutup modal pengeluaran"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 overscroll-contain">
        {/* Sliding Fund Destination Selector */}
        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-2 uppercase">
            Sumber Dana
          </label>
          {isEditing ? (
            <div className="rounded-2xl glass-subcard px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-white">
              {expenseType === 'business' ? 'Kas Markicu' : 'Uang Jajan'}
              <p className="mt-1 text-xs font-normal text-slate-600 dark:text-zinc-300">Sumber dana tidak dapat dipindahkan saat mengedit transaksi.</p>
            </div>
          ) : (
          <SegmentedPillControl
            layoutId="expenseModalTypePill"
            value={expenseType}
            onChange={setExpenseType}
            className="w-full grid grid-cols-2"
            options={[
              {
                id: 'business',
                label: `Kas Markicu (${formatRupiah(businessBalance)})`,
                icon: <Building2 className="w-3.5 h-3.5 text-emerald-500" />,
              },
              {
                id: 'personal',
                label: `Uang Jajan (${formatRupiah(personalBalance)})`,
                icon: <Coffee className="w-3.5 h-3.5 text-violet-500" />,
              },
            ]}
          />
          )}
        </div>

        {error && (
          <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1.5 uppercase">
              Tanggal *
            </label>
            <input
              type="date"
              id="input-expense-date"
              required
              value={date || ''}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-2xl glass-subcard px-3.5 py-2 text-sm text-slate-900 dark:text-white font-medium tabular-nums-pro focus:outline-none focus:border-rose-500"
            />
          </div>

          {expenseType === 'business' ? (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1.5 uppercase">
                Kategori *
              </label>
              <select
                id="select-expense-category"
                value={category || 'Chemicals'}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="w-full rounded-2xl glass-subcard px-3.5 py-2 text-sm text-slate-900 dark:text-white font-medium focus:outline-none focus:border-rose-500 cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS_ID[cat]}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1.5 uppercase">
                Alokasi Dana
              </label>
              <div className="w-full rounded-2xl glass-subcard px-3.5 py-2 text-xs text-violet-600 dark:text-violet-300 font-semibold">
                Pribadi / Uang Jajan
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1.5 uppercase">
            Keterangan *
          </label>
          <input
            type="text"
            id="input-expense-desc"
            required
            placeholder={
              expenseType === 'business'
                ? 'Contoh: Angelus 2-Soft Fabric Medium & Lakban'
                : 'Contoh: Kopi susu & makan siang operasional'
            }
            value={itemDescription || ''}
            onChange={(e) => setItemDescription(e.target.value)}
            className="w-full rounded-2xl glass-subcard px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-rose-500"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase">
              Nominal (Rp) *
            </label>
            <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
              Mendukung nominal presisi
            </span>
          </div>
          <div className="relative">
            <span className="absolute left-3.5 top-2 text-sm font-medium tabular-nums-pro text-slate-400">Rp</span>
            <input
              type="text"
              inputMode="numeric"
              id="input-expense-amount"
              required
              placeholder="Contoh: 41126"
              value={rawAmount || ''}
              onChange={(e) => setRawAmount(e.target.value.replace(/[^0-9]/g, ''))}
              className="w-full rounded-2xl glass-subcard pl-10 pr-3.5 py-2 text-sm text-slate-900 dark:text-white font-medium tabular-nums-pro focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="flex items-center justify-between text-xs font-medium tabular-nums-pro mt-2 px-3 py-2 rounded-2xl glass-subcard">
            <span className="text-slate-500 text-[10px] uppercase">Pratinjau Nominal:</span>
            <span className="font-bold text-rose-600 dark:text-rose-400">
              {formatRupiah(numericAmount)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            {[25000, 41126, 50000, 75000, 100000, 150000, 250000].map((preset) => (
              <button
                type="button"
                key={preset}
                onClick={() => setRawAmount(String(preset))}
                className={`px-2.5 py-0.5 rounded-full border text-[11px] font-medium tabular-nums-pro cursor-pointer transition-colors ${
                  numericAmount === preset
                    ? 'bg-rose-600 text-white border-rose-600 font-bold'
                    : 'bg-slate-100 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400'
                }`}
              >
                {formatRupiah(preset, false)}
              </button>
            ))}
          </div>
        </div>

        {/* Projected Balance */}
        <div className="p-3.5 rounded-2xl glass-subcard text-xs font-medium tabular-nums-pro flex items-center justify-between">
          <span className="text-slate-500 dark:text-zinc-400">Proyeksi Saldo Akhir:</span>
          <span
            className={`font-bold text-sm ${
              projectedBalance >= 0 ? 'text-slate-900 dark:text-white' : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            <AnimatedNumber value={projectedBalance} formatter={(v) => formatRupiah(v)} />
          </span>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-slate-100 dark:bg-zinc-800 text-xs font-semibold text-slate-600 dark:text-zinc-300 cursor-pointer"
          >
            Batal
          </button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_CARD}
            type="submit"
            disabled={saving}
            id="btn-submit-expense"
            className="flex items-center gap-1.5 px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-600/25 cursor-pointer"
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            <span>{isEditing ? 'Simpan Perubahan' : 'Simpan Biaya'}</span>
          </motion.button>
        </div>
      </form>
    </SpringModal>
  );
}
