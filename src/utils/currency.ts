import { PaymentMethod } from '../types';

export const PAYMENT_METHODS: { id: PaymentMethod; label: string; color: string; bg: string; border: string; iconName: string }[] = [
  { id: 'bankily', label: 'بنكيلي (Bankily)', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', iconName: 'bankily' },
  { id: 'masrifi', label: 'مصرفي (Masrifi)', color: 'text-indigo-700', bg: 'bg-indigo-50', border: 'border-indigo-200', iconName: 'masrifi' },
  { id: 'sedad', label: 'السداد (Sedad)', color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200', iconName: 'sedad' },
  { id: 'click', label: 'كليك (Click)', color: 'text-cyan-700', bg: 'bg-cyan-50', border: 'border-cyan-200', iconName: 'click' },
  { id: 'amanty', label: 'أمانتي (Amanty)', color: 'text-teal-700', bg: 'bg-teal-50', border: 'border-teal-200', iconName: 'amanty' },
  { id: 'cash', label: 'نقداً (كاش)', color: 'text-slate-700', bg: 'bg-slate-100', border: 'border-slate-300', iconName: 'cash' },
  { id: 'credit', label: 'آجل (كريدي)', color: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-200', iconName: 'credit' },
  { id: 'cheque', label: 'شيك بنكي', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', iconName: 'cheque' },
];

export const MAURITANIAN_EXPENSE_CATEGORIES = [
  'فاتورة صوملك (Somelec - كهرباء)',
  'فاتورة سندر (SNDE - ماء)',
  'اشتراك اتصالات وإنترنت (Mauritel / Mattel / Chinguitel)',
  'إيجار المحل / المقر',
  'شحن ونقل بضائع (نواكشوط / الداخل)',
  'رسوم بلدية وإتاوات السوق',
  'صيانة وتجهيزات',
  'ضيافة ومشتريات يومية',
  'وقود وتنقلات',
  'مصاريف بنكية ورسوم تحويل',
  'أخرى'
];

export const MAURITANIAN_SALES_CATEGORIES = [
  'مواد غذائية وتجزئة',
  'ملابس وأقمشة ودراعات',
  'قطع غيار ومعدات',
  'أجهزة إلكترونية وهواتف',
  'مواد بناء ومقاولات',
  'خدمات واستشارات',
  'جملة وتوريدات',
  'مبيعات عامة'
];

export function toLatinDigits(val: string | number | null | undefined): string {
  if (val === null || val === undefined) return '';
  const str = String(val);
  const arabicEasternDigits: Record<string, string> = {
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
    '٫': '.', '،': ',', '٬': ''
  };
  return str.replace(/[٠-٩٫،٬]/g, (match) => arabicEasternDigits[match] || match);
}

export function parseLatinNumber(val: string | number | null | undefined): number {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  const latinStr = toLatinDigits(val).replace(/,/g, '').trim();
  const parsed = parseFloat(latinStr);
  return isNaN(parsed) ? 0 : parsed;
}

export function formatDateLatin(date: Date = new Date()): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

export function formatMRU(amount: number): string {
  const num = Number(amount || 0);
  return num.toLocaleString('en-US', {
    maximumFractionDigits: 2,
    useGrouping: true
  });
}

export function formatMRO(amountInMRU: number): string {
  const mro = (Number(amountInMRU || 0) * 10);
  return Number(mro).toLocaleString('en-US', {
    maximumFractionDigits: 0,
    useGrouping: true
  });
}

export function getPaymentMethodInfo(method?: PaymentMethod) {
  return PAYMENT_METHODS.find(p => p.id === method) || {
    id: 'cash' as PaymentMethod,
    label: 'نقداً',
    color: 'text-slate-600',
    bg: 'bg-slate-100',
    border: 'border-slate-200',
    iconName: 'cash'
  };
}
