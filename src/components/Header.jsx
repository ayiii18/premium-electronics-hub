import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShoppingBag, ShieldCheck, User, Moon, Sun, Heart, Search } from 'lucide-react';

const Header = () => {
  const { 
    activeView, 
    setActiveView, 
    cart, 
    setCartOpen, 
    storefrontTab, 
    setStorefrontTab,
    isDarkMode,
    setIsDarkMode,
    wishlist,
    setCatalogCategory,
    searchQuery,
    setSearchQuery,
    user,
    userProfile,
    setAuthModalOpen
  } = useApp();

  const [searchOpen, setSearchOpen] = useState(false);

  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="glass sticky top-0 z-50 border-b-0 border-premium-border/50">
      <div className="container h-16 flex items-center justify-between">
        {/* Logo / Brand name */}
        <div 
          onClick={() => { setActiveView('storefront'); setStorefrontTab('home'); }} 
          className="cursor-pointer flex items-center gap-3 group"
        >
          <img 
            src="/logo.png" 
            alt="Teco" 
            className="h-10 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.onerror = null;
              e.target.style.display = 'none';
              document.getElementById('teco-fallback-logo').style.display = 'flex';
            }}
          />
          <div 
            id="teco-fallback-logo"
            className="hidden w-10 h-10 rounded-full bg-gradient-to-br from-emerald-600 to-teal-400 items-center justify-center font-bold text-white text-lg shadow-md group-hover:scale-105 transition-transform duration-300"
          >
            T
          </div>
          <span className="font-serif text-2xl font-bold tracking-wider text-premium-text">
            Teco
          </span>
        </div>

        {/* Storefront Nav Options */}
        {activeView === 'storefront' && (
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide">
            <button 
              onClick={() => setStorefrontTab('home')}
              className={`pb-1 border-b-2 transition-all ${
                storefrontTab === 'home' 
                  ? 'border-premium-accent text-premium-text' 
                  : 'border-transparent text-premium-muted hover:text-premium-text'
              }`}
            >
              الرئيسية
            </button>
            <button 
              onClick={() => setStorefrontTab('catalog')}
              className={`pb-1 border-b-2 transition-all ${
                storefrontTab === 'catalog' 
                  ? 'border-premium-accent text-premium-text' 
                  : 'border-transparent text-premium-muted hover:text-premium-text'
              }`}
            >
              التشكيلة
            </button>
            <button 
              onClick={() => setCartOpen(true)}
              className="pb-1 border-b-2 border-transparent text-premium-muted hover:text-premium-text transition-all"
            >
              السلة
            </button>
            <button 
              onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
              className="pb-1 border-b-2 border-transparent text-premium-muted hover:text-premium-text transition-all"
            >
              التواصل
            </button>
          </nav>
        )}

        {/* View Switchers & Controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 rounded-full hover:bg-premium-bg transition-all-smooth text-premium-muted hover:text-premium-text"
            aria-label="Toggle Dark Mode"
          >
            {isDarkMode ? <Sun size={18} strokeWidth={1.5} /> : <Moon size={18} strokeWidth={1.5} />}
          </button>

          {activeView === 'storefront' && (
            <div className="flex items-center gap-2">
              {/* Search */}
              <div className="relative flex items-center">
                {searchOpen && (
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setCatalogCategory('all');
                        setStorefrontTab('catalog');
                      }
                    }}
                    placeholder="ابحث عن..."
                    className="absolute left-full ml-2 w-48 bg-premium-card border border-premium-border rounded-full py-1.5 px-4 text-xs focus:outline-none focus:border-premium-accent animate-fade-in"
                  />
                )}
                <button
                  onClick={() => setSearchOpen(!searchOpen)}
                  className="p-2 rounded-full hover:bg-premium-bg transition-all-smooth text-premium-muted hover:text-premium-text"
                  aria-label="Search"
                >
                  <Search size={20} strokeWidth={1.5} />
                </button>
              </div>

              {/* Wishlist */}
              <button
                onClick={() => { setCatalogCategory('wishlist'); setStorefrontTab('catalog'); }}
                className="relative p-2 rounded-full hover:bg-premium-bg transition-all-smooth text-premium-muted hover:text-red-500"
                aria-label="Wishlist"
              >
                <Heart size={20} strokeWidth={1.5} className={wishlist.length > 0 ? "text-red-500 fill-red-500" : ""} />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </button>

              {/* Cart */}
              <button
                onClick={() => setCartOpen(true)}
                className="relative p-2 rounded-full hover:bg-premium-bg transition-all-smooth text-premium-text"
                aria-label="Shopping Cart"
              >
                <ShoppingBag size={20} strokeWidth={1.5} />
                {cartItemsCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-premium-accent text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
                    {cartItemsCount}
                  </span>
                )}
              </button>



              {/* Admin Access */}
              {userProfile?.role === 'admin' && (
                <button
                  onClick={() => setActiveView('admin')}
                  className="flex items-center gap-2 px-3 py-1.5 ml-2 bg-premium-accent/10 hover:bg-premium-accent/20 text-premium-accent rounded-full transition-all border border-premium-accent/20 font-medium text-xs tracking-wide"
                  aria-label="Admin Dashboard"
                >
                  <ShieldCheck size={16} strokeWidth={2} />
                  <span>لوحة التحكم</span>
                </button>
              )}

              {/* Account / Auth */}
              <button
                onClick={() => user ? setStorefrontTab('account') : setAuthModalOpen(true)}
                className={`relative p-2 rounded-full hover:bg-premium-bg transition-all-smooth ${user ? 'text-premium-accent' : 'text-premium-muted hover:text-premium-text'}`}
                aria-label="Account"
              >
                <User size={20} strokeWidth={1.5} />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
