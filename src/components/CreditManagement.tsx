import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Trash2, 
  Pencil, 
  Phone, 
  DollarSign, 
  ArrowDownLeft,
  ArrowUpRight,
  FileText,
  Printer,
  FileCheck2,
  FileWarning
} from 'lucide-react';
import { CreditRecord, Sale, StoreProfile } from '../types';
import { formatMRU, formatMRO, toLatinDigits, parseLatinNumber, formatDateLatin } from '../utils/currency';

export function CreditManagement({
  credits,
  sales = [],
  onAddCredit,
  onUpdateCredit,
  onDeleteCredit,
  onEditCredit,
  onViewInvoice,
  profile
}: {
  credits: CreditRecord[];
  sales?: Sale[];
  onAddCredit: (c: CreditRecord) => void;
  onUpdateCredit: (c: CreditRecord) => void;
  onDeleteCredit: (id: string) => void;
  onEditCredit?: (c: CreditRecord) => void;
  onViewInvoice?: (sale: Sale) => void;
  profile: StoreProfile;
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'receivable' | 'payable' | 'invoice_debts'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'partially_paid' | 'paid'>('all');
  
  // Modal for new credit
  const [showAddModal, setShowAddModal] = useState(false);
  const [payingRecord, setPayingRecord] = useState<CreditRecord | null>(null);
  const [payAmountInput, setPayAmountInput] = useState('');

  // New Credit Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [creditType, setCreditType] = useState<'receivable' | 'payable'>('receivable');
  const [date, setDate] = useState(formatDateLatin());
  const [dueDate, setDueDate] = useState('');

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRecord: CreditRecord = {
      id: 'cred_' + Date.now(),
      type: 'credit',
      amount: parseLatinNumber(amount),
      paidAmount: 0,
      description: description || (creditType === 'receivable' ? 'دين بضاعة' : 'مستحقات مورد'),
      customerOrSupplierName: name,
      phone: phone,
      creditType: creditType,
      date: date || formatDateLatin(),
      dueDate: dueDate,
      status: 'pending'
    };
    onAddCredit(newRecord);
    setShowAddModal(false);
    setName('');
    setPhone('');
    setAmount('');
    setDescription('');
    setDueDate('');
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingRecord) return;

    const addedPayment = parseLatinNumber(payAmountInput);
    const newPaidAmount = Math.min(payingRecord.amount, (payingRecord.paidAmount || 0) + addedPayment);
    const newStatus = newPaidAmount >= payingRecord.amount ? 'paid' : (newPaidAmount > 0 ? 'partially_paid' : 'pending');

    const updated: CreditRecord = {
      ...payingRecord,
      paidAmount: newPaidAmount,
      status: newStatus
    };
    onUpdateCredit(updated);
    setPayingRecord(null);
    setPayAmountInput('');
  };

  // Find linked sale for an invoice credit
  const handleViewLinkedInvoice = (c: CreditRecord) => {
    if (!onViewInvoice) return;
    const target = sales.find(s => 
      (c.linkedSaleId && s.id === c.linkedSaleId) || 
      (c.invoiceNumber && s.invoiceNumber === c.invoiceNumber)
    );
    if (target) {
      onViewInvoice(target);
    } else {
      // Create a temporary sale object to view the invoice
      const pseudoSale: Sale = {
        id: c.linkedSaleId || c.id,
        type: 'sale',
        description: c.description,
        category: 'مبيعات آجلة',
        quantity: 1,
        unitPrice: c.amount,
        amount: c.amount,
        date: c.date,
        paymentMethod: 'credit',
        customerName: c.customerOrSupplierName,
        customerPhone: c.phone,
        invoiceNumber: c.invoiceNumber || `INV-${c.id.slice(-5)}`,
        paymentStatus: c.status === 'paid' ? 'paid' : (c.status === 'partially_paid' ? 'partially_paid' : 'unpaid'),
        paidAmount: c.paidAmount,
        dueDate: c.dueDate
      };
      onViewInvoice(pseudoSale);
    }
  };

  // Filtered records
  const filtered = credits.filter(c => {
    const matchesSearch = 
      c.customerOrSupplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.phone && c.phone.includes(searchTerm)) ||
      c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.invoiceNumber && c.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()));
    
    let matchesType = true;
    if (filterType === 'receivable') matchesType = c.creditType === 'receivable';
    else if (filterType === 'payable') matchesType = c.creditType === 'payable';
    else if (filterType === 'invoice_debts') matchesType = Boolean(c.linkedSaleId || c.invoiceNumber);

    const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  // Calculate Totals
  const totalReceivable = credits
    .filter(c => c.creditType === 'receivable')
    .reduce((acc, c) => acc + (c.amount - (c.paidAmount || 0)), 0);

  const totalPayable = credits
    .filter(c => c.creditType === 'payable')
    .reduce((acc, c) => acc + (c.amount - (c.paidAmount || 0)), 0);

  const invoiceCreditsCount = credits.filter(c => Boolean(c.linkedSaleId || c.invoiceNumber)).length;

  return (
    <div className="space-y-6">
      {/* Top Banner & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Receivables (ديون لنا على الزبائن) */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-800 text-white shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                <ArrowDownLeft size={18} className="text-emerald-200" />
              </div>
              <span className="font-bold text-xs uppercase tracking-wide text-emerald-100">
                ديون لنا في السوق (مستحقات على الزبائن والفواتير)
              </span>
            </div>
            <span className="text-[11px] bg-white/20 px-2.5 py-0.5 rounded-full font-bold">
              كريدي الزبائن
            </span>
          </div>
          <div className="text-2xl md:text-3xl font-black font-mono tracking-tight">
            {formatMRU(totalReceivable)} <span className="text-sm font-tajawal font-normal text-emerald-200">MRU</span>
          </div>
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-emerald-500/40 text-xs text-emerald-100">
            <span>منها فواتير مبيعات آجلة: <strong>{invoiceCreditsCount} فاتورة</strong></span>
            {profile.currencyDisplay === 'both' && (
              <span className="font-mono text-[11px]">≈ {formatMRO(totalReceivable)} MRO</span>
            )}
          </div>
        </div>

        {/* Payables (ديون علينا للموردين) */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-rose-600 to-red-800 text-white shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                <ArrowUpRight size={18} className="text-rose-200" />
              </div>
              <span className="font-bold text-xs uppercase tracking-wide text-rose-100">
                ديون علينا للموردين (مستحقات واجبة السداد)
              </span>
            </div>
            <span className="text-[11px] bg-white/20 px-2.5 py-0.5 rounded-full font-bold">
              حسابات الموردين
            </span>
          </div>
          <div className="text-2xl md:text-3xl font-black font-mono tracking-tight">
            {formatMRU(totalPayable)} <span className="text-sm font-tajawal font-normal text-rose-200">MRU</span>
          </div>
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-rose-500/40 text-xs text-rose-100">
            <span>التزامات الموردين والشحن</span>
            {profile.currencyDisplay === 'both' && (
              <span className="font-mono text-[11px]">≈ {formatMRO(totalPayable)} MRO</span>
            )}
          </div>
        </div>
      </div>

      {/* Controls & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="بحث بالاسم، الهاتف، رقم الفاتورة..."
              className="w-full pr-9 pl-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <select 
            value={filterType}
            onChange={(e: any) => setFilterType(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none"
          >
            <option value="all">كل أنواع الديون</option>
            <option value="receivable">ديون لنا (زبائن)</option>
            <option value="invoice_debts">ديون فواتير المبيعات فقط 📄</option>
            <option value="payable">ديون علينا (موردين)</option>
          </select>

          <select 
            value={filterStatus}
            onChange={(e: any) => setFilterStatus(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none"
          >
            <option value="all">كل الحالات</option>
            <option value="pending">غير مسددة (معلقة)</option>
            <option value="partially_paid">مسددة جزئياً</option>
            <option value="paid">مسددة بالكامل</option>
          </select>
        </div>

        <button 
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 transition-all active:scale-95"
        >
          <Plus size={16} />
          تسجيل كريدي / دين مباشر
        </button>
      </div>

      {/* Credit Records Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-purple-600" />
            <span className="font-bold text-sm text-slate-800">سجل الديون والكريدي الموريتاني</span>
          </div>
          <span className="text-xs text-slate-500 font-bold">{filtered.length} سجل</span>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
              <tr>
                <th className="p-3">الطرف المعني / الزبون</th>
                <th className="p-3">النوع والمصدر</th>
                <th className="p-3">البيان والتاريخ</th>
                <th className="p-3 text-left">المبلغ الإجمالي</th>
                <th className="p-3 text-left">المسدد</th>
                <th className="p-3 text-left">المتبقي</th>
                <th className="p-3 text-center">الحالة</th>
                <th className="p-3 text-center no-print">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => {
                const remaining = Math.max(0, c.amount - (c.paidAmount || 0));
                const isPaid = remaining <= 0;
                const isInvoiceCredit = Boolean(c.linkedSaleId || c.invoiceNumber);

                return (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3">
                      <div className="font-bold text-slate-800">{c.customerOrSupplierName}</div>
                      {c.phone && (
                        <span className="text-[11px] text-slate-500 font-mono flex items-center gap-1 mt-0.5">
                          <Phone size={10} />
                          {c.phone}
                        </span>
                      )}
                    </td>

                    <td className="p-3">
                      <div className="flex flex-col items-start gap-1">
                        {c.creditType === 'receivable' ? (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            دين لنا (على زبون)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            دين علينا (لمورد)
                          </span>
                        )}

                        {isInvoiceCredit && (
                          <button
                            onClick={() => handleViewLinkedInvoice(c)}
                            className="text-[10px] font-bold font-mono text-purple-700 bg-purple-50 hover:bg-purple-100 px-2 py-0.5 rounded border border-purple-200 flex items-center gap-1 transition-colors"
                            title="عرض فاتورة المبيعات"
                          >
                            <FileText size={10} />
                            فاتورة: {c.invoiceNumber || 'INV'}
                          </button>
                        )}
                      </div>
                    </td>

                    <td className="p-3">
                      <div className="text-slate-700 font-medium">{c.description}</div>
                      <div className="text-[10px] text-slate-400 font-mono flex items-center gap-2 mt-0.5">
                        <span>التاريخ: {c.date}</span>
                        {c.dueDate && <span className="text-rose-600 font-bold">الاستحقاق: {c.dueDate}</span>}
                      </div>
                    </td>

                    <td className="p-3 text-left font-mono font-bold text-slate-800">
                      {formatMRU(c.amount)}
                    </td>

                    <td className="p-3 text-left font-mono font-bold text-emerald-600">
                      {formatMRU(c.paidAmount || 0)}
                    </td>

                    <td className="p-3 text-left font-mono font-black text-rose-600">
                      {formatMRU(remaining)}
                    </td>

                    <td className="p-3 text-center">
                      {isPaid ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-300">
                          <CheckCircle2 size={11} /> مسدد بالكامل
                        </span>
                      ) : (c.paidAmount || 0) > 0 ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-300">
                          <Clock size={11} /> جزئي ({formatMRU(c.paidAmount)} MRU)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 border border-rose-300">
                          <AlertCircle size={11} /> غير مسدد
                        </span>
                      )}
                    </td>

                    <td className="p-3 text-center no-print">
                      <div className="flex items-center justify-center gap-1.5">
                        {!isPaid && (
                          <button
                            onClick={() => {
                              setPayingRecord(c);
                              setPayAmountInput(String(remaining));
                            }}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 shadow-xs transition-all"
                            title="تسجيل دفعة تسديد"
                          >
                            <DollarSign size={11} />
                            تسديد
                          </button>
                        )}
                        {isInvoiceCredit && onViewInvoice && (
                          <button
                            onClick={() => handleViewLinkedInvoice(c)}
                            className="p-1.5 text-purple-600 hover:bg-purple-50 rounded-lg transition-all"
                            title="طباعة الفاتورة"
                          >
                            <Printer size={13} />
                          </button>
                        )}
                        {onEditCredit && (
                          <button
                            onClick={() => onEditCredit(c)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-all"
                            title="تعديل"
                          >
                            <Pencil size={13} />
                          </button>
                        )}
                        <button
                          onClick={() => onDeleteCredit(c.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                          title="حذف"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-10 text-center text-slate-400 italic">
                    لا توجد سجلات ديون مطابقة للبحث أو الفلتر
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add New Direct Credit */}
      <AnimatePresence>
        {showAddModal && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div 
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden text-right font-tajawal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 border-b border-slate-100 bg-purple-700 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock size={18} />
                  <h3 className="font-bold text-sm">تسجيل كريدي / دين مباشر</h3>
                </div>
                <button onClick={() => setShowAddModal(false)} className="p-1 text-white/80 hover:text-white">
                  <span className="text-lg">✕</span>
                </button>
              </div>

              <form onSubmit={handleCreateSubmit} className="p-6 space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">نوع الكريدي</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setCreditType('receivable')}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                        creditType === 'receivable'
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      دين لنا (على زبون)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreditType('payable')}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                        creditType === 'payable'
                          ? 'bg-rose-50 border-rose-500 text-rose-800'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      دين علينا (لمورد)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">الطرف المعني</label>
                    <input 
                      type="text" 
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="اسم الزبون أو المورد"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-none font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">رقم الهاتف</label>
                    <input 
                      type="text" 
                      inputMode="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(toLatinDigits(e.target.value))}
                      placeholder="22 00 00 00"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-center outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">المبلغ الإجمالي MRU (يدوي)</label>
                  <input 
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    required
                    value={amount}
                    onChange={(e) => setAmount(toLatinDigits(e.target.value))}
                    placeholder="0"
                    className="w-full px-3 py-2 bg-purple-50 border-2 border-purple-400 rounded-xl text-sm font-bold font-mono text-purple-900 focus:bg-white outline-none text-center"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">البيان والتفاصيل</label>
                  <input 
                    type="text" 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="مثال: دين بضاعة آجلة أو مستحقات توريد"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">تاريخ المعاملة</label>
                    <input 
                      type="text" 
                      dir="ltr"
                      value={date}
                      onChange={(e) => setDate(toLatinDigits(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-center outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">تاريخ الاستحقاق (اختياري)</label>
                    <input 
                      type="text" 
                      dir="ltr"
                      value={dueDate}
                      onChange={(e) => setDueDate(toLatinDigits(e.target.value))}
                      placeholder="DD/MM/YYYY"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-center outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-md"
                  >
                    تسجيل الدين
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Record Settlement / Payment */}
      <AnimatePresence>
        {payingRecord && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setPayingRecord(null)}
          >
            <motion.div 
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden text-right font-tajawal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 border-b border-slate-100 bg-emerald-600 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign size={18} />
                  <h3 className="font-bold text-sm">تسجيل دفعة سداد دين / كريدي</h3>
                </div>
                <button onClick={() => setPayingRecord(null)} className="text-white/80 hover:text-white">
                  <span className="text-lg">✕</span>
                </button>
              </div>

              <form onSubmit={handlePaySubmit} className="p-5 space-y-3.5">
                <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1.5 border border-slate-200">
                  <div className="flex justify-between">
                    <span className="text-slate-500">الطرف:</span>
                    <strong className="text-slate-800">{payingRecord.customerOrSupplierName}</strong>
                  </div>
                  {payingRecord.invoiceNumber && (
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-500">الفاتورة:</span>
                      <strong className="text-purple-700">{payingRecord.invoiceNumber}</strong>
                    </div>
                  )}
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500">المبلغ الأصلي:</span>
                    <span className="font-bold text-slate-800">{formatMRU(payingRecord.amount)} MRU</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500">المسدد سابقاً:</span>
                    <span className="font-bold text-emerald-700">{formatMRU(payingRecord.paidAmount || 0)} MRU</span>
                  </div>
                  <div className="flex justify-between font-mono pt-1 border-t border-slate-200">
                    <span className="font-bold text-slate-700">المتبقي حالياً:</span>
                    <span className="font-bold text-rose-700">{formatMRU(payingRecord.amount - (payingRecord.paidAmount || 0))} MRU</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    المبلغ المراد سداده الآن MRU (يدوي)
                  </label>
                  <input 
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    required
                    value={payAmountInput}
                    onChange={(e) => setPayAmountInput(toLatinDigits(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-emerald-50 border-2 border-emerald-500 rounded-xl text-sm font-bold font-mono text-emerald-950 focus:bg-white outline-none text-center"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPayingRecord(null)}
                    className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md"
                  >
                    تأكيد التسديد وتحديث السجلات
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
