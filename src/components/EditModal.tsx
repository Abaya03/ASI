import React, { useState, useEffect, FormEvent } from 'react';
import { motion } from 'motion/react';
import { X, CheckCircle2, TrendingUp, TrendingDown, Users, Clock, AlertCircle, Phone, Calendar } from 'lucide-react';
import { AnyTransaction, Sale, Expense, SalaryPayment, CreditRecord, PaymentMethod, PaymentStatus } from '../types';
import { 
  PAYMENT_METHODS, 
  MAURITANIAN_EXPENSE_CATEGORIES, 
  MAURITANIAN_SALES_CATEGORIES,
  toLatinDigits, 
  parseLatinNumber,
  formatDateLatin,
  formatMRU
} from '../utils/currency';

export function EditModal({
  transaction,
  onSave,
  onClose
}: {
  transaction: AnyTransaction;
  onSave: (updated: AnyTransaction) => void;
  onClose: () => void;
}) {
  // Form State
  const [description, setDescription] = useState(transaction.description || '');
  const [date, setDate] = useState(transaction.date || formatDateLatin());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(transaction.paymentMethod || 'cash');
  
  // Sale specific
  const [category, setCategory] = useState(
    'category' in transaction ? (transaction as Sale | Expense).category || '' : ''
  );
  const [quantity, setQuantity] = useState(
    'quantity' in transaction ? String((transaction as Sale).quantity) : '1'
  );
  const [unitPrice, setUnitPrice] = useState(
    'unitPrice' in transaction ? String((transaction as Sale).unitPrice) : '0'
  );
  const [amount, setAmount] = useState(String(transaction.amount || 0));
  const [customerName, setCustomerName] = useState(
    'customerName' in transaction 
      ? (transaction as Sale).customerName || '' 
      : ('customerOrSupplierName' in transaction ? (transaction as CreditRecord).customerOrSupplierName : '')
  );
  const [customerPhone, setCustomerPhone] = useState(
    'customerPhone' in transaction 
      ? (transaction as Sale).customerPhone || '' 
      : ('phone' in transaction ? (transaction as CreditRecord).phone || '' : '')
  );
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(() => {
    if ('paymentStatus' in transaction && (transaction as Sale).paymentStatus) {
      return (transaction as Sale).paymentStatus!;
    }
    if (transaction.type === 'sale' && transaction.paymentMethod === 'credit') {
      return 'unpaid';
    }
    return 'paid';
  });
  const [paidAmount, setPaidAmount] = useState<string>(() => {
    if ('paidAmount' in transaction && (transaction as Sale | CreditRecord).paidAmount !== undefined) {
      return String((transaction as Sale | CreditRecord).paidAmount);
    }
    if (transaction.type === 'sale' && transaction.paymentMethod === 'credit') {
      return '0';
    }
    return String(transaction.amount || 0);
  });
  const [dueDate, setDueDate] = useState<string>(
    'dueDate' in transaction ? (transaction as Sale | CreditRecord).dueDate || '' : ''
  );

  // Credit specific
  const [creditType, setCreditType] = useState<'receivable' | 'payable'>(
    'creditType' in transaction ? (transaction as CreditRecord).creditType : 'receivable'
  );

  // Salary specific
  const [employeeName, setEmployeeName] = useState(
    'employeeName' in transaction ? (transaction as SalaryPayment).employeeName : ''
  );
  const [jobTitle, setJobTitle] = useState(
    'jobTitle' in transaction ? (transaction as SalaryPayment).jobTitle : ''
  );
  const [month, setMonth] = useState(
    'month' in transaction ? (transaction as SalaryPayment).month : ''
  );

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleQuantityChange = (val: string) => {
    const normalized = toLatinDigits(val);
    setQuantity(normalized);
    const q = parseLatinNumber(normalized);
    const p = parseLatinNumber(unitPrice);
    const calculatedTotal = q * p;
    setAmount(String(calculatedTotal));
    if (paymentStatus === 'paid') {
      setPaidAmount(String(calculatedTotal));
    }
  };

  const handleUnitPriceChange = (val: string) => {
    const normalized = toLatinDigits(val);
    setUnitPrice(normalized);
    const q = parseLatinNumber(quantity);
    const p = parseLatinNumber(normalized);
    const calculatedTotal = q * p;
    setAmount(String(calculatedTotal));
    if (paymentStatus === 'paid') {
      setPaidAmount(String(calculatedTotal));
    }
  };

  const handleStatusChange = (status: PaymentStatus) => {
    setPaymentStatus(status);
    const total = parseLatinNumber(amount);
    if (status === 'paid') {
      setPaidAmount(String(total));
    } else if (status === 'unpaid') {
      setPaidAmount('0');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (transaction.type === 'sale') {
      const q = parseLatinNumber(quantity) || 1;
      const p = parseLatinNumber(unitPrice);
      const a = parseLatinNumber(amount) || (q * p);
      let parsedPaid = parseLatinNumber(paidAmount);
      if (paymentStatus === 'paid') parsedPaid = a;
      if (paymentStatus === 'unpaid') parsedPaid = 0;

      const finalStatus: PaymentStatus = parsedPaid >= a ? 'paid' : (parsedPaid > 0 ? 'partially_paid' : 'unpaid');

      const updatedSale: Sale = {
        ...transaction,
        description: description.trim() || 'مبيعات',
        category: category.trim() || 'مبيعات عامة',
        quantity: q,
        unitPrice: p,
        amount: a,
        date: date.trim() || formatDateLatin(),
        paymentMethod: paymentMethod,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        paymentStatus: finalStatus,
        paidAmount: parsedPaid,
        dueDate: dueDate.trim() || undefined
      };
      onSave(updatedSale);
    } else if (transaction.type === 'credit') {
      const a = parseLatinNumber(amount);
      const p = parseLatinNumber(paidAmount);
      const updatedCredit: CreditRecord = {
        ...(transaction as CreditRecord),
        description: description.trim() || 'دين / كريدي',
        customerOrSupplierName: customerName.trim() || 'طرف معني',
        phone: customerPhone.trim(),
        creditType: creditType,
        amount: a,
        paidAmount: p,
        date: date.trim() || formatDateLatin(),
        dueDate: dueDate.trim() || undefined,
        status: p >= a ? 'paid' : (p > 0 ? 'partially_paid' : 'pending')
      };
      onSave(updatedCredit);
    } else if (transaction.type === 'expense') {
      const a = parseLatinNumber(amount);
      const updatedExpense: Expense = {
        ...transaction,
        description: description.trim() || 'مصروف',
        category: category.trim() || 'أخرى',
        amount: a,
        date: date.trim() || formatDateLatin(),
        paymentMethod: paymentMethod
      };
      onSave(updatedExpense);
    } else if (transaction.type === 'salary') {
      const a = parseLatinNumber(amount);
      const updatedSalary: SalaryPayment = {
        ...transaction,
        description: `راتب: ${employeeName.trim()}`,
        employeeName: employeeName.trim() || 'موظف',
        jobTitle: jobTitle.trim() || 'موظف',
        month: month.trim() || 'الشهر الحالي',
        amount: a,
        date: date.trim() || formatDateLatin(),
        paymentMethod: paymentMethod
      };
      onSave(updatedSalary);
    }
  };

  const getTypeTheme = () => {
    switch (transaction.type) {
      case 'sale':
        return {
          title: 'تعديل عملية بيع وفاتورة',
          tag: 'مبيعات وفواتير',
          tagBg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          btnBg: 'bg-emerald-600 hover:bg-emerald-700',
          icon: <TrendingUp size={18} className="text-emerald-600" />
        };
      case 'credit':
        return {
          title: 'تعديل سجل دين / كريدي',
          tag: 'دفتر الديون',
          tagBg: 'bg-purple-100 text-purple-800 border-purple-200',
          btnBg: 'bg-purple-600 hover:bg-purple-700',
          icon: <Clock size={18} className="text-purple-600" />
        };
      case 'expense':
        return {
          title: 'تعديل مصروف',
          tag: 'مصروف',
          tagBg: 'bg-rose-100 text-rose-800 border-rose-200',
          btnBg: 'bg-rose-600 hover:bg-rose-700',
          icon: <TrendingDown size={18} className="text-rose-600" />
        };
      case 'salary':
        return {
          title: 'تعديل سجل راتب',
          tag: 'راتب',
          tagBg: 'bg-amber-100 text-amber-800 border-amber-200',
          btnBg: 'bg-amber-600 hover:bg-amber-700',
          icon: <Users size={18} className="text-amber-600" />
        };
      default:
        return {
          title: 'تعديل المعاملة',
          tag: 'معاملة',
          tagBg: 'bg-slate-100 text-slate-800 border-slate-200',
          btnBg: 'bg-slate-800 hover:bg-slate-900',
          icon: <Clock size={18} className="text-slate-600" />
        };
    }
  };

  const theme = getTypeTheme();
  const currentTotal = parseLatinNumber(amount);
  const currentPaid = parseLatinNumber(paidAmount);
  const remainingDebt = Math.max(0, currentTotal - currentPaid);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs no-print"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.94, opacity: 0 }}
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden text-right font-tajawal max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white shadow-xs border border-slate-200 flex items-center justify-center">
              {theme.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-800 text-sm">{theme.title}</h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${theme.tagBg}`}>
                  {theme.tag}
                </span>
              </div>
              <p className="text-xs text-slate-400">تحديث وتصحيح تفاصيل المعاملة وحالة السداد</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-3.5 overflow-y-auto custom-scrollbar flex-1">
          {transaction.type === 'sale' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">بيان السلعة / الخدمة</label>
                <input 
                  type="text" 
                  required 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none font-bold"
                />
              </div>

              {/* Payment & Debt Status Selector */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  حالة سداد الفاتورة (الربط بدفتر الديون):
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleStatusChange('paid')}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                      paymentStatus === 'paid'
                        ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    🟢 مسددة بالكامل
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange('unpaid')}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                      paymentStatus === 'unpaid'
                        ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    🔴 غير مسددة (دين لنا)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange('partially_paid')}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                      paymentStatus === 'partially_paid'
                        ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    🟡 مسددة جزئياً
                  </button>
                </div>

                {paymentStatus !== 'paid' && (
                  <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">المسدد الآن (MRU)</label>
                      <input 
                        type="text"
                        inputMode="decimal"
                        dir="ltr"
                        value={paidAmount}
                        onChange={(e) => setPaidAmount(toLatinDigits(e.target.value))}
                        disabled={paymentStatus === 'unpaid'}
                        placeholder="0"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono text-center font-bold text-emerald-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">تاريخ استحقاق الدين</label>
                      <input 
                        type="text"
                        dir="ltr"
                        value={dueDate}
                        onChange={(e) => setDueDate(toLatinDigits(e.target.value))}
                        placeholder="DD/MM/YYYY"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono text-center"
                      />
                    </div>
                    {remainingDebt > 0 && (
                      <div className="col-span-2 text-[11px] text-rose-700 bg-rose-50 p-2 rounded-lg font-bold flex items-center justify-between border border-rose-200">
                        <span>المتبقي كدين بذمة الزبون في دفتر الديون:</span>
                        <span className="font-mono text-sm">{formatMRU(remainingDebt)} MRU</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">الفئة</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl outline-none"
                  >
                    {MAURITANIAN_SALES_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">طريقة الدفع</label>
                  <select
                    value={paymentMethod}
                    onChange={(e: any) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-bold outline-none text-emerald-800"
                  >
                    {PAYMENT_METHODS.map(pm => (
                      <option key={pm.id} value={pm.id}>{pm.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    اسم العميل {paymentStatus !== 'paid' ? '(مطلوب للكريدي)' : '(اختياري)'}
                  </label>
                  <input 
                    type="text" 
                    required={paymentStatus !== 'paid'}
                    value={customerName} 
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="اسم الزبون"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">هاتف العميل / بنكيلي</label>
                  <input 
                    type="text" 
                    inputMode="tel"
                    dir="ltr"
                    value={customerPhone} 
                    onChange={(e) => setCustomerPhone(toLatinDigits(e.target.value))}
                    placeholder="22 00 00 00"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-mono outline-none text-center"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">الكمية (يدوي)</label>
                  <input 
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    required 
                    value={quantity} 
                    onChange={(e) => handleQuantityChange(e.target.value)}
                    className="w-full px-2 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-mono text-center font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">سعر المفرد (يدوي)</label>
                  <input 
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    required 
                    value={unitPrice} 
                    onChange={(e) => handleUnitPriceChange(e.target.value)}
                    className="w-full px-2 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-mono text-center font-bold text-emerald-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">الإجمالي MRU (يدوي)</label>
                  <input 
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    required 
                    value={amount} 
                    onChange={(e) => setAmount(toLatinDigits(e.target.value))}
                    className="w-full px-2 py-2 text-xs bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold rounded-xl font-mono text-center"
                  />
                </div>
              </div>

              <div className="pt-1">
                <label className="block text-xs font-bold text-slate-700 mb-1">التاريخ</label>
                <input 
                  type="text"
                  dir="ltr"
                  required 
                  value={date} 
                  onChange={(e) => setDate(toLatinDigits(e.target.value))}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-mono text-center"
                />
              </div>
            </>
          )}

          {transaction.type === 'credit' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">نوع الكريدي</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCreditType('receivable')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border ${
                      creditType === 'receivable'
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : 'bg-slate-50 text-slate-700 border-slate-300'
                    }`}
                  >
                    دين لنا (على زبون)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreditType('payable')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border ${
                      creditType === 'payable'
                        ? 'bg-rose-600 text-white border-rose-700'
                        : 'bg-slate-50 text-slate-700 border-slate-300'
                    }`}
                  >
                    دين علينا (لمورد)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">اسم الطرف المعني</label>
                  <input 
                    type="text" 
                    required 
                    value={customerName} 
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">رقم الهاتف</label>
                  <input 
                    type="text" 
                    inputMode="tel"
                    dir="ltr"
                    value={customerPhone} 
                    onChange={(e) => setCustomerPhone(toLatinDigits(e.target.value))}
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-mono text-center"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">البيان والتفاصيل</label>
                <input 
                  type="text" 
                  required 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">المبلغ الإجمالي (MRU)</label>
                  <input 
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    required 
                    value={amount} 
                    onChange={(e) => setAmount(toLatinDigits(e.target.value))}
                    className="w-full px-2 py-2 text-xs bg-purple-50 border border-purple-300 text-purple-900 font-bold rounded-xl font-mono text-center"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">المسدد حتى الآن (MRU)</label>
                  <input 
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    required 
                    value={paidAmount} 
                    onChange={(e) => setPaidAmount(toLatinDigits(e.target.value))}
                    className="w-full px-2 py-2 text-xs bg-emerald-50 border border-emerald-300 text-emerald-900 font-bold rounded-xl font-mono text-center"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">المتبقي</label>
                  <div className="w-full px-2 py-2 text-xs bg-rose-50 border border-rose-300 text-rose-700 font-bold rounded-xl font-mono text-center flex items-center justify-center">
                    {formatMRU(Math.max(0, parseLatinNumber(amount) - parseLatinNumber(paidAmount)))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">تاريخ المعاملة</label>
                  <input 
                    type="text"
                    dir="ltr"
                    required 
                    value={date} 
                    onChange={(e) => setDate(toLatinDigits(e.target.value))}
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-mono text-center"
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
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-mono text-center"
                  />
                </div>
              </div>
            </>
          )}

          {transaction.type === 'expense' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">بيان المصروف</label>
                <input 
                  type="text" 
                  required 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">فئة المصروف (موريتانيا)</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl outline-none"
                  >
                    {MAURITANIAN_EXPENSE_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">طريقة الدفع</label>
                  <select
                    value={paymentMethod}
                    onChange={(e: any) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-bold outline-none text-slate-800"
                  >
                    {PAYMENT_METHODS.map(pm => (
                      <option key={pm.id} value={pm.id}>{pm.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">المبلغ MRU (يدوي)</label>
                  <input 
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    required 
                    value={amount} 
                    onChange={(e) => setAmount(toLatinDigits(e.target.value))}
                    className="w-full px-3.5 py-2 text-xs bg-rose-50 border border-rose-300 text-rose-800 font-bold rounded-xl font-mono text-center"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">التاريخ</label>
                  <input 
                    type="text"
                    dir="ltr"
                    required 
                    value={date} 
                    onChange={(e) => setDate(toLatinDigits(e.target.value))}
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-mono text-center"
                  />
                </div>
              </div>
            </>
          )}

          {transaction.type === 'salary' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">اسم الموظف</label>
                <input 
                  type="text" 
                  required 
                  value={employeeName} 
                  onChange={(e) => setEmployeeName(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">المسمى الوظيفي</label>
                  <input 
                    type="text" 
                    value={jobTitle} 
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">الشهر / الفترة</label>
                  <input 
                    type="text" 
                    required 
                    value={month} 
                    onChange={(e) => setMonth(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">قيمة الراتب MRU (يدوي)</label>
                  <input 
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    required 
                    value={amount} 
                    onChange={(e) => setAmount(toLatinDigits(e.target.value))}
                    className="w-full px-3.5 py-2 text-xs bg-amber-50 border border-amber-300 text-amber-900 font-bold rounded-xl font-mono text-center"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">طريقة الصرف</label>
                  <select
                    value={paymentMethod}
                    onChange={(e: any) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-bold outline-none text-slate-800"
                  >
                    {PAYMENT_METHODS.map(pm => (
                      <option key={pm.id} value={pm.id}>{pm.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold"
            >
              إلغاء
            </button>
            <button 
              type="submit"
              className={`px-5 py-2 rounded-xl text-white font-bold text-xs shadow-md flex items-center gap-1.5 ${theme.btnBg}`}
            >
              <CheckCircle2 size={15} />
              حفظ التعديلات
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
