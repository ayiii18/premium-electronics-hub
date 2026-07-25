import React, { useState } from 'react';
import { X, Mail, Lock, User, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useApp } from '../context/AppContext';

const AuthModal = () => {
  const { authModalOpen, setAuthModalOpen, addToast } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: ''
  });

  if (!authModalOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsLoading(true);

    // التحقق من البيانات (Validation)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email || !emailRegex.test(formData.email)) {
      setFormError('يرجى إدخال بريد إلكتروني صحيح (مثال: name@example.com).');
      setIsLoading(false);
      return;
    }
    if (!formData.password || formData.password.length < 6) {
      setFormError('كلمة المرور يجب أن تحتوي على 6 خانات على الأقل.');
      setIsLoading(false);
      return;
    }
    if (!isLogin && (!formData.fullName || formData.fullName.trim() === '')) {
      setFormError('يرجى إدخال الاسم الكامل.');
      setIsLoading(false);
      return;
    }

    try {
      if (isLogin) {
        // Login
        const { error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });
        if (error) throw error;
        addToast("تم تسجيل الدخول بنجاح", "success");
        setAuthModalOpen(false);
      } else {
        // Sign up
        const { data, error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              full_name: formData.fullName,
            }
          }
        });
        if (error) throw error;

        if (data?.session) {
          addToast("تم إنشاء الحساب وتسجيل الدخول بنجاح!", "success");
          setAuthModalOpen(false);
        } else {
          addToast("تم إنشاء الحساب بنجاح! يرجى تأكيد بريدك الإلكتروني لتتمكن من تسجيل الدخول.", "success");
          setIsLogin(true); // Switch to login view
        }
      }
    } catch (err) {
      let errorMsg = err.message || "حدث خطأ في المصادقة";
      const msgLower = errorMsg.toLowerCase();
      if (msgLower.includes("invalid login credentials") || msgLower.includes("invalid credentials")) {
        errorMsg = "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
      } else if (msgLower.includes("already registered") || msgLower.includes("user_already_exists") || msgLower.includes("already exists")) {
        errorMsg = "هذا البريد الإلكتروني مسجل بالفعل بمستخدم آخر.";
      } else if (msgLower.includes("rate limit") || msgLower.includes("too many requests")) {
        errorMsg = "لقد تجاوزت الحد المسموح به للمحاولات. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.";
      } else if (msgLower.includes("password should be")) {
        errorMsg = "يجب أن تكون كلمة المرور مكونة من 6 خانات أو أكثر.";
      } else if (msgLower.includes("email address not confirmed")) {
        errorMsg = "لم يتم تفعيل هذا البريد الإلكتروني بعد. يرجى تفعيله من صندوق الوارد الخاص بك.";
      } else if (msgLower.includes("failed to fetch") || msgLower.includes("fetch failed") || msgLower.includes("network error") || msgLower.includes("getaddrinfo")) {
        errorMsg = "تعذر الاتصال بقاعدة البيانات (فشل الاتصال بالخادم). قد يكون مشروع Supabase متوقفاً مؤقتاً أو هناك مشكلة في الشبكة.";
      }
      setFormError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-premium-text">
      <div className="bg-premium-card border border-premium-border w-full max-w-md rounded-2xl shadow-2xl overflow-hidden relative">
        <button 
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-4 left-4 p-2 text-premium-text/60 hover:text-premium-text hover:bg-slate-800 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-8">
          <h2 className="text-2xl font-bold text-center mb-2">
            {isLogin ? "تسجيل الدخول" : "إنشاء حساب جديد"}
          </h2>
          <p className="text-premium-text/60 text-center mb-6">
            {isLogin ? "مرحباً بعودتك إلى متجرنا" : "انضم إلينا للحصول على أفضل العروض"}
          </p>

          {formError && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm p-3 rounded-lg mb-6 text-center font-medium">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium mb-1.5">الاسم الكامل</label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-premium-text/50">
                    <User className="w-5 h-5" />
                  </div>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required={!isLogin}
                    className="w-full bg-premium-bg text-premium-text border border-premium-border rounded-xl py-3 pr-10 pl-4 focus:ring-2 focus:ring-premium-accent focus:border-transparent outline-none transition-all"
                    placeholder="أحمد محمد"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1.5">البريد الإلكتروني</label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-premium-text/50">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full bg-premium-bg text-premium-text border border-premium-border rounded-xl py-3 pr-10 pl-4 focus:ring-2 focus:ring-premium-accent focus:border-transparent outline-none transition-all text-left"
                  placeholder="name@example.com"
                  dir="ltr"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">كلمة المرور</label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-premium-text/50">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                  className="w-full bg-premium-bg text-premium-text border border-premium-border rounded-xl py-3 pr-10 pl-4 focus:ring-2 focus:ring-premium-accent focus:border-transparent outline-none transition-all text-left"
                  placeholder="••••••••"
                  dir="ltr"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-premium-accent hover:bg-premium-accent/90 text-white font-medium py-3 rounded-xl transition-colors flex items-center justify-center gap-2 mt-6 disabled:opacity-70"
            >
              {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
              {isLogin ? "دخول" : "إنشاء حساب"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm">
            <span className="text-premium-text/60">
              {isLogin ? "ليس لديك حساب؟" : "لديك حساب بالفعل؟"}
            </span>
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="mr-2 text-premium-accent hover:underline font-medium"
            >
              {isLogin ? "سجل الآن" : "سجل الدخول"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
