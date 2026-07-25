import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Package, User, LogOut, ChevronLeft, MapPin, ShieldCheck } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const UserProfile = () => {
  const { user, userProfile, orders, setStorefrontTab, addToast, setActiveView, fetchProfile } = useApp();

  useEffect(() => {
    if (fetchProfile) {
      fetchProfile();
    }
  }, []);

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      addToast("تم تسجيل الخروج بنجاح", "success");
      setStorefrontTab('home');
    } catch (err) {
      console.error(err);
      addToast("حدث خطأ أثناء تسجيل الخروج: " + (err.message || err), "error");
    }
  };

  if (!user) {
    return (
      <div className="container max-w-4xl mx-auto py-20 text-center animate-fade-in">
        <h2 className="text-2xl font-bold mb-4 text-premium-text">يرجى تسجيل الدخول أولاً</h2>
        <button 
          onClick={() => setStorefrontTab('home')}
          className="bg-premium-card text-premium-text px-6 py-2 rounded-xl hover:bg-slate-800 transition-colors"
        >
          العودة للرئيسية
        </button>
      </div>
    );
  }

  // Filter orders for this user - though RLS handles it, we can just use the global orders state
  const myOrders = orders;

  const getStepText = (step) => {
    const steps = ["قيد المراجعة", "قيد التجهيز / النقل", "في الطريق إليك", "تم التوصيل"];
    return steps[step] || "قيد المعالجة";
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'DELIVERED': return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'VOIDED': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'READY_FOR_SHIPPING': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      default: return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
    }
  };

  return (
    <div className="container max-w-6xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-10">
        <h1 className="text-3xl font-bold font-serif text-premium-text tracking-wide">حسابي</h1>
        <button 
          onClick={handleLogout}
          className="flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors px-4 py-2 bg-red-500/10 rounded-xl"
        >
          <LogOut size={18} />
          تسجيل الخروج
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-premium-card border border-premium-border p-6 rounded-2xl shadow-xl flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center mb-4 border border-premium-border/50">
              <User size={40} className="text-premium-muted" />
            </div>
            <h2 className="text-xl font-bold text-premium-text mb-1">
              {userProfile?.full_name || "العميل الكريم"}
            </h2>
            <p className="text-sm text-premium-text/60 mb-4">{user.email}</p>
            {userProfile?.role === 'admin' && (
              <span className="bg-premium-accent/20 text-premium-accent px-3 py-1 rounded-full text-xs font-bold border border-premium-accent/30">
                مدير النظام
              </span>
            )}
          </div>

          <div className="bg-premium-card border border-premium-border rounded-2xl shadow-xl overflow-hidden flex flex-col">
            {userProfile?.role === 'admin' && (
              <button 
                onClick={() => setActiveView('admin')}
                className="flex items-center gap-3 p-4 text-premium-accent hover:bg-premium-accent/10 border-b border-premium-border w-full text-right transition-colors"
              >
                <ShieldCheck size={20} />
                <span className="font-medium">لوحة تحكم الإدارة</span>
              </button>
            )}
            <button className="flex items-center gap-3 p-4 text-premium-accent bg-slate-800/50 border-l-2 border-premium-accent w-full text-right transition-colors">
              <Package size={20} />
              <span className="font-medium">الطلبات السابقة</span>
            </button>
            <button className="flex items-center gap-3 p-4 text-premium-muted hover:bg-slate-800/30 hover:text-premium-text w-full text-right transition-colors">
              <MapPin size={20} />
              <span className="font-medium">العناوين المحفوظة</span>
            </button>
          </div>
        </div>

        {/* Main Content (Orders) */}
        <div className="lg:col-span-3 space-y-6">
          <h2 className="text-2xl font-bold text-premium-text mb-6">سجل الطلبات</h2>
          
          {myOrders.length === 0 ? (
            <div className="bg-premium-card border border-premium-border p-12 rounded-2xl text-center shadow-xl">
              <Package size={48} className="mx-auto text-premium-muted mb-4 opacity-50" />
              <p className="text-lg text-premium-text/80 mb-6">لا يوجد لديك طلبات سابقة حتى الآن.</p>
              <button 
                onClick={() => setStorefrontTab('catalog')}
                className="bg-premium-accent text-white px-8 py-3 rounded-xl hover:bg-premium-accent/90 transition-colors"
              >
                تصفح المنتجات
              </button>
            </div>
          ) : (
            myOrders.map(order => (
              <div key={order.id} className="bg-premium-card border border-premium-border rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-premium-border/50 mb-6">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-mono text-sm text-premium-text/50">#{order.id.slice(0,8)}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(order.status)}`}>
                        {order.status === 'DELIVERED' ? 'مكتمل' : order.status === 'VOIDED' ? 'ملغي' : order.status === 'READY_FOR_SHIPPING' ? 'جاهز للشحن' : 'قيد المراجعة'}
                      </span>
                    </div>
                    <p className="text-sm text-premium-text/70">{order.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-premium-text/50 mb-1">الإجمالي</p>
                    <p className="text-xl font-bold text-premium-text">${order.total.toFixed(2)}</p>
                  </div>
                </div>

                {/* Progress Bar for active orders */}
                {order.status !== 'VOIDED' && order.status !== 'DELIVERED' && (
                  <div className="mb-8">
                    <div className="flex justify-between text-xs text-premium-text/70 mb-2 px-1">
                      <span>مراجعة</span>
                      <span>تجهيز</span>
                      <span>شحن</span>
                      <span>توصيل</span>
                    </div>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-premium-accent transition-all duration-1000" 
                        style={{ width: `${(order.shippingStep / 3) * 100}%` }}
                      ></div>
                    </div>
                    <p className="text-center text-xs mt-3 text-premium-accent font-medium">{getStepText(order.shippingStep)}</p>
                  </div>
                )}

                <div className="space-y-4">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex justify-between items-center bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                      <div>
                        <p className="font-medium text-premium-text mb-1">{item.name}</p>
                        <p className="text-xs text-premium-text/50 dir-ltr text-left">{item.specs}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">${item.price}</p>
                        <p className="text-xs text-premium-text/50">الكمية: {item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
