import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { X, Printer, Phone, MapPin, Building, CheckCircle, ShieldCheck, AlertCircle, Clock, FileWarning } from 'lucide-react';
import { Sale, StoreProfile } from '../types';
import { formatMRU, formatMRO, getPaymentMethodInfo } from '../utils/currency';

export function MauritanianInvoiceModal({
  sale,
  profile,
  onClose
}: {
  sale: Sale;
  profile: StoreProfile;
  onClose: () => void;
}) {
  const invoiceRef = useRef<HTMLDivElement>(null);
  const paymentInfo = getPaymentMethodInfo(sale.paymentMethod);
  const invoiceNum = sale.invoiceNumber || `INV-${sale.id.slice(-6).toUpperCase()}`;

  // Determine Payment / Credit Status
  const isCreditMethod = sale.paymentMethod === 'credit';
  const paidAmount = sale.paidAmount !== undefined 
    ? sale.paidAmount 
    : (isCreditMethod ? 0 : sale.amount);
  
  const remainingDebt = Math.max(0, sale.amount - paidAmount);
  
  let status: 'paid' | 'unpaid' | 'partially_paid' = 'paid';
  if (sale.paymentStatus) {
    status = sale.paymentStatus;
  } else if (isCreditMethod) {
    status = paidAmount >= sale.amount ? 'paid' : (paidAmount > 0 ? 'partially_paid' : 'unpaid');
  } else {
    status = 'paid';
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-xl overflow-hidden text-right font-tajawal max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar (Hidden in Print) */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 no-print">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800 text-sm">فاتورة مبيعات / وصل تسليم</span>
            <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 font-bold">
              {invoiceNum}
            </span>
            {status === 'paid' && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                <CheckCircle size={12} /> مسددة بالكامل
              </span>
            )}
            {status === 'unpaid' && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1 animate-pulse">
                <FileWarning size={12} /> غير مسددة (دين لنا)
              </span>
            )}
            {status === 'partially_paid' && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1">
                <Clock size={12} /> مسددة جزئياً
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={handlePrint}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition-all active:scale-95"
            >
              <Printer size={15} />
              طباعة الفاتورة
            </button>
            <button 
              onClick={onClose} 
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-xl transition-all"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Invoice Container */}
        <div ref={invoiceRef} className="p-8 overflow-y-auto custom-scrollbar flex-1 bg-white text-slate-900">
          {/* Header */}
          <div className="border-b-2 border-slate-900 pb-5 mb-6">
            <div className="flex justify-between items-start">
              <div className="flex items-start gap-4">
                {/* Store Logo / Icon */}
                <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-3xl overflow-hidden shrink-0 shadow-xs">
                  {profile.logoUrl ? (
                    <img src={profile.logoUrl} alt={profile.name} className="w-full h-full object-cover" />
                  ) : (
                    <span>{profile.logoEmoji || '🏢'}</span>
                  )}
                </div>

                <div>
                  <h1 className="text-2xl font-black text-slate-900 tracking-tight">{profile.name}</h1>
                  <p className="text-xs text-slate-600 font-bold mt-0.5">{profile.activity || 'تجارة عامة وخدمات - الجمهورية الإسلامية الموريتانية'}</p>
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-2 font-medium">
                    <span className="flex items-center gap-1">
                      <MapPin size={13} className="text-emerald-600 shrink-0" />
                      {profile.city} {profile.address && `- ${profile.address}`}
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      <Phone size={13} className="text-emerald-600 shrink-0" />
                      {profile.phone}
                    </span>
                    {profile.bankilyPhone && (
                      <span className="flex items-center gap-1 font-mono text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                        بنكيلي: {profile.bankilyPhone}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Invoice Stamp / Info */}
              <div className="text-left shrink-0">
                <div className="inline-block bg-slate-900 text-white font-bold text-xs px-3 py-1 rounded-md mb-2">
                  فاتورة مبيعات
                </div>
                <div className="text-xs text-slate-600 space-y-0.5">
                  <div>رقم الفاتورة: <strong className="font-mono text-slate-900">{invoiceNum}</strong></div>
                  <div>التاريخ: <strong className="font-mono text-slate-900">{sale.date}</strong></div>
                  {sale.dueDate && (
                    <div className="text-rose-600 font-bold">تاريخ الاستحقاق: <span className="font-mono">{sale.dueDate}</span></div>
                  )}
                </div>
              </div>
            </div>

            {/* Tax Info if present */}
            {(profile.nif || profile.rc || profile.email) && (
              <div className="flex flex-wrap items-center justify-between gap-4 text-[11px] text-slate-500 font-mono mt-3 pt-2 border-t border-dashed border-slate-200">
                <div className="flex items-center gap-4">
                  {profile.nif && <span>NIF: <strong>{profile.nif}</strong></span>}
                  {profile.rc && <span>RC: <strong>{profile.rc}</strong></span>}
                </div>
                {profile.email && <span>{profile.email}</span>}
              </div>
            )}
          </div>

          {/* Payment Status Banner Stamp */}
          <div className={`p-3.5 rounded-xl border mb-6 flex items-center justify-between ${
            status === 'paid' 
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : status === 'partially_paid'
                ? 'bg-amber-50 border-amber-300 text-amber-950'
                : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}>
            <div className="flex items-center gap-2.5">
              {status === 'paid' && <CheckCircle size={20} className="text-emerald-600" />}
              {status === 'partially_paid' && <Clock size={20} className="text-amber-600" />}
              {status === 'unpaid' && <FileWarning size={20} className="text-rose-600" />}
              <div>
                <span className="font-black text-xs block">
                  {status === 'paid' && 'حالة الفاتورة: مسددة بالكامل (FACTURE PAYÉE)'}
                  {status === 'partially_paid' && 'حالة الفاتورة: مسددة جزئياً (متبقي دين مسجل بدفتر الديون)'}
                  {status === 'unpaid' && 'حالة الفاتورة: غير مسددة / بيع بالآجل (دين مسجل لنا بذمة الزبون)'}
                </span>
                <span className="text-[11px] text-slate-600">
                  {status === 'paid' && 'تم استلام المبلغ كاملاً نقداً أو عبر التطبيقات البنكية.'}
                  {status === 'partially_paid' && `تم تحصيل ${formatMRU(paidAmount)} MRU والمتبقي ${formatMRU(remainingDebt)} MRU كدين مستحق.`}
                  {status === 'unpaid' && `مستحق السداد بالكامل (${formatMRU(sale.amount)} MRU) كدين آجل بدفتر ديون المؤسسة.`}
                </span>
              </div>
            </div>
            <div className="text-left shrink-0">
              <span className={`px-2.5 py-1 rounded-lg text-xs font-mono font-black border ${
                status === 'paid' 
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : status === 'partially_paid'
                    ? 'bg-amber-600 text-white border-amber-700'
                    : 'bg-rose-600 text-white border-rose-700'
              }`}>
                {status === 'paid' ? 'مسدد / PAYÉ' : (status === 'partially_paid' ? 'مسدد جزئياً' : 'غير مسدد / IMPAYÉ')}
              </span>
            </div>
          </div>

          {/* Customer / Payment meta */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6 text-xs">
            <div>
              <span className="text-slate-400 block font-bold text-[10px]">العميل / المستلم (المدين):</span>
              <span className="font-bold text-slate-800 text-sm">{sale.customerName || 'عميل نقدي'}</span>
              {sale.customerPhone && <span className="block font-mono text-slate-500 text-xs mt-0.5">{sale.customerPhone}</span>}
            </div>
            <div>
              <span className="text-slate-400 block font-bold text-[10px]">طريقة الدفع الأساسية:</span>
              <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                <CheckCircle size={14} className="text-emerald-600" />
                {paymentInfo.label}
              </span>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden mb-6">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">بيان السلعة / الخدمة</th>
                  <th className="p-3 text-center">الكمية</th>
                  <th className="p-3 text-center">سعر المفرد</th>
                  <th className="p-3 text-left">الإجمالي (MRU)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-3 text-slate-400 font-mono">01</td>
                  <td className="p-3 font-bold text-slate-800">
                    {sale.description}
                    {sale.category && <span className="block text-[10px] text-slate-400 font-normal">{sale.category}</span>}
                  </td>
                  <td className="p-3 text-center font-mono font-bold">{sale.quantity}</td>
                  <td className="p-3 text-center font-mono">{formatMRU(sale.unitPrice)}</td>
                  <td className="p-3 text-left font-mono font-bold text-slate-900">{formatMRU(sale.amount)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Total & Payment Settlement Summary */}
          <div className="flex justify-end mb-8">
            <div className="w-72 bg-slate-50 border-2 border-slate-300 p-4 rounded-2xl space-y-2">
              <div className="flex justify-between items-center text-xs text-slate-600">
                <span>المبلغ الإجمالي للفاتورة:</span>
                <span className="font-mono font-bold">{formatMRU(sale.amount)} MRU</span>
              </div>

              {/* Show paid vs remaining if not fully paid */}
              <div className="flex justify-between items-center text-xs text-emerald-700">
                <span>المبلغ المسدد:</span>
                <span className="font-mono font-bold">{formatMRU(paidAmount)} MRU</span>
              </div>

              {remainingDebt > 0 ? (
                <div className="border-t border-rose-200 pt-2 flex justify-between items-baseline bg-rose-50 -mx-2 px-2 py-1 rounded-lg">
                  <span className="font-bold text-rose-950 text-xs">المتبقي (دين لنا):</span>
                  <span className="font-mono font-black text-base text-rose-700">{formatMRU(remainingDebt)} MRU</span>
                </div>
              ) : (
                <div className="border-t border-emerald-200 pt-2 flex justify-between items-baseline">
                  <span className="font-bold text-emerald-950 text-sm">الرصيد المتبقي:</span>
                  <span className="font-mono font-black text-base text-emerald-700">0 MRU (خالص)</span>
                </div>
              )}

              <div className="text-[11px] text-slate-500 font-mono text-left pt-1 border-t border-slate-200">
                الإجمالي: ≈ {formatMRO(sale.amount)} MRO (قديمة)
              </div>
            </div>
          </div>

          {/* Signatures / Footer */}
          <div className="grid grid-cols-2 gap-8 pt-8 border-t border-slate-200 text-center text-xs text-slate-500">
            <div>
              <p className="font-bold mb-8">توقيع المستلم / العميل المدين</p>
              <div className="border-b border-dashed border-slate-300 w-36 mx-auto"></div>
            </div>
            <div>
              <p className="font-bold mb-8">ختم وتوقيع المحاسبة / الإدارة</p>
              <div className="border-b border-dashed border-slate-300 w-36 mx-auto"></div>
            </div>
          </div>

          <div className="mt-8 text-center text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 font-medium">
            {profile.invoiceFooter || `شكراً لتعاملكم معنا • تواصل معنا عبر بنكيلي أو الهاتف: ${profile.phone}`}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
