import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, ArrowUpDown, Coins, Sparkles } from 'lucide-react';
import { formatMRU, formatMRO, toLatinDigits, parseLatinNumber } from '../utils/currency';

export function CurrencyConverterModal({ onClose }: { onClose: () => void }) {
  const [mruValue, setMruValue] = useState<string>('1000');
  const [mroValue, setMroValue] = useState<string>('10000');

  const handleMruChange = (val: string) => {
    const normalized = toLatinDigits(val);
    setMruValue(normalized);
    const num = parseLatinNumber(normalized);
    setMroValue(String(num * 10));
  };

  const handleMroChange = (val: string) => {
    const normalized = toLatinDigits(val);
    setMroValue(normalized);
    const num = parseLatinNumber(normalized);
    setMruValue(String(num / 10));
  };

  const quickValues = [100, 500, 1000, 5000, 10000, 50000, 100000];

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs no-print"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.94, opacity: 0 }}
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden text-right font-tajawal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-emerald-700 to-teal-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-amber-300">
              <Coins size={22} />
            </div>
            <div>
              <h3 className="font-bold text-base">محول الأوقية الموريتانية</h3>
              <p className="text-xs text-emerald-100">تحويل فوري بين الأوقية الجديدة (MRU) والقديمة (MRO)</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* MRU Input */}
          <div>
            <label className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
              <span>الأوقية الجديدة (MRU) - الرسمية (يدوي)</span>
              <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md text-[10px]">1 MRU = 10 MRO</span>
            </label>
            <div className="relative">
              <input 
                type="text"
                inputMode="decimal"
                dir="ltr"
                value={mruValue}
                onChange={(e) => handleMruChange(e.target.value)}
                className="w-full px-4 py-3 bg-emerald-50/50 border-2 border-emerald-500 rounded-2xl text-lg font-bold font-mono text-emerald-900 focus:bg-white outline-none transition-all text-center"
                placeholder="أدخل المبلغ بالأوقية الجديدة"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-700 font-mono">MRU</span>
            </div>
          </div>

          <div className="flex justify-center -my-2">
            <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 shadow-sm">
              <ArrowUpDown size={16} />
            </div>
          </div>

          {/* MRO Input */}
          <div>
            <label className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
              <span>الأوقية القديمة (MRO) - المتداولة شعبياً (يدوي)</span>
              <span className="text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md text-[10px]">الحساب القديم</span>
            </label>
            <div className="relative">
              <input 
                type="text"
                inputMode="decimal"
                dir="ltr"
                value={mroValue}
                onChange={(e) => handleMroChange(e.target.value)}
                className="w-full px-4 py-3 bg-amber-50/50 border-2 border-amber-300 rounded-2xl text-lg font-bold font-mono text-amber-900 focus:bg-white outline-none transition-all text-center"
                placeholder="أدخل المبلغ بالأوقية القديمة"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-amber-700 font-mono">MRO (قديم)</span>
            </div>
          </div>

          {/* Quick presets */}
          <div>
            <div className="text-[11px] font-bold text-slate-400 mb-2 flex items-center gap-1.5">
              <Sparkles size={12} className="text-amber-500" />
              قيم سريعة شائعة بالسوق الموريتاني:
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {quickValues.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleMruChange(String(val))}
                  className="px-2 py-1.5 bg-slate-100 hover:bg-emerald-100 hover:text-emerald-800 text-slate-700 rounded-xl text-xs font-bold font-mono transition-all text-center"
                >
                  {val.toLocaleString()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
          <button 
            type="button"
            onClick={onClose}
            className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all shadow-md"
          >
            إغلاق المحول
          </button>
        </div>
      </motion.div>
    </div>
  );
}
