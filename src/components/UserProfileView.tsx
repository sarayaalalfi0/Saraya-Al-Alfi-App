/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, FormEvent } from 'react';
import { 
  User, Phone, Mail, MapPin, Globe, Moon, Sun, CreditCard, 
  Clock, CheckCircle2, LogIn, UserPlus, LogOut, ShieldAlert, AlertCircle, HelpCircle
} from 'lucide-react';
import { Language, Theme, UserProfile, Order } from '../types';
import { TRANSLATIONS } from '../data';
import { 
  auth, db, saveUserProfile, getUserProfile, getOrders 
} from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';

interface UserProfileViewProps {
  language: Language;
  onLanguageToggle: (lang: Language) => void;
  theme: Theme;
  onThemeToggle: (theme: Theme) => void;
  user: UserProfile;
  onUpdateUser: (user: UserProfile) => void;
  onAdminClick: () => void;
}

export default function UserProfileView({
  language,
  onLanguageToggle,
  theme,
  onThemeToggle,
  user,
  onUpdateUser,
  onAdminClick
}: UserProfileViewProps) {
  const isRtl = language === 'ar';
  const t = TRANSLATIONS[language];

  // Auth States
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  
  // Auth Form Fields
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Profile Form Fields (sync with DB)
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [email, setEmail] = useState(user.email);
  const [address, setAddress] = useState(user.address);
  const [city, setCity] = useState(user.city);
  
  const [isSaved, setIsSaved] = useState(false);
  const [pastOrders, setPastOrders] = useState<Order[]>([]);

  // Listen to Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fireUser) => {
      setCurrentUser(fireUser);
      if (fireUser) {
        setAuthError(null);
        // 1. Fetch profile from firestore
        const profile = await getUserProfile(fireUser.uid);
        if (profile) {
          setName(profile.name);
          setPhone(profile.phone);
          setEmail(profile.email || fireUser.email || '');
          setAddress(profile.address);
          setCity(profile.city);
          onUpdateUser(profile);
        } else {
          // If profile does not exist, save the default local user info
          const defaultProfile: UserProfile = {
            name: regName || user.name,
            phone: regPhone || user.phone,
            email: fireUser.email || user.email,
            address: user.address,
            city: user.city
          };
          await saveUserProfile(fireUser.uid, defaultProfile);
          onUpdateUser(defaultProfile);
        }
        
        // 2. Fetch real past orders from firestore
        const orders = await getOrders(fireUser.uid);
        setPastOrders(orders);
      }
    });

    return () => unsubscribe();
  }, [regName, regPhone]);

  // Auth Actions
  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, authEmail, authPassword);
    } catch (err: any) {
      console.error(err);
      setAuthError(isRtl ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' : 'Invalid email or password.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    if (!regName || !regPhone) {
      setAuthError(isRtl ? 'يرجى إدخال الاسم ورقم الجوال.' : 'Please enter name and phone number.');
      return;
    }
    setAuthLoading(true);
    setAuthError(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, authEmail, authPassword);
      // Profile will be auto-saved by the useEffect hook above
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setAuthError(isRtl ? 'هذا البريد الإلكتروني مسجل بالفعل.' : 'This email is already registered.');
      } else if (err.code === 'auth/weak-password') {
        setAuthError(isRtl ? 'يجب أن تكون كلمة المرور ٦ أحرف على الأقل.' : 'Password must be at least 6 characters.');
      } else {
        setAuthError(isRtl ? 'فشل إنشاء الحساب. يرجى المحاولة لاحقاً.' : 'Failed to create account. Please try again.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setAuthEmail('');
      setAuthPassword('');
      setRegName('');
      setRegPhone('');
      setPastOrders([]);
    } catch (err) {
      console.error(err);
    }
  };

  // Profile Save
  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (currentUser) {
      const updated: UserProfile = { name, phone, email, address, city };
      await saveUserProfile(currentUser.uid, updated);
      onUpdateUser(updated);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2500);
    }
  };

  // WhatsApp helper
  const handleWhatsAppHelp = () => {
    const phoneNum = '966501102200'; // Target restaurant number
    const message = isRtl 
      ? 'السلام عليكم، أرغب في الاستفسار عن خدمات مطعم سرايا الألفي.' 
      : 'Hello, I would like to inquire about Saraya Al Alfi services.';
    window.open(`https://wa.me/${phoneNum}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-neutral-50 dark:bg-neutral-950 select-none">
      {/* Header */}
      <div className="px-6 py-4 bg-white dark:bg-neutral-900 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between shrink-0">
        <h2 className="text-base font-black text-neutral-900 dark:text-white flex items-center gap-2">
          <User size={18} className="text-emerald-800 dark:text-emerald-400" />
          {t.profileTitle}
        </h2>
        {currentUser && currentUser.email === 'sarayaalalfi0@gmail.com' && (
          <button 
            onClick={onAdminClick}
            className="bg-rose-650 hover:bg-rose-700 text-white font-black px-3 py-1.5 rounded-xl text-[10px] flex items-center gap-1 transition-all active:scale-95 shadow"
            id="admin_dashboard_toggle"
          >
            <ShieldAlert size={12} />
            <span>{isRtl ? 'لوحة التحكم للمسؤول' : 'Admin Dashboard'}</span>
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        
        {/* ==================== AUTHENTICATION SHADOW CARD ==================== */}
        {!currentUser ? (
          <div className="bg-white dark:bg-neutral-900 p-5 rounded-3xl border border-neutral-150 dark:border-neutral-800 shadow-sm space-y-4">
            <div className="flex gap-2 bg-neutral-100 dark:bg-neutral-950 p-1 rounded-2xl">
              <button
                onClick={() => { setAuthTab('login'); setAuthError(null); }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                  authTab === 'login'
                    ? 'bg-emerald-800 text-white shadow'
                    : 'text-neutral-500 hover:text-neutral-850 dark:hover:text-neutral-200'
                }`}
                id="tab_auth_login"
              >
                <LogIn size={13} />
                <span>{isRtl ? 'تسجيل الدخول' : 'Sign In'}</span>
              </button>
              <button
                onClick={() => { setAuthTab('register'); setAuthError(null); }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                  authTab === 'register'
                    ? 'bg-emerald-800 text-white shadow'
                    : 'text-neutral-500 hover:text-neutral-850 dark:hover:text-neutral-200'
                }`}
                id="tab_auth_register"
              >
                <UserPlus size={13} />
                <span>{isRtl ? 'حساب جديد' : 'Sign Up'}</span>
              </button>
            </div>

            {authError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-250 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle size={14} className="shrink-0" />
                <span className="font-bold">{authError}</span>
              </div>
            )}

            {authTab === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-3">
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'البريد الإلكتروني' : 'Email Address'}</label>
                  <input
                    type="email"
                    required
                    placeholder="example@alfi.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full text-xs p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/30 dark:bg-neutral-950/30 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-850 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'كلمة المرور' : 'Password'}</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full text-xs p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/30 dark:bg-neutral-950/30 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-850 font-mono"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full bg-emerald-800 hover:bg-emerald-900 text-white font-black py-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 active:scale-95 shadow"
                >
                  {authLoading ? '...' : (isRtl ? 'تسجيل الدخول 🔑' : 'Sign In 🔑')}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3">
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'الاسم الكامل' : 'Full Name'}</label>
                  <input
                    type="text"
                    required
                    placeholder="أحمد الألفي"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full text-xs p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/30 dark:bg-neutral-950/30 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-850"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'رقم الجوال' : 'Phone Number'}</label>
                  <input
                    type="tel"
                    required
                    placeholder="05XXXXXXXX"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full text-xs p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/30 dark:bg-neutral-950/30 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-850 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'البريد الإلكتروني' : 'Email Address'}</label>
                  <input
                    type="email"
                    required
                    placeholder="example@alfi.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full text-xs p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/30 dark:bg-neutral-950/30 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-850 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'كلمة المرور' : 'Password'}</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full text-xs p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/30 dark:bg-neutral-950/30 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-850 font-mono"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full bg-emerald-800 hover:bg-emerald-900 text-white font-black py-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 active:scale-95 shadow"
                >
                  {authLoading ? '...' : (isRtl ? 'إنشاء حساب جديد ✨' : 'Create Account ✨')}
                </button>
              </form>
            )}
          </div>
        ) : (
          
          /* ==================== LOGGED IN USER PROFILE ==================== */
          <div className="space-y-4">
            <div className="bg-white dark:bg-neutral-900 p-4 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[10px] text-neutral-400 font-bold">{isRtl ? 'مرحباً بك' : 'Welcome back'},</p>
                <h3 className="text-xs font-black text-neutral-800 dark:text-white mt-0.5">
                  {name || currentUser.email}
                </h3>
                <p className="text-[9px] text-emerald-800 dark:text-emerald-400 font-bold font-mono">
                  {currentUser.email}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all active:scale-90"
                title="Log Out"
                id="logout_btn"
              >
                <LogOut size={14} />
              </button>
            </div>

            <div className="bg-white dark:bg-neutral-900 p-4 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-sm">
              <h3 className="text-xs font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-4">
                {t.editProfile}
              </h3>

              <form onSubmit={handleSave} className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold text-neutral-500 mb-1">{t.nameLabel}</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-900/50 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-neutral-500 mb-1">{t.phoneLabel}</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-900/50 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-800 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-neutral-500 mb-1">{t.cityLabel}</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-900/50 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-neutral-500 mb-1">{t.deliveryAddress}</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-900/50 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-800"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-800 dark:bg-emerald-600 hover:bg-emerald-900 dark:hover:bg-emerald-500 text-white font-bold py-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 active:scale-95 shadow-sm"
                  id="profile_save_btn"
                >
                  {isSaved ? (
                    <>
                      <CheckCircle2 size={14} />
                      <span>{isRtl ? 'تم الحفظ في السحابة بنجاح!' : 'Saved to Cloud Successfully!'}</span>
                    </>
                  ) : (
                    <span>{t.saveProfile}</span>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ==================== WHATSAPP CUSTOMER SUPPORT ROW ==================== */}
        <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/50 p-4 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center">
              <HelpCircle size={16} />
            </div>
            <div>
              <h4 className="text-xs font-black text-neutral-800 dark:text-white">
                {isRtl ? 'الدعم الفني وخدمة العملاء' : 'Customer Service & Help'}
              </h4>
              <p className="text-[10px] text-neutral-400 mt-0.5">
                {isRtl ? 'راسلنا مباشرة عبر واتساب لحل أي مشكلة' : 'Chat directly with us via WhatsApp'}
              </p>
            </div>
          </div>
          <button
            onClick={handleWhatsAppHelp}
            className="bg-[#25D366] hover:bg-[#1ebd54] text-white font-black py-2 px-4 rounded-xl text-[10px] transition-all flex items-center gap-1 active:scale-95 shadow"
          >
            <span>WhatsApp</span>
          </button>
        </div>

        {/* Dynamic configuration toggles (Language and Theme) */}
        <div className="bg-white dark:bg-neutral-900 p-4 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
            {isRtl ? 'تفضيلات التطبيق' : 'App Preferences'}
          </h3>

          {/* Language Toggle Selector */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Globe size={16} className="text-emerald-800 dark:text-emerald-400" />
              <span className="text-xs font-bold text-neutral-850 dark:text-neutral-200">
                {t.languageLabel}
              </span>
            </div>
            <div className="flex gap-1 bg-neutral-100 dark:bg-neutral-950 p-1 rounded-xl">
              <button
                onClick={() => onLanguageToggle('ar')}
                className={`py-1.5 px-3 rounded-lg text-[10px] font-black transition-all ${
                  language === 'ar'
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
                id="lang_toggle_ar"
              >
                عربي
              </button>
              <button
                onClick={() => onLanguageToggle('en')}
                className={`py-1.5 px-3 rounded-lg text-[10px] font-black transition-all ${
                  language === 'en'
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
                id="lang_toggle_en"
              >
                English
              </button>
            </div>
          </div>

          <div className="h-[1px] bg-neutral-100 dark:bg-neutral-800"></div>

          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {theme === 'dark' ? (
                <Moon size={16} className="text-emerald-400" />
              ) : (
                <Sun size={16} className="text-emerald-800" />
              )}
              <span className="text-xs font-bold text-neutral-850 dark:text-neutral-200">
                {t.themeLabel}
              </span>
            </div>
            <button
              onClick={() => onThemeToggle(theme === 'light' ? 'dark' : 'light')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                theme === 'dark' ? 'bg-emerald-600' : 'bg-neutral-300'
              }`}
              id="theme_toggle_switch"
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  theme === 'dark'
                    ? isRtl
                      ? '-translate-x-5'
                      : 'translate-x-5'
                    : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* ==================== PERSISTENT ORDER HISTORY LIST ==================== */}
        {currentUser && (
          <div className="bg-white dark:bg-neutral-900 p-4 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-sm">
            <h3 className="text-xs font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-3">
              {t.orderHistory}
            </h3>

            {pastOrders.length === 0 ? (
              <p className="text-[10px] text-neutral-400 font-bold text-center py-6">
                {t.noOrdersYet}
              </p>
            ) : (
              <div className="space-y-3.5">
                {pastOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-3 bg-neutral-50 dark:bg-neutral-950/50 rounded-xl border border-neutral-100/50 dark:border-neutral-850 space-y-2"
                    id={`past_order_${order.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-neutral-500 font-bold">
                        #{order.id}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        order.status === 'placed' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400' :
                        order.status === 'preparing' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400' :
                        order.status === 'delivering' ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-400' :
                        'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
                      }`}>
                        {order.status === 'placed' ? (isRtl ? 'قيد الانتظار' : 'Pending') :
                         order.status === 'preparing' ? (isRtl ? 'جاري التحضير' : 'Preparing') :
                         order.status === 'delivering' ? (isRtl ? 'خارج للتوصيل' : 'Delivering') :
                         (isRtl ? 'تم التوصيل' : 'Delivered')}
                      </span>
                    </div>
                    <div className="text-xs">
                      <div className="font-bold text-neutral-800 dark:text-neutral-200">
                        {order.items.map(item => isRtl ? item.menuItem.nameAr : item.menuItem.nameEn).join(' ، ')}
                      </div>
                      <p className="text-[9px] text-neutral-500 mt-1">
                        {order.timestamp}
                      </p>
                    </div>
                    <div className="flex justify-between items-center pt-1.5 border-t border-neutral-100 dark:border-neutral-800 text-[11px]">
                      <span className="text-neutral-500">{t.total}</span>
                      <span className="font-black text-neutral-900 dark:text-white">
                        {order.total.toFixed(2)} {isRtl ? 'ر.س' : 'SAR'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
