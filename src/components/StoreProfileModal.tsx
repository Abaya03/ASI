import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Building, Phone, MapPin, FileText, CheckCircle2, ShieldCheck, Tag, Sparkles } from 'lucide-react';
import { StoreProfile, PaymentMethod } from '../types';
import { PAYMENT_METHODS, toLatinDigits } from '../utils/currency';

const QUICK_ACTIVITIES = [
  'تجارة عامة واستيراد وتصدير',
  'تجارة التجزئة والمواد الغذائية',
  'أقمشة ودراعات وملابس تقليدية',
  'مواد البناء والمقاولات العامة',
  'قطع غيار ومعدات شاحنات وسيارات',
  'هواتف وأجهزة إلكترونية وتقنية',
  'صيدلية وتجهيزات طبية',
  'خدمات نقل وشحن بضائع',
  'مطعم ومقهى ومخبزة'
];

export function StoreProfileModal({
  profile,
  onSave,
  onClose
}: {
  profile: StoreProfile;
  onSave: (p: StoreProfile) => void;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState<StoreProfile>({ ...profile });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      activity: formData.activity?.trim() || 'تجارة عامة وخدمات',
      phone: toLatinDigits(formData.phone).trim(),
      bankilyPhone: formData.bankilyPhone ? toLatinDigits(formData.bankilyPhone).trim() : undefined,
      phoneSecondary: formData.phoneSecondary ? toLatinDigits(formData.phoneSecondary).trim() : undefined,
      whatsapp: formData.whatsapp ? toLatinDigits(formData.whatsapp).trim() : undefined,
      nif: formData.nif ? toLatinDigits(formData.nif).trim() : undefined,
      rc: formData.rc ? toLatinDigits(formData.rc).trim() : undefined,
    });
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs no-print"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.94, opacity: 0 }}
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden text-right font-tajawal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Building size={20} />
            </div>
            <div>
              <h3 className="font-bold text-base">بيانات المؤسسة / المتجر</h3>
              <p className="text-xs text-slate-400">إعداد الهوية التجارية والبيانات الضريبية الموريتانية</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto custom-scrollbar">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">اسم المؤسسة أو المتجر</label>
            <input 
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-bold"
              placeholder="مثال: مؤسسة الأمانة للتجارة العامة"
            />
          </div>

          {/* Activity / Specialization with manual entry permission */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">النشاط التجاري / التخصص</label>
              <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                إدخال يدوي متاح بحرية
              </span>
            </div>
            <input 
              type="text"
              value={formData.activity || ''}
              onChange={(e) => setFormData({ ...formData, activity: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-xs font-bold text-slate-800"
              placeholder="اكتب نشاط المؤسسة أو تخصصها بحرية..."
            />
            {/* Quick Suggestions */}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_ACTIVITIES.slice(0, 5).map(act => (
                <button
                  key={act}
                  type="button"
                  onClick={() => setFormData({ ...formData, activity: act })}
                  className={`text-[10px] px-2 py-1 rounded-lg border transition-all ${
                    formData.activity === act
                      ? 'bg-emerald-600 text-white border-emerald-600 font-bold'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {act}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">رقم الهاتف / بنكيلي</label>
              <div className="relative">
                <input 
                  type="text"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: toLatinDigits(e.target.value) })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-mono"
                  placeholder="22 00 00 00 / 36 00 00 00"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">المدينة / الولاية</label>
              <input 
                type="text"
                required
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                placeholder="نواكشوط، نواذيبو..."
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">العنوان بالتفصيل</label>
            <input 
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
              placeholder="تفرغ زينة، سوق العاصمة، لكصر..."
            />
          </div>

          {/* Tax & Commercial register info */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 border-b border-slate-200 pb-2">
              <ShieldCheck size={16} className="text-emerald-600" />
              البيانات الضريبية والقانونية (تظهر في الفواتير الرسمية)
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">الرقم الضريبي (NIF)</label>
                <input 
                  type="text"
                  value={formData.nif || ''}
                  onChange={(e) => setFormData({ ...formData, nif: toLatinDigits(e.target.value) })}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                  placeholder="NIF: 08492018"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">السجل التجاري (RC)</label>
                <input 
                  type="text"
                  value={formData.rc || ''}
                  onChange={(e) => setFormData({ ...formData, rc: toLatinDigits(e.target.value) })}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                  placeholder="RC: 1240/2023"
                />
              </div>
            </div>
          </div>

          {/* Currency Display Preference */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">عرض العملة في النظام</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, currencyDisplay: 'both' })}
                className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-right flex items-center justify-between ${
                  formData.currencyDisplay === 'both' 
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 shadow-xs' 
                    : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                <div>
                  <span className="block font-bold">MRU + الأوقية القديمة MRO</span>
                  <span className="text-[10px] text-slate-400">إظهار الحسابين معاً</span>
                </div>
                {formData.currencyDisplay === 'both' && <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />}
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, currencyDisplay: 'mru' })}
                className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-right flex items-center justify-between ${
                  formData.currencyDisplay === 'mru' 
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 shadow-xs' 
                    : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                <div>
                  <span className="block font-bold">MRU فقط (أوقية جديدة)</span>
                  <span className="text-[10px] text-slate-400">الرسمية فقط</span>
                </div>
                {formData.currencyDisplay === 'mru' && <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />}
              </button>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button 
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50"
            >
              إلغاء
            </button>
            <button 
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md flex items-center gap-1.5"
            >
              <CheckCircle2 size={16} />
              حفظ بيانات المتجر
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
