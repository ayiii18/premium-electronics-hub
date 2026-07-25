import React from 'react';
import { useApp } from '../../context/AppContext';
import Homepage from './Homepage';
import Catalog from './Catalog';
import ProductDetail from './ProductDetail';
import CartDrawer from './CartDrawer';
import UserProfile from './UserProfile';
import { Twitter, Instagram, Linkedin, Lock } from 'lucide-react';

const StorefrontLayout = () => {
  const { storefrontTab, setActiveView } = useApp();

  return (
    <div className="min-h-screen bg-premium-bg flex flex-col">
      <main className="flex-grow py-8">
        {storefrontTab === 'home' && <Homepage />}
        {storefrontTab === 'catalog' && <Catalog />}
        {storefrontTab === 'detail' && <ProductDetail />}
        {storefrontTab === 'account' && <UserProfile />}
      </main>
      
      <footer className="bg-premium-card border-t border-premium-border py-12 mt-auto">
        <div className="container flex flex-col md:flex-row justify-between items-center gap-6 text-sm text-premium-muted">
          <div className="flex items-center gap-2">
            <span className="font-serif tracking-widest font-semibold text-gradient text-lg ml-2">SILVER</span>
            © 2026 سيلفر للأجهزة الإلكترونية الفاخرة. جميع الحقوق محفوظة.
          </div>
          
          {/* Social Media */}
          <div className="flex items-center gap-5">
            <a href="#" className="w-10 h-10 rounded-full flex items-center justify-center bg-premium-bg border border-premium-border/50 hover:bg-premium-card hover:text-premium-accent hover:scale-110 hover:shadow-lg transition-all duration-300">
              <Twitter size={18} />
            </a>
            <a href="#" className="w-10 h-10 rounded-full flex items-center justify-center bg-premium-bg border border-premium-border/50 hover:bg-premium-card hover:text-pink-500 hover:scale-110 hover:shadow-lg transition-all duration-300">
              <Instagram size={18} />
            </a>
            <a href="#" className="w-10 h-10 rounded-full flex items-center justify-center bg-premium-bg border border-premium-border/50 hover:bg-premium-card hover:text-blue-600 hover:scale-110 hover:shadow-lg transition-all duration-300">
              <Linkedin size={18} />
            </a>
          </div>

          <div className="flex gap-6 items-center">
            <a href="#" className="hover:text-premium-text transition-all-smooth">سياسة الخصوصية</a>
            <a href="#" className="hover:text-premium-text transition-all-smooth">شروط الخدمة</a>
            <a href="#" className="hover:text-premium-text transition-all-smooth">سياسات الضمان</a>
          </div>
        </div>
      </footer>

      {/* Slide-over cart */}
      <CartDrawer />
    </div>
  );
};

export default StorefrontLayout;
