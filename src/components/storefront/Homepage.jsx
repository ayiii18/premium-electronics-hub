import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ChevronRight, ArrowUpRight, Percent, Award, Sparkles, ShoppingBag, Heart } from 'lucide-react';

const Homepage = () => {
  const { 
    products, 
    setStorefrontTab, 
    setSelectedProductId, 
    setCatalogCategory,
    addToCart,
    wishlist,
    toggleWishlist
  } = useApp();

  // Hero slideshow state
  const heroSlides = [
    {
      id: "phone-1",
      tag: "جوال رائد",
      title: "ايفون 15 برو ماكس",
      desc: "تصميم من التيتانيوم. شريحة A17 Pro الثورية. معيار الأداء الفائق.",
      price: "$1,199",
      image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=800&auto=format&fit=crop"
    },
    {
      id: "laptop-1",
      tag: "قوة معمارية",
      title: "ماك بوك برو 16 بوصة M3 Max",
      desc: "قوة مطلقة للمبدعين. ذاكرة موحدة تصل إلى 128 جيجابايت. شاشة Liquid Retina XDR مذهلة.",
      price: "$3,499",
      image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=800&auto=format&fit=crop"
    }
  ];

  const [activeSlide, setActiveSlide] = useState(0);

  // Filter trending (high rating) & deals (has originalPrice/discount)
  const trendingProducts = products.slice(0, 4);
  const dealProducts = products.filter(p => p.originalPrice).slice(0, 3);

  const handleProductClick = (id) => {
    setSelectedProductId(id);
    setStorefrontTab('detail');
  };

  const handleCategoryClick = (category) => {
    setCatalogCategory(category);
    setStorefrontTab('catalog');
  };

  return (
    <div className="container space-y-16">
      {/* Sleek Modern Hero Section */}
      <section className="premium-card relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800 text-white border-none shadow-2xl">
        {/* Abstract Glow Effects */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-premium-accent rounded-full dark:invert-0 filter blur-[120px] opacity-60 animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-premium-gradientEnd rounded-full dark:invert-0 filter blur-[120px] opacity-40"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 min-h-[500px] relative z-10">
          {/* Hero Details */}
          <div className="p-8 md:p-16 md:col-span-6 flex flex-col justify-center space-y-8 animate-fade-in">
            <span className="text-[10px] font-bold tracking-[0.25em] text-premium-accent uppercase flex items-center gap-1.5">
              <Sparkles size={12} className="text-white" />
              <span className="text-white">{heroSlides[activeSlide].tag}</span>
            </span>
            <h1 className="font-serif text-4xl md:text-6xl font-semibold text-white leading-tight">
              {heroSlides[activeSlide].title}
            </h1>
            <p className="text-slate-300 text-sm md:text-lg max-w-md font-light leading-relaxed">
              {heroSlides[activeSlide].desc}
            </p>
            <div className="pt-2 flex items-center gap-6">
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 font-medium">يبدأ من</span>
                <span className="text-2xl font-bold text-white">
                  {heroSlides[activeSlide].price}
                </span>
              </div>
              <button
                onClick={() => handleProductClick(heroSlides[activeSlide].id)}
                className="premium-btn premium-btn-primary py-2.5 px-6 shadow-xl"
              >
                اكتشف الآن
                <ArrowUpRight size={18} />
              </button>
            </div>
            
            {/* Slider Dots */}
            <div className="flex gap-3 pt-8">
              {heroSlides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    activeSlide === idx ? 'w-10 bg-premium-card' : 'w-3 bg-premium-card/30 hover:bg-premium-card/50'
                  }`}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Hero Image */}
          <div className="md:col-span-6 relative flex items-center justify-center p-8 bg-black/20 backdrop-blur-sm border-t md:border-t-0 md:border-l border-white/10">
            <div className="relative w-full aspect-square md:aspect-[4/3] flex items-center justify-center animate-slide-up">
              <img 
                src={heroSlides[activeSlide].image} 
                alt={heroSlides[activeSlide].title}
                className="absolute inset-0 w-full h-full object-contain filter drop-shadow-2xl transition-all duration-700 ease-out p-4" 
              />
            </div>
          </div>
        </div>
      </section>

      {/* Top Category Navigation Grid */}
      <section className="space-y-6">
        <div className="flex justify-between items-end border-b border-premium-border pb-4">
          <div>
            <span className="text-[10px] font-bold tracking-widest text-premium-muted uppercase">الفئات</span>
            <h2 className="text-xl font-normal text-premium-text">تصفح المنتجات المميزة</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Phones */}
          <div 
            onClick={() => handleCategoryClick('phones')}
            className="group cursor-pointer bg-premium-card border border-premium-border rounded-lg p-6 flex justify-between items-center hover:border-premium-accent transition-all-smooth"
          >
            <div className="space-y-1">
              <p className="text-[10px] font-bold tracking-wider text-premium-muted uppercase">📱 الجوالات الذكية</p>
              <h3 className="text-lg font-medium text-premium-text">الجوالات</h3>
              <p className="text-xs text-premium-muted">أجهزة رائدة iOS & Android</p>
            </div>
            <div className="w-10 h-10 rounded-full border border-premium-border group-hover:border-premium-accent flex items-center justify-center text-premium-muted group-hover:text-premium-text transition-all-smooth bg-premium-bg">
              <ChevronRight size={18} />
            </div>
          </div>

          {/* Laptops */}
          <div 
            onClick={() => handleCategoryClick('laptops')}
            className="group cursor-pointer bg-premium-card border border-premium-border rounded-lg p-6 flex justify-between items-center hover:border-premium-accent transition-all-smooth"
          >
            <div className="space-y-1">
              <p className="text-[10px] font-bold tracking-wider text-premium-muted uppercase">💻 اللابتوبات</p>
              <h3 className="text-lg font-medium text-premium-text">اللابتوبات</h3>
              <p className="text-xs text-premium-muted">وحوش الحوسبة والألعاب</p>
            </div>
            <div className="w-10 h-10 rounded-full border border-premium-border group-hover:border-premium-accent flex items-center justify-center text-premium-muted group-hover:text-premium-text transition-all-smooth bg-premium-bg">
              <ChevronRight size={18} />
            </div>
          </div>

          {/* Video Games */}
          <div 
            onClick={() => handleCategoryClick('gaming')}
            className="group cursor-pointer bg-premium-card border border-premium-border rounded-lg p-6 flex justify-between items-center hover:border-premium-accent transition-all-smooth"
          >
            <div className="space-y-1">
              <p className="text-[10px] font-bold tracking-wider text-premium-muted uppercase">🎮 ألعاب الفيديو</p>
              <h3 className="text-lg font-medium text-premium-text">ألعاب الفيديو</h3>
              <p className="text-xs text-premium-muted">أجهزة, إكسسوارات & ألعاب</p>
            </div>
            <div className="w-10 h-10 rounded-full border border-premium-border group-hover:border-premium-accent flex items-center justify-center text-premium-muted group-hover:text-premium-text transition-all-smooth bg-premium-bg">
              <ChevronRight size={18} />
            </div>
          </div>
        </div>
      </section>

      {/* Trending Products Section */}
      <section className="space-y-6">
        <div className="flex justify-between items-end border-b border-premium-border pb-4">
          <div>
            <span className="text-[10px] font-bold tracking-widest text-premium-muted uppercase">المنتجات الرائجة</span>
            <h2 className="text-xl font-normal text-premium-text">المنتجات الرائجة</h2>
          </div>
          <button 
            onClick={() => { setCatalogCategory('all'); setStorefrontTab('catalog'); }}
            className="text-xs font-semibold text-premium-muted hover:text-premium-text flex items-center gap-1 transition-all-smooth"
          >
            عرض التشكيلة الكاملة
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {trendingProducts.map((product) => (
            <div 
              key={product.id}
              onClick={() => handleProductClick(product.id)}
              className="premium-card group cursor-pointer p-4 flex flex-col justify-between"
            >
              <div>
                <div className="w-full aspect-square bg-premium-bg rounded-lg overflow-hidden mb-4 border border-premium-border/50 p-6 flex items-center justify-center relative group-hover:bg-premium-card transition-colors duration-300">
                  {product.discount && (
                    <span className="absolute top-3 right-3 text-[10px] font-bold bg-premium-accent text-white px-2.5 py-1 rounded-md flex items-center gap-1 shadow-sm z-10">
                      <Percent size={10} />
                      خصم {product.discount}%
                    </span>
                  )}
                  <button 
                    onClick={(e) => { e.stopPropagation(); toggleWishlist(product.id); }}
                    className="absolute top-3 left-3 p-1.5 rounded-full bg-premium-card/80 hover:bg-premium-card text-premium-muted hover:text-red-500 shadow-sm transition-all z-10"
                  >
                    <Heart size={14} className={wishlist.includes(product.id) ? "fill-red-500 text-red-500" : ""} />
                  </button>
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-full object-contain dark:invert-0 transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] tracking-wider text-premium-muted uppercase font-bold">
                    <span>{product.brand}</span>
                    <span>⭐ {product.rating}</span>
                  </div>
                  <h3 className="text-sm font-medium text-premium-text truncate">{product.name}</h3>
                </div>
              </div>
              
              <div className="pt-4 flex justify-between items-end">
                <div className="flex flex-col gap-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-semibold text-premium-text">${product.price}</span>
                    {product.originalPrice && (
                      <span className="text-xs text-premium-muted line-through">${product.originalPrice}</span>
                    )}
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(product, 1, {}, { extendedWarranty: false, accidentalProtection: false });
                  }}
                  className="w-8 h-8 rounded bg-premium-bg border border-premium-border flex items-center justify-center text-premium-muted hover:bg-premium-text hover:text-white transition-all-smooth"
                  title="أضف للسلة"
                >
                  <ShoppingBag size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Hot Deals & Offers Grid */}
      <section className="space-y-6">
        <div className="flex justify-between items-end border-b border-premium-border pb-4">
          <div>
            <span className="text-[10px] font-bold tracking-widest text-premium-muted uppercase">العروض</span>
            <h2 className="text-xl font-normal text-premium-text">عروض حصرية</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {dealProducts.map((product) => (
            <div
              key={product.id}
              onClick={() => handleProductClick(product.id)}
              className="premium-card group cursor-pointer p-6 flex flex-col md:flex-row gap-6 items-center"
            >
              <div className="w-32 h-32 md:w-40 md:h-40 bg-premium-bg rounded-lg overflow-hidden flex-shrink-0 border border-premium-border/50 p-4 flex items-center justify-center relative group-hover:bg-premium-card transition-colors duration-300">
                <span className="absolute top-2 right-2 text-[9px] font-bold bg-slate-800 text-white px-2 py-1 rounded shadow-sm z-10">
                  عرض
                </span>
                <button 
                  onClick={(e) => { e.stopPropagation(); toggleWishlist(product.id); }}
                  className="absolute top-2 left-2 p-1.5 rounded-full bg-premium-card/80 hover:bg-premium-card text-premium-muted hover:text-red-500 shadow-sm transition-all z-10"
                >
                  <Heart size={14} className={wishlist.includes(product.id) ? "fill-red-500 text-red-500" : ""} />
                </button>
                <img 
                  src={product.image} 
                  alt={product.name} 
                  className="w-full h-full object-contain dark:invert-0 transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <div className="flex-grow space-y-3">
                <div>
                  <span className="text-[9px] font-bold tracking-wider text-premium-muted uppercase">{product.brand}</span>
                  <h3 className="text-base font-medium text-premium-text leading-tight">{product.name}</h3>
                </div>
                <div className="pt-3 flex justify-between items-end">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-premium-muted line-through">${product.originalPrice}</span>
                    <span className="text-lg font-bold text-premium-text">${product.price}</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(product, 1, {}, { extendedWarranty: false, accidentalProtection: false });
                    }}
                    className="w-8 h-8 rounded bg-premium-bg border border-premium-border flex items-center justify-center text-premium-muted hover:bg-premium-text hover:text-white transition-all-smooth"
                    title="أضف للسلة"
                  >
                    <ShoppingBag size={14} />
                  </button>
                </div>
                <p className="text-xs text-premium-muted line-clamp-2 leading-relaxed">
                  {product.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Homepage;
