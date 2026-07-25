import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { LayoutDashboard, PackageSearch, CreditCard, Truck, Settings, ShieldAlert } from 'lucide-react';
import Insights from './Insights';
import InventoryManager from './InventoryManager';
import OrdersHub from './OrdersHub';
import Logistics from './Logistics';

const AdminLayout = () => {
  const { adminModule, setAdminModule, userProfile, setActiveView, setStorefrontTab, fetchProfile } = useApp();

  useEffect(() => {
    if (fetchProfile) {
      fetchProfile();
    }
  }, []);

  // Admin protection
  if (!userProfile || userProfile.role !== 'admin') {
    return (
      <div className="min-h-screen bg-premium-bg flex flex-col items-center justify-center p-4 animate-fade-in text-premium-text">
        <div className="bg-premium-card border border-premium-border p-8 rounded-2xl max-w-md w-full text-center shadow-xl">
          <ShieldAlert className="w-16 h-16 mx-auto text-red-500 mb-4" />
          <h2 className="text-2xl font-bold mb-2">غير مصرح لك بالدخول</h2>
          <p className="text-premium-text/60 mb-6">يجب أن تملك صلاحيات مدير النظام (Admin) للوصول إلى لوحة التحكم.</p>
          <button 
            onClick={() => { setActiveView('storefront'); setStorefrontTab('home'); }}
            className="w-full bg-premium-accent hover:bg-premium-accent/90 text-white py-3 rounded-xl transition-colors font-medium"
          >
            العودة للرئيسية
          </button>
        </div>
      </div>
    );
  }

  const navigation = [
    { id: 'insights', name: 'نظرة عامة (التحليلات)', icon: LayoutDashboard },
    { id: 'inventory', name: 'إدارة المخزون', icon: PackageSearch },
    { id: 'orders', name: 'مركز الطلبات والمدفوعات', icon: CreditCard },
    { id: 'logistics', name: 'الخدمات اللوجستية والتوصيل', icon: Truck },
  ];

  return (
    <div className="min-h-screen bg-premium-bg flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-premium-card border-b md:border-b-0 md:border-r border-premium-border flex flex-col justify-between p-6">
        <div className="space-y-8">
          {/* Admin Title */}
          <div>
            <span className="text-[9px] font-bold tracking-widest text-premium-muted uppercase block mb-2">لوحة التحكم</span>
            <div className="flex items-center gap-2">
              <img 
                src="/logo.png" 
                alt="Teco Logo" 
                className="h-8 w-auto object-contain"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.style.display = 'none';
                  document.getElementById('teco-admin-fallback').style.display = 'flex';
                }}
              />
              <div 
                id="teco-admin-fallback"
                className="hidden w-8 h-8 rounded-full bg-gradient-to-br from-emerald-600 to-teal-400 items-center justify-center font-bold text-white text-sm shadow-md"
              >
                T
              </div>
              <h2 className="font-serif text-xl font-bold tracking-wider text-premium-text">
                Teco
              </h2>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = adminModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setAdminModule(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-xs font-semibold tracking-wide transition-all-smooth border ${
                    isActive 
                      ? 'bg-premium-accent border-premium-accent text-white shadow-sm' 
                      : 'bg-transparent border-transparent text-premium-text hover:bg-premium-bg hover:border-premium-border'
                  }`}
                >
                  <Icon size={16} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Admin Node Info */}
        <div className="mt-8 pt-6 border-t border-premium-border space-y-2">
          <div className="flex items-center justify-between text-[10px] text-premium-muted">
            <span>البيئة:</span>
            <span className="font-semibold text-premium-text">PROD_MOCK</span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-premium-muted">
            <span>عقدة الخادم:</span>
            <span className="font-semibold text-premium-text">node-sa-1</span>
          </div>
        </div>
      </aside>

      {/* Main dashboard content area */}
      <main className="flex-grow p-6 md:p-10 space-y-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {adminModule === 'insights' && <Insights />}
        {adminModule === 'inventory' && <InventoryManager />}
        {adminModule === 'orders' && <OrdersHub />}
        {adminModule === 'logistics' && <Logistics />}
      </main>
    </div>
  );
};

export default AdminLayout;
