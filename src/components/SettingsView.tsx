import React, { useState, useRef } from 'react';
import { 
  Building2, 
  Plus, 
  Trash2, 
  Pencil, 
  CheckCircle2, 
  Upload, 
  Image as ImageIcon, 
  Phone, 
  Mail, 
  MapPin, 
  ShieldCheck, 
  FileText, 
  Coins, 
  Download, 
  RefreshCw, 
  Star, 
  Copy, 
  AlertCircle,
  Eye,
  EyeOff,
  CreditCard,
  Building,
  Smartphone,
  MessageCircle,
  Check,
  Lock,
  KeyRound,
  User,
  UserPlus,
  Fingerprint,
  Sparkles,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { StoreProfile, PaymentMethod, AnyTransaction, AppUser } from '../types';
import { PAYMENT_METHODS, formatMRU, formatMRO, toLatinDigits } from '../utils/currency';

const MAURITANIAN_CITIES = [
  'نواكشوط - تفرغ زينة',
  'نواكشوط - لكصر',
  'نواكشوط - عرفات',
  'نواكشوط - السبخة',
  'نواكشوط - توجنين',
  'نواكشوط - الميناء',
  'نواكشوط - دار النعيم',
  'نواكشوط - تيارت',
  'نواكشوط - الرياض',
  'نواذيبو',
  'روصو',
  'كيفة',
  'أطار',
  'النعمة',
  'لعيون',
  'ألاك',
  'تجكجة',
  'كيهيدي',
  'سيلبابي',
  'زويرات',
  'أكجوجت'
];

const PRESET_EMOJIS = ['🏢', '🏪', '🛒', '🏗️', '👔', '📱', '💊', '🚗', '🌴', '🇲🇷', '🥩', '☕', '🚚', '💻', '💎'];

const BUSINESS_ACTIVITIES = [
  'تجارة عامة واستيراد وتصدير',
  'تجارة التجزئة والمواد الغذائية',
  'أقمشة ودراعات وملابس تقليدية',
  'مواد البناء والمقاولات العامة',
  'قطع غيار ومعدات شاحنات وسيارات',
  'هواتف وأجهزة إلكترونية وتقنية',
  'صيدلية وتجهيزات طبية',
  'خدمات نقل وشحن بضائع',
  'مكتب خدمات استشارية ومحاسبة',
  'مطعم ومقهى ومخبزة'
];

interface SettingsViewProps {
  enterprises: StoreProfile[];
  activeEnterpriseId: string;
  onSelectActiveEnterprise: (id: string) => void;
  onSaveEnterprise: (enterprise: StoreProfile) => void;
  onDeleteEnterprise: (id: string) => void;
  onExportData: () => void;
  onImportData: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onResetData: () => void;
  transactionsCount: number;
  inventoryCount?: number;
  movementsCount?: number;
  users: AppUser[];
  onSaveUser: (user: AppUser) => void;
  onDeleteUser: (userId: string) => void;
  onLockApp: () => void;
  isAuthEnabled: boolean;
  onToggleAuthEnabled: (enabled: boolean) => void;
}

export function SettingsView({
  enterprises,
  activeEnterpriseId,
  onSelectActiveEnterprise,
  onSaveEnterprise,
  onDeleteEnterprise,
  onExportData,
  onImportData,
  onResetData,
  transactionsCount,
  inventoryCount = 0,
  movementsCount = 0,
  users = [],
  onSaveUser,
  onDeleteUser,
  onLockApp,
  isAuthEnabled,
  onToggleAuthEnabled
}: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState<'enterprises' | 'form' | 'security' | 'backup'>('enterprises');
  const [editingEnterprise, setEditingEnterprise] = useState<StoreProfile | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);
  const [saveUserSuccessMsg, setSaveUserSuccessMsg] = useState(false);

  // User management form state
  const [editingUser, setEditingUser] = useState<AppUser | null>(null);
  const [showPasswordMap, setShowPasswordMap] = useState<Record<string, boolean>>({});
  const [userFormPassword, setUserFormPassword] = useState('');
  const [showUserModal, setShowUserModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoUploadRef = useRef<HTMLInputElement>(null);

  const activeEnterprise = enterprises.find(e => e.id === activeEnterpriseId) || enterprises[0];

  // Initialize new enterprise form
  const handleAddNew = () => {
    const newEnt: StoreProfile = {
      id: 'ent_' + Date.now(),
      name: '',
      activity: 'تجارة عامة واستيراد وتصدير',
      logoEmoji: '🏢',
      phone: '',
      phoneSecondary: '',
      whatsapp: '',
      bankilyPhone: '',
      email: '',
      city: 'نواكشوط - تفرغ زينة',
      address: '',
      nif: '',
      rc: '',
      currencyDisplay: 'both',
      defaultPaymentMethod: 'bankily',
      invoicePrefix: 'INV',
      invoiceFooter: 'شكراً لتعاملكم معنا • البضاعة المباعة لا ترد ولا تستبدل بعد 3 أيام',
      isDefault: enterprises.length === 0,
      createdAt: new Date().toLocaleDateString('ar-MR')
    };
    setEditingEnterprise(newEnt);
    setActiveTab('form');
  };

  const handleEdit = (ent: StoreProfile) => {
    setEditingEnterprise({ ...ent });
    setActiveTab('form');
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEnterprise) return;
    if (!editingEnterprise.name.trim() || !editingEnterprise.phone.trim()) {
      alert('يرجى كتابة اسم المؤسسة ورقم الهاتف الرئيسي');
      return;
    }

    const cleanedEnterprise: StoreProfile = {
      ...editingEnterprise,
      name: editingEnterprise.name.trim(),
      activity: editingEnterprise.activity?.trim() || 'تجارة عامة وخدمات',
      phone: toLatinDigits(editingEnterprise.phone).trim(),
      bankilyPhone: editingEnterprise.bankilyPhone ? toLatinDigits(editingEnterprise.bankilyPhone).trim() : undefined,
      whatsapp: editingEnterprise.whatsapp ? toLatinDigits(editingEnterprise.whatsapp).trim() : undefined,
      phoneSecondary: editingEnterprise.phoneSecondary ? toLatinDigits(editingEnterprise.phoneSecondary).trim() : undefined,
      nif: editingEnterprise.nif ? toLatinDigits(editingEnterprise.nif).trim() : undefined,
      rc: editingEnterprise.rc ? toLatinDigits(editingEnterprise.rc).trim() : undefined,
      invoicePrefix: editingEnterprise.invoicePrefix ? toLatinDigits(editingEnterprise.invoicePrefix).trim().toUpperCase() : 'INV'
    };

    onSaveEnterprise(cleanedEnterprise);
    setSaveSuccessMsg(true);
    setTimeout(() => {
      setSaveSuccessMsg(false);
      setActiveTab('enterprises');
      setEditingEnterprise(null);
    }, 900);
  };

  // Image Upload handler
  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('حجم الصورة كبير جداً، يرجى اختيار صورة أقل من 2 ميغابايت');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (editingEnterprise && reader.result) {
        setEditingEnterprise({
          ...editingEnterprise,
          logoUrl: reader.result as string
        });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-8 font-tajawal text-right">
      {/* Top Header Banner */}
      <div className="bg-gradient-to-l from-slate-900 via-slate-800 to-emerald-950 p-6 md:p-8 rounded-3xl text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
              <Building2 size={14} />
              إدارة المؤسسات والإعدادات الشاملة
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">إعدادات المؤسسات والأنظمة</h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-xl leading-relaxed">
              قم بإضافة وتعديل بيانات مؤسستك أو متجرك، وتخصيص الشعار، أرقام التواصل وبنكيلي، والبيانات الضريبية (NIF / RC) المعتمدة في الفواتير الموريتانية.
            </p>
          </div>

          {/* Quick Active Store Card */}
          {activeEnterprise && (
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15 flex items-center gap-3 min-w-[240px]">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-2xl overflow-hidden border border-white/30 shrink-0">
                {activeEnterprise.logoUrl ? (
                  <img src={activeEnterprise.logoUrl} alt={activeEnterprise.name} className="w-full h-full object-cover" />
                ) : (
                  <span>{activeEnterprise.logoEmoji || '🏢'}</span>
                )}
              </div>
              <div className="overflow-hidden">
                <span className="text-[10px] text-emerald-300 font-bold block flex items-center gap-1">
                  <Star size={10} className="fill-emerald-400 text-emerald-400" /> المؤسسة النشطة حالياً
                </span>
                <h4 className="font-bold text-sm text-white truncate">{activeEnterprise.name}</h4>
                <p className="text-[11px] text-slate-300 font-mono truncate">{activeEnterprise.phone}</p>
              </div>
            </div>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-8 pt-4 border-t border-white/10 overflow-x-auto custom-scrollbar">
          <button
            onClick={() => { setActiveTab('enterprises'); setEditingEnterprise(null); }}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shrink-0 ${
              activeTab === 'enterprises' 
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-900/40' 
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            <Building2 size={16} />
            المؤسسات المسجلة
          </button>

          <button
            onClick={() => { setActiveTab('form'); handleAddNew(); }}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shrink-0 ${
              activeTab === 'form' && (!editingEnterprise?.id || !enterprises.some(e => e.id === editingEnterprise.id))
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-900/40' 
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            <Plus size={16} />
            إضافة مؤسسة جديدة
          </button>

          <button
            onClick={() => { setActiveTab('security'); setEditingEnterprise(null); }}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shrink-0 ${
              activeTab === 'security' 
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-900/40' 
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            <Lock size={16} />
            صفحة الفتح وحسابات الدخول
          </button>

          <button
            onClick={() => { setActiveTab('backup'); setEditingEnterprise(null); }}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shrink-0 ${
              activeTab === 'backup' 
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-900/40' 
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            <RefreshCw size={16} />
            النسخ الاحتياطي والبيانات
          </button>
        </div>
      </div>

      {/* Success Notification Alert */}
      <AnimatePresence>
        {saveSuccessMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-emerald-600 text-white rounded-2xl flex items-center justify-between shadow-lg"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 size={20} />
              <span className="font-bold text-sm">تم حفظ وتحديث بيانات المؤسسة بنجاح!</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TAB 1: Enterprises List */}
      {activeTab === 'enterprises' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">قائمة المؤسسات والفروع</h2>
              <p className="text-xs text-slate-500">اختر المؤسسة النشطة لربطها بجميع الفواتير والمبيعات والحسابات</p>
            </div>
            <button
              onClick={handleAddNew}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-emerald-600/20 transition-all active:scale-95"
            >
              <Plus size={16} />
              إضافة مؤسسة جديدة
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {enterprises.map((ent) => {
              const isActive = ent.id === activeEnterpriseId;
              return (
                <motion.div
                  key={ent.id}
                  whileHover={{ y: -3 }}
                  className={`bg-white rounded-3xl border p-5 shadow-sm transition-all relative overflow-hidden flex flex-col justify-between ${
                    isActive 
                      ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-emerald-500/10' 
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Active Badge */}
                  {isActive && (
                    <div className="absolute top-0 right-0 bg-emerald-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl flex items-center gap-1 shadow-xs">
                      <CheckCircle2 size={12} /> المؤسسة النشطة
                    </div>
                  )}

                  <div>
                    {/* Header with Logo */}
                    <div className="flex items-start gap-3.5 mb-4">
                      <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-3xl overflow-hidden shrink-0 shadow-inner">
                        {ent.logoUrl ? (
                          <img src={ent.logoUrl} alt={ent.name} className="w-full h-full object-cover" />
                        ) : (
                          <span>{ent.logoEmoji || '🏢'}</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-black text-slate-900 text-base truncate">{ent.name}</h3>
                        <p className="text-xs text-emerald-700 font-medium truncate mt-0.5">{ent.activity || 'تجارة عامة'}</p>
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 mt-1">
                          <MapPin size={11} className="text-slate-400" />
                          {ent.city}
                        </span>
                      </div>
                    </div>

                    {/* Metadata details */}
                    <div className="bg-slate-50 rounded-2xl p-3.5 space-y-2 border border-slate-100 text-xs text-slate-600 mb-4">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Phone size={12} /> الهاتف الرئيسي:
                        </span>
                        <span className="font-mono font-bold text-slate-800">{ent.phone}</span>
                      </div>

                      {ent.bankilyPhone && (
                        <div className="flex items-center justify-between">
                          <span className="text-emerald-700 font-medium flex items-center gap-1">
                            <CreditCard size={12} /> بنكيلي / مصرفي:
                          </span>
                          <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            {ent.bankilyPhone}
                          </span>
                        </div>
                      )}

                      {ent.whatsapp && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1">
                            <MessageCircle size={12} className="text-emerald-600" /> واتساب:
                          </span>
                          <span className="font-mono font-medium text-slate-700">{ent.whatsapp}</span>
                        </div>
                      )}

                      {(ent.nif || ent.rc) && (
                        <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px] font-mono text-slate-500">
                          {ent.nif && <span>NIF: {ent.nif}</span>}
                          {ent.rc && <span>RC: {ent.rc}</span>}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 flex items-center gap-2 border-t border-slate-100">
                    {!isActive ? (
                      <button
                        onClick={() => onSelectActiveEnterprise(ent.id)}
                        className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 active:scale-95"
                      >
                        <Check size={14} />
                        تفعيل كمؤسسة نشطة
                      </button>
                    ) : (
                      <div className="flex-1 py-2 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold text-center">
                        ✓ مفعلة حالياً
                      </div>
                    )}

                    <button
                      onClick={() => handleEdit(ent)}
                      className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all"
                      title="تعديل بيانات المؤسسة"
                    >
                      <Pencil size={15} />
                    </button>

                    {enterprises.length > 1 && (
                      <button
                        onClick={() => setShowDeleteConfirm(ent.id)}
                        className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all"
                        title="حذف المؤسسة"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Delete Confirmation Modal */}
          {showDeleteConfirm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
              <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-right space-y-4 shadow-2xl border border-slate-200">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                  <AlertCircle size={24} />
                </div>
                <div className="text-center">
                  <h3 className="font-bold text-base text-slate-900">هل أنت متأكد من حذف هذه المؤسسة؟</h3>
                  <p className="text-xs text-slate-500 mt-1">لن يتم حذف المعاملات السابقة، ولكن ستتم إزالة بيانات هذه المؤسسة من القائمة.</p>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={() => setShowDeleteConfirm(null)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
                  >
                    إلغاء
                  </button>
                  <button
                    onClick={() => {
                      onDeleteEnterprise(showDeleteConfirm);
                      setShowDeleteConfirm(null);
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md"
                  >
                    تأكيد الحذف
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Enterprise Add / Edit Form */}
      {activeTab === 'form' && editingEnterprise && (
        <form onSubmit={handleSaveForm} className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-8">
            {/* Form Top Title */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 font-black">
                  <Building2 size={24} />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900">
                    {enterprises.some(e => e.id === editingEnterprise.id) ? 'تعديل بيانات المؤسسة' : 'إضافة مؤسسة / متجر جديد'}
                  </h2>
                  <p className="text-xs text-slate-500">أدخل تفاصيل الهوية التجارية والشعار وأرقام الهواتف والبيانات الضريبية</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => { setActiveTab('enterprises'); setEditingEnterprise(null); }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
              >
                العودة للقائمة
              </button>
            </div>

            {/* SECTION 1: Identity & Logo */}
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-100">
                <Building size={16} className="text-emerald-600" />
                1. الهوية التجارية والشعار
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Logo Uploader / Icon Selector */}
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3">
                  <label className="block text-xs font-bold text-slate-700">شعار المؤسسة (Logo)</label>
                  
                  {/* Current Logo Preview */}
                  <div className="flex items-center justify-center">
                    <div className="w-24 h-24 rounded-3xl bg-white border-2 border-dashed border-slate-300 flex items-center justify-center text-4xl overflow-hidden relative group shadow-sm">
                      {editingEnterprise.logoUrl ? (
                        <>
                          <img src={editingEnterprise.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setEditingEnterprise({ ...editingEnterprise, logoUrl: undefined })}
                            className="absolute inset-0 bg-rose-900/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs font-bold"
                          >
                            حذف الشعار
                          </button>
                        </>
                      ) : (
                        <span>{editingEnterprise.logoEmoji || '🏢'}</span>
                      )}
                    </div>
                  </div>

                  {/* Upload Image Button */}
                  <div className="space-y-2">
                    <input 
                      type="file" 
                      ref={logoUploadRef}
                      onChange={handleLogoFileUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => logoUploadRef.current?.click()}
                      className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Upload size={14} />
                      رفع صورة شعار من الجهاز
                    </button>
                    
                    {/* Emoji Preset options */}
                    <div>
                      <span className="text-[10px] text-slate-500 block mb-1 font-bold">أو اختر رمزاً تعبيرياً:</span>
                      <div className="flex flex-wrap gap-1.5 justify-center">
                        {PRESET_EMOJIS.map(emoji => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => setEditingEnterprise({ ...editingEnterprise, logoEmoji: emoji, logoUrl: undefined })}
                            className={`w-7 h-7 rounded-lg text-sm flex items-center justify-center border transition-all ${
                              editingEnterprise.logoEmoji === emoji && !editingEnterprise.logoUrl
                                ? 'bg-emerald-500 text-white border-emerald-600 scale-110'
                                : 'bg-white hover:bg-slate-100 border-slate-200'
                            }`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Name & Activity */}
                <div className="md:col-span-2 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      اسم المؤسسة / المتجر <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      type="text"
                      required
                      value={editingEnterprise.name}
                      onChange={(e) => setEditingEnterprise({ ...editingEnterprise, name: e.target.value })}
                      placeholder="مثال: مؤسسة الأمانة للتجارة والمقاولات"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-2xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-bold"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold text-slate-700">
                        النشاط التجاري / التخصص
                      </label>
                      <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        إدخال يدوي حر متاح
                      </span>
                    </div>
                    <div className="space-y-2">
                      <input 
                        type="text"
                        value={editingEnterprise.activity || ''}
                        onChange={(e) => setEditingEnterprise({ ...editingEnterprise, activity: e.target.value })}
                        placeholder="اكتب التخصص أو النشاط التجاري يدوياً أو اختر من المقترحات أدناه..."
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-2xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-xs font-bold text-slate-800"
                      />
                      
                      {/* Quick Activity Tags */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {BUSINESS_ACTIVITIES.map(act => (
                          <button
                            key={act}
                            type="button"
                            onClick={() => setEditingEnterprise({ ...editingEnterprise, activity: act })}
                            className={`text-[11px] px-2.5 py-1 rounded-xl border transition-all ${
                              editingEnterprise.activity === act
                                ? 'bg-emerald-600 text-white border-emerald-600 font-bold shadow-xs'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {act}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 2: Phones & Contact Numbers */}
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-100">
                <Smartphone size={16} className="text-emerald-600" />
                2. أرقام الهواتف وبنكيلي ووسائل الدفع
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    رقم الهاتف الرئيسي <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input 
                      type="text"
                      required
                      value={editingEnterprise.phone}
                      onChange={(e) => setEditingEnterprise({ ...editingEnterprise, phone: toLatinDigits(e.target.value) })}
                      placeholder="22 33 44 55"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-xs font-mono font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    رقم بنكيلي / مصرفي / السداد
                  </label>
                  <div className="relative">
                    <input 
                      type="text"
                      value={editingEnterprise.bankilyPhone || ''}
                      onChange={(e) => setEditingEnterprise({ ...editingEnterprise, bankilyPhone: toLatinDigits(e.target.value) })}
                      placeholder="36 00 00 00"
                      className="w-full px-3.5 py-2.5 bg-emerald-50/60 border border-emerald-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-xs font-mono font-bold text-emerald-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    رقم الواتساب (WhatsApp)
                  </label>
                  <input 
                    type="text"
                    value={editingEnterprise.whatsapp || ''}
                    onChange={(e) => setEditingEnterprise({ ...editingEnterprise, whatsapp: toLatinDigits(e.target.value) })}
                    placeholder="44 00 00 00"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    رقم هاتف إضافي / الإدارة
                  </label>
                  <input 
                    type="text"
                    value={editingEnterprise.phoneSecondary || ''}
                    onChange={(e) => setEditingEnterprise({ ...editingEnterprise, phoneSecondary: toLatinDigits(e.target.value) })}
                    placeholder="45 00 00 00"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  البريد الإلكتروني للمؤسسة
                </label>
                <input 
                  type="email"
                  value={editingEnterprise.email || ''}
                  onChange={(e) => setEditingEnterprise({ ...editingEnterprise, email: e.target.value })}
                  placeholder="contact@entreprise.mr"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-xs font-mono text-left"
                  dir="ltr"
                />
              </div>
            </div>

            {/* SECTION 3: Location & Address */}
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-100">
                <MapPin size={16} className="text-emerald-600" />
                3. المدينة والعنوان الموريتاني
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">المدينة / المقاطعة</label>
                  <select
                    value={editingEnterprise.city}
                    onChange={(e) => setEditingEnterprise({ ...editingEnterprise, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-xs font-bold"
                  >
                    {MAURITANIAN_CITIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">العنوان التفصيلي (الشارع والمحطة)</label>
                  <input 
                    type="text"
                    value={editingEnterprise.address}
                    onChange={(e) => setEditingEnterprise({ ...editingEnterprise, address: e.target.value })}
                    placeholder="مثال: شارع المختار ولد داداه - قرب سوق العاصمة - عمارة الأمل"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-xs"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 4: Tax & Legal Info (NIF & RC) */}
            <div className="space-y-4 bg-slate-50 p-5 rounded-3xl border border-slate-200">
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-200">
                <ShieldCheck size={16} className="text-emerald-600" />
                4. البيانات الضريبية والقانونية (NIF / RC)
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    الرقم الضريبي (NIF - Numéro d'Identification Fiscale)
                  </label>
                  <input 
                    type="text"
                    value={editingEnterprise.nif || ''}
                    onChange={(e) => setEditingEnterprise({ ...editingEnterprise, nif: toLatinDigits(e.target.value) })}
                    placeholder="08492018"
                    className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono font-bold"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">يظهر في رأس الفاتورة الرسمية</span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    السجل التجاري (RC - Registre du Commerce)
                  </label>
                  <input 
                    type="text"
                    value={editingEnterprise.rc || ''}
                    onChange={(e) => setEditingEnterprise({ ...editingEnterprise, rc: toLatinDigits(e.target.value) })}
                    placeholder="1240/2023"
                    className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono font-bold"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">يظهر في الفاتورة المعتمدة</span>
                </div>
              </div>
            </div>

            {/* SECTION 5: Invoicing Preferences & Footer */}
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-100">
                <FileText size={16} className="text-emerald-600" />
                5. تخصيص الفواتير والعملة
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">بادئة أرقام الفواتير (Prefix)</label>
                  <input 
                    type="text"
                    value={editingEnterprise.invoicePrefix || 'INV'}
                    onChange={(e) => setEditingEnterprise({ ...editingEnterprise, invoicePrefix: toLatinDigits(e.target.value).toUpperCase() })}
                    placeholder="INV أو FAC أو SAL"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">طريقة الدفع الافتراضية</label>
                  <select
                    value={editingEnterprise.defaultPaymentMethod || 'bankily'}
                    onChange={(e) => setEditingEnterprise({ ...editingEnterprise, defaultPaymentMethod: e.target.value as PaymentMethod })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold"
                  >
                    {PAYMENT_METHODS.map(pm => (
                      <option key={pm.id} value={pm.id}>{pm.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">عرض العملة في النظام</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingEnterprise({ ...editingEnterprise, currencyDisplay: 'both' })}
                    className={`p-3 rounded-2xl border text-xs font-bold transition-all text-right flex items-center justify-between ${
                      editingEnterprise.currencyDisplay === 'both' 
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/20' 
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    <div>
                      <span className="block font-black">MRU + الأوقية القديمة MRO</span>
                      <span className="text-[10px] text-slate-500">إظهار الحسابين معاً في البطاقات والفواتير</span>
                    </div>
                    {editingEnterprise.currencyDisplay === 'both' && <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditingEnterprise({ ...editingEnterprise, currencyDisplay: 'mru' })}
                    className={`p-3 rounded-2xl border text-xs font-bold transition-all text-right flex items-center justify-between ${
                      editingEnterprise.currencyDisplay === 'mru' 
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/20' 
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    <div>
                      <span className="block font-black">MRU فقط (أوقية جديدة رسمية)</span>
                      <span className="text-[10px] text-slate-500">الحساب الرسمي فقط بدون الأوقية القديمة</span>
                    </div>
                    {editingEnterprise.currencyDisplay === 'mru' && <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">ملاحظات وشروط أسفل الفاتورة</label>
                <textarea 
                  rows={2}
                  value={editingEnterprise.invoiceFooter || ''}
                  onChange={(e) => setEditingEnterprise({ ...editingEnterprise, invoiceFooter: e.target.value })}
                  placeholder="مثال: شكراً لتعاملكم معنا • البضاعة المباعة لا ترد ولا تستبدل بعد 3 أيام"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-xs"
                />
              </div>
            </div>

            {/* Form Submit & Cancel Buttons */}
            <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-200">
              <button 
                type="button"
                onClick={() => { setActiveTab('enterprises'); setEditingEnterprise(null); }}
                className="px-6 py-3 rounded-2xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 transition-all"
              >
                إلغاء
              </button>

              <button 
                type="submit"
                className="px-8 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition-all active:scale-95"
              >
                <CheckCircle2 size={18} />
                حفظ بيانات المؤسسة
              </button>
            </div>
          </div>
        </form>
      )}

      {/* TAB: Security & Opening Screen */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          {/* Security Banner */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 space-y-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                  <Lock size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">شاشة الفتح وتسجيل الدخول المخصصة</h3>
                  <p className="text-xs text-slate-500">تخصيص شاشة البداية الأنيقة، شعار الشركة، وإدارة كلمات المرور وحسابات المستخدمين</p>
                </div>
              </div>

              {/* Lock / Preview Button */}
              <button
                type="button"
                onClick={onLockApp}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md shadow-slate-900/20"
              >
                <Lock size={15} className="text-emerald-400" />
                <span>قفل النظام وعرض صفحة الفتح الآن</span>
              </button>
            </div>

            {/* Toggle Opening Screen on Startup */}
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles size={14} className="text-emerald-600" />
                  طلب تسجيل الدخول وظهور صفحة الفتح عند بدء تشغيل البرنامج
                </div>
                <p className="text-[11px] text-slate-500">
                  عند التفعيل، ستظهر الصفحة الترحيبية الفاخرة التي تحتوي على اسم وشعار مؤسستك وحقول اسم المستخدم وكلمة المرور.
                </p>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0 mr-4">
                <input
                  type="checkbox"
                  checked={isAuthEnabled}
                  onChange={(e) => onToggleAuthEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>

            {/* Preview of Company Display on Opening Page */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-950 to-slate-900 text-white border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-emerald-500/40 flex items-center justify-center text-3xl overflow-hidden shrink-0 shadow-inner">
                  {activeEnterprise.logoUrl ? (
                    <img src={activeEnterprise.logoUrl} alt={activeEnterprise.name} className="w-full h-full object-cover" />
                  ) : (
                    <span>{activeEnterprise.logoEmoji || '🏢'}</span>
                  )}
                </div>
                <div>
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">معاينة هوية المؤسسة في صفحة الفتح</span>
                  <h4 className="text-base font-extrabold text-white">{activeEnterprise.name}</h4>
                  <p className="text-xs text-slate-400">{activeEnterprise.activity || 'تجارة عامة'} • {activeEnterprise.city}</p>
                </div>
              </div>
              <div className="text-left font-mono text-xs text-slate-400 bg-white/5 px-3 py-2 rounded-xl border border-white/10 shrink-0">
                <div className="text-emerald-400 font-bold">✓ شعار + اسم مخصص</div>
                <div className="text-[11px] text-slate-400">حماية بكلمة مرور</div>
              </div>
            </div>
          </div>

          {/* Users & Passwords Management */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 space-y-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                  <KeyRound size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">حسابات المستخدمين وكلمات المرور</h3>
                  <p className="text-xs text-slate-500">إدارة حسابات الدخول، وتعديل كلمات السر للمدير والمحاسبين</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditingUser({
                    id: 'u_' + Date.now(),
                    username: '',
                    name: '',
                    role: 'cashier',
                    password: '',
                    avatarEmoji: '👤'
                  });
                  setUserFormPassword('');
                  setShowUserModal(true);
                }}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-emerald-600/20 transition-all active:scale-95"
              >
                <UserPlus size={15} />
                <span>إضافة مستخدم جديد</span>
              </button>
            </div>

            {/* Users List Table/Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {users.map((user) => {
                const isPasswordVisible = !!showPasswordMap[user.id];
                return (
                  <div 
                    key={user.id} 
                    className="p-4 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-200 transition-all flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-2xl shadow-xs shrink-0">
                          {user.avatarEmoji || (user.role === 'admin' ? '👑' : '👤')}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm text-slate-900">{user.name}</h4>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                              user.role === 'admin'
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : user.role === 'manager'
                                ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            }`}>
                              {user.role === 'admin' ? 'مدير النظام' : user.role === 'manager' ? 'مشرف / محاسب' : 'كاشير / مبيعات'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 font-mono mt-0.5">
                            اسم المستخدم: <span className="font-bold text-slate-700">{user.username}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Password display & action */}
                    <div className="bg-white p-3 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400 font-medium">كلمة المرور:</span>
                        <span className="font-mono font-bold text-slate-800 tracking-wider">
                          {isPasswordVisible ? user.password : '••••••••'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowPasswordMap(prev => ({ ...prev, [user.id]: !prev[user.id] }))}
                          className="text-slate-400 hover:text-slate-600 p-0.5"
                          title={isPasswordVisible ? "إخفاء" : "إظهار"}
                        >
                          {isPasswordVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingUser({ ...user });
                            setUserFormPassword(user.password);
                            setShowUserModal(true);
                          }}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs transition-all flex items-center gap-1"
                        >
                          <Pencil size={12} />
                          تعديل
                        </button>

                        {users.length > 1 && user.role !== 'admin' && (
                          <button
                            type="button"
                            onClick={() => onDeleteUser(user.id)}
                            className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                            title="حذف المستخدم"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* User Add/Edit Modal */}
          {showUserModal && editingUser && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-3xl p-6 max-w-md w-full text-right space-y-4 shadow-2xl border border-slate-200 font-tajawal"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-bold text-base text-slate-900">
                    {users.some(u => u.id === editingUser.id) ? 'تعديل بيانات المستخدم وكلمة المرور' : 'إضافة مستخدم جديد'}
                  </h3>
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <KeyRound size={18} />
                  </div>
                </div>

                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (!editingUser.name.trim() || !editingUser.username.trim() || !userFormPassword.trim()) {
                    alert('يرجى ملء جميع الحقول المطلوبة');
                    return;
                  }
                  onSaveUser({
                    ...editingUser,
                    name: editingUser.name.trim(),
                    username: editingUser.username.trim().toLowerCase(),
                    password: userFormPassword.trim()
                  });
                  setShowUserModal(false);
                  setEditingUser(null);
                }} className="space-y-3.5 text-right">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">الاسم الكامل / الصفة</label>
                    <input
                      type="text"
                      required
                      value={editingUser.name}
                      onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                      placeholder="مثال: أحمد ولد محمد (المحاسب)"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">اسم المستخدم (Nom d'utilisateur)</label>
                    <input
                      type="text"
                      required
                      value={editingUser.username}
                      onChange={(e) => setEditingUser({ ...editingUser, username: e.target.value.toLowerCase().replace(/\s+/g, '') })}
                      placeholder="admin أو ahmed"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-xs font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">الدور والصلاحيات</label>
                    <select
                      value={editingUser.role}
                      onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-xs font-bold"
                    >
                      <option value="admin">مدير النظام (كامل الصلاحيات)</option>
                      <option value="manager">مشرف ومحاسب</option>
                      <option value="cashier">كاشير ونقاط بيع</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">كلمة المرور (Mot de passe)</label>
                    <input
                      type="text"
                      required
                      value={userFormPassword}
                      onChange={(e) => setUserFormPassword(e.target.value)}
                      placeholder="123456"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-xs font-mono font-bold"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setShowUserModal(false);
                        setEditingUser(null);
                      }}
                      className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md"
                    >
                      حفظ المستخدم
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Backup & System Reset */}
      {activeTab === 'backup' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Backup & Export */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 space-y-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                <Download size={22} />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">تصدير واستيراد البيانات</h3>
                <p className="text-xs text-slate-500">حفظ نسخة احتياطية من جميع المعاملات والمؤسسات</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">عدد المؤسسات المسجلة:</span>
                  <span className="font-bold font-mono text-slate-800">{enterprises.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">عدد المعاملات المسجلة:</span>
                  <span className="font-bold font-mono text-slate-800">{transactionsCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">عدد أصناف المخزن:</span>
                  <span className="font-bold font-mono text-emerald-700">{inventoryCount} صنف</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">حركات المخزن الموثقة:</span>
                  <span className="font-bold font-mono text-slate-800">{movementsCount} حركة</span>
                </div>
              </div>

              <button
                onClick={onExportData}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all active:scale-95"
              >
                <Download size={16} />
                تحميل نسخة احتياطية (JSON)
              </button>

              <div className="relative">
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={onImportData}
                  accept=".json"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition-all"
                >
                  <Upload size={16} />
                  استيراد نسخة احتياطية من ملف
                </button>
              </div>
            </div>
          </div>

          {/* Reset System */}
          <div className="bg-white rounded-3xl border border-rose-200 p-6 md:p-8 space-y-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
                <Trash2 size={22} />
              </div>
              <div>
                <h3 className="font-bold text-base text-rose-950">إعادة ضبط النظام</h3>
                <p className="text-xs text-rose-600/80">مسح المعاملات وتصفير القيود المحاسبية</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              إذا كنت ترغب في بدء سنة مالية جديدة أو حذف البيانات التجريبية، يمكنك تفريغ المعاملات والبدء من جديد مع الاحتفاظ ببيانات مؤسستك.
            </p>

            <button
              onClick={() => setShowResetConfirm(true)}
              className="w-full py-3 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition-all"
            >
              <AlertCircle size={16} />
              مسح جميع المعاملات وتصفير الحسابات
            </button>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-right space-y-4 shadow-2xl border border-slate-200">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertCircle size={24} />
            </div>
            <div className="text-center">
              <h3 className="font-bold text-base text-slate-900">تأكيد تصفير المعاملات</h3>
              <p className="text-xs text-slate-500 mt-1">هل أنت متأكد من مسح جميع المعاملات؟ هذا الإجراء لا يمكن التراجع عنه.</p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
              >
                إلغاء
              </button>
              <button
                onClick={() => {
                  onResetData();
                  setShowResetConfirm(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md"
              >
                نعم، مسح البيانات
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
