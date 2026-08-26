import React, { useState, useEffect } from 'react';
import { 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  Building2, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  MapPin, 
  Phone, 
  Coins, 
  ChevronDown, 
  KeyRound,
  Fingerprint,
  Layers,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { StoreProfile, AppUser } from '../types';

interface OpeningAuthScreenProps {
  activeEnterprise: StoreProfile;
  enterprises: StoreProfile[];
  onSelectEnterprise: (id: string) => void;
  users: AppUser[];
  onLoginSuccess: (user: AppUser) => void;
}

export function OpeningAuthScreen({
  activeEnterprise,
  enterprises,
  onSelectEnterprise,
  users,
  onLoginSuccess
}: OpeningAuthScreenProps) {
  const [username, setUsername] = useState<string>(() => {
    return localStorage.getItem('mrt_auth_saved_user') || 'Abaya';
  });
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showEnterprisePicker, setShowEnterprisePicker] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setCurrentDate(now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    };
    updateDateTime();
    const interval = setInterval(updateDateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);

    const cleanUsername = username.trim();
    if (!cleanUsername) {
      setErrorMsg('Veuillez saisir votre nom d\'utilisateur / يرجى إدخال اسم المستخدم');
      return;
    }

    if (!password) {
      setErrorMsg('Veuillez saisir votre mot de passe / يرجى إدخال كلمة المرور');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      // Find matching user or fallback to Abaya / Brahim Med Moustapha
      const matched = users.find(
        u => u.username.toLowerCase() === cleanUsername.toLowerCase() && u.password === password
      );

      // Default Admin / Abaya check
      const isDefaultAbaya = (cleanUsername.toLowerCase() === 'abaya' && password === 'medlemin');

      if (matched) {
        if (rememberMe) {
          localStorage.setItem('mrt_auth_saved_user', cleanUsername);
        } else {
          localStorage.removeItem('mrt_auth_saved_user');
        }
        setIsLoading(false);
        onLoginSuccess(matched);
      } else if (isDefaultAbaya) {
        const abayaAdmin: AppUser = {
          id: 'u_admin_abaya',
          username: 'Abaya',
          name: 'Brahim Med Moustapha',
          role: 'admin',
          password: 'medlemin',
          avatarEmoji: '👑'
        };
        if (rememberMe) {
          localStorage.setItem('mrt_auth_saved_user', cleanUsername);
        }
        setIsLoading(false);
        onLoginSuccess(abayaAdmin);
      } else {
        setIsLoading(false);
        setErrorMsg('Nom d\'utilisateur ou mot de passe incorrect / اسم المستخدم أو كلمة المرور غير صحيحة');
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden font-tajawal selection:bg-emerald-500 selection:text-white" dir="rtl">
      {/* Background Decorative Mesh & Luxury Lighting */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-emerald-600/15 rounded-full blur-[140px]" />
        <div className="absolute top-1/3 -right-40 w-[550px] h-[550px] bg-teal-600/10 rounded-full blur-[130px]" />
        <div className="absolute -bottom-40 left-1/3 w-[600px] h-[600px] bg-emerald-950/40 rounded-full blur-[150px]" />
        {/* Subtle grid pattern */}
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
            backgroundSize: '32px 32px'
          }}
        />
      </div>

      {/* Top Bar with Live Clock & Platform Badge */}
      <header className="relative z-20 px-6 py-5 flex items-center justify-between border-b border-white/5 backdrop-blur-md bg-slate-950/40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-[1px] shadow-lg shadow-emerald-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[11px] flex items-center justify-center text-emerald-400">
              <ShieldCheck size={18} />
            </div>
          </div>
          <div>
            <div className="text-xs font-black tracking-wider text-white uppercase flex items-center gap-1.5">
              <span>RIM COMPTA • PRO</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <p className="text-[10px] text-slate-400 font-mono">Système de Gestion Commerciale Mauritanien</p>
          </div>
        </div>

        {/* Live Clock */}
        <div className="hidden sm:flex items-center gap-4 text-xs font-mono text-slate-400 bg-white/5 px-4 py-2 rounded-2xl border border-white/10">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <Clock size={14} />
            <span className="font-bold">{currentTime || '00:00:00'}</span>
          </div>
          <span className="w-1 h-1 rounded-full bg-slate-600" />
          <span className="text-[11px] capitalize text-slate-300">{currentDate}</span>
        </div>
      </header>

      {/* Main Center Stage */}
      <main className="relative z-20 flex-1 flex items-center justify-center p-4 sm:p-6 my-auto">
        <motion.div 
          initial={{ opacity: 0, y: 25, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="w-full max-w-md"
        >
          {/* Glass Card */}
          <div className="relative rounded-3xl bg-slate-900/80 backdrop-blur-2xl border border-white/10 p-6 sm:p-8 shadow-2xl shadow-emerald-950/40 overflow-hidden">
            
            {/* Subtle glow border at top */}
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-80" />

            {/* COMPANY LOGO & PRESENTATION */}
            <div className="text-center mb-7">
              {/* Logo Frame */}
              <div className="relative inline-block mb-3.5">
                <div className="absolute -inset-1.5 bg-gradient-to-tr from-emerald-500 via-teal-400 to-emerald-600 rounded-3xl blur-md opacity-40 animate-pulse" />
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border-2 border-emerald-500/40 flex items-center justify-center text-4xl sm:text-5xl shadow-2xl overflow-hidden group">
                  {activeEnterprise.logoUrl ? (
                    <img 
                      src={activeEnterprise.logoUrl} 
                      alt={activeEnterprise.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <span className="filter drop-shadow-md group-hover:scale-110 transition-transform duration-300">
                      {activeEnterprise.logoEmoji || '🏢'}
                    </span>
                  )}
                </div>
                {/* Floating Verified Badge */}
                <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-slate-950 p-1 rounded-full shadow-lg border-2 border-slate-900" title="Entreprise Enregistrée">
                  <CheckCircle2 size={13} className="stroke-[3]" />
                </div>
              </div>

              {/* Company Name */}
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight text-center leading-snug">
                {activeEnterprise.name}
              </h2>

              {/* Activity & Location Subtitles */}
              <div className="flex flex-wrap items-center justify-center gap-2 mt-2 text-xs text-slate-400">
                <span className="text-emerald-400 font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  {activeEnterprise.activity || 'Commerce Général & Import-Export'}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin size={12} className="text-slate-500" />
                  {activeEnterprise.city}
                </span>
              </div>

              {/* Enterprise Selector (If multi-enterprise exists) */}
              {enterprises.length > 1 && (
                <div className="mt-3 relative">
                  <button
                    type="button"
                    onClick={() => setShowEnterprisePicker(!showEnterprisePicker)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/5 hover:bg-white/10 rounded-xl text-[11px] text-slate-300 border border-white/10 transition-all"
                  >
                    <Building2 size={12} className="text-emerald-400" />
                    <span>Changer de société / تبديل المؤسسة</span>
                    <ChevronDown size={12} className={`transition-transform ${showEnterprisePicker ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Dropdown popup */}
                  <AnimatePresence>
                    {showEnterprisePicker && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        className="absolute left-1/2 -translate-x-1/2 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-2xl p-2 shadow-2xl z-30 text-right space-y-1"
                      >
                        <div className="text-[10px] font-bold text-slate-400 px-2 py-1 border-b border-slate-800">
                          Sélectionnez l'entreprise ({enterprises.length})
                        </div>
                        {enterprises.map(ent => (
                          <button
                            key={ent.id}
                            type="button"
                            onClick={() => {
                              onSelectEnterprise(ent.id);
                              setShowEnterprisePicker(false);
                            }}
                            className={`w-full p-2 rounded-xl text-xs flex items-center gap-2 transition-all text-right ${
                              ent.id === activeEnterprise.id
                                ? 'bg-emerald-600 text-white font-bold'
                                : 'text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            <span className="text-base">{ent.logoEmoji || '🏢'}</span>
                            <div className="flex-1 truncate">
                              <div className="font-bold truncate">{ent.name}</div>
                              <div className="text-[10px] opacity-75">{ent.city}</div>
                            </div>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Error Notification */}
            <AnimatePresence>
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, y: -8, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -8, height: 0 }}
                  className="mb-5 p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center gap-2.5 text-xs text-rose-300 font-medium"
                >
                  <AlertCircle size={16} className="shrink-0 text-rose-400" />
                  <span>{errorMsg}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* AUTHENTICATION FORM */}
            <form onSubmit={handleLogin} className="space-y-4 text-right" dir="rtl">
              {/* Username Input */}
              <div className="space-y-1.5 text-right">
                <label className="block text-xs font-bold text-slate-200 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <User size={14} />
                    <span>اسم المستخدم</span>
                  </span>
                  <span className="text-slate-500 font-mono text-[11px]">Nom d'utilisateur</span>
                </label>
                <div className="relative group">
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Abaya أو اسم المستخدم"
                    className="w-full px-4 py-3 bg-slate-950/70 border border-slate-700/80 rounded-2xl text-white placeholder:text-slate-500 text-sm font-medium focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all pr-11 text-right"
                    dir="rtl"
                  />
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-400 transition-colors pointer-events-none">
                    <User size={18} />
                  </div>
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-1.5 text-right">
                <label className="block text-xs font-bold text-slate-200 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <Lock size={14} />
                    <span>كلمة المرور</span>
                  </span>
                  <span className="text-slate-500 font-mono text-[11px]">Mot de passe</span>
                </label>
                <div className="relative group">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 bg-slate-950/70 border border-slate-700/80 rounded-2xl text-white placeholder:text-slate-500 text-sm font-mono focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all pr-11 pl-11 text-right"
                    dir="rtl"
                  />
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-400 transition-colors pointer-events-none">
                    <Lock size={18} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors p-1"
                    title={showPassword ? "إخفاء" : "إظهار"}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {/* Options: Remember Me */}
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-slate-300 hover:text-white select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded-md border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500/30 focus:ring-offset-slate-950 accent-emerald-500"
                  />
                  <span>تذكر الحساب • Se souvenir</span>
                </label>
                
                <span className="text-[11px] text-emerald-400/80 font-medium">
                  تسجيل دخول آمن 🔒
                </span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-sm tracking-wide shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-75 cursor-pointer relative overflow-hidden group"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2 text-slate-950 font-bold">
                    <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>جاري فتح النظام... / Connexion...</span>
                  </div>
                ) : (
                  <>
                    <span>فتح وتأكيد الدخول • OUVRIR LA SESSION</span>
                    <ArrowRight size={18} className="rotate-180 group-hover:-translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>
        </motion.div>
      </main>

      {/* Footer Branding & Security Badges */}
      <footer className="relative z-20 px-6 py-4 text-center border-t border-white/5 bg-slate-950/60 backdrop-blur-md">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Serveur local sécurisé • RIM Base v2.4</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span>MRU (الأوقية)</span>
            <span>•</span>
            <span>Bankily & Masrifi</span>
            <span>•</span>
            <span>Facturation Conforme</span>
          </div>

          <div className="text-slate-400">
            © {new Date().getFullYear()} {activeEnterprise.name}
          </div>
        </div>
      </footer>
    </div>
  );
}
