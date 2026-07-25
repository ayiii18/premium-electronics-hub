import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { SlidersHorizontal, ArrowUpDown, Smartphone, Laptop, Gamepad2, Layers, ShoppingBag, Heart } from 'lucide-react';

const Catalog = () => {
  const { 
    products, 
    catalogCategory, 
    setCatalogCategory, 
    setSelectedProductId, 
    setStorefrontTab,
    addToCart,
    wishlist,
    toggleWishlist,
    searchQuery
  } = useApp();

  // Local Filter States
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [maxPrice, setMaxPrice] = useState(4000);
  const [selectedRam, setSelectedRam] = useState('All');
  const [selectedStorage, setSelectedStorage] = useState('All');
  
  // Game-specific filter states
  const [selectedPlatform, setSelectedPlatform] = useState('All');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [selectedYear, setSelectedYear] = useState('All');

  // Sort State
  const [sortBy, setSortBy] = useState('featured'); // 'featured' | 'price-low' | 'price-high' | 'rating'

  // Reset filters when category changes
  const handleCategoryChange = (cat) => {
    setCatalogCategory(cat);
    setSelectedBrand('All');
    setMaxPrice(4000);
    setSelectedRam('All');
    setSelectedStorage('All');
    setSelectedPlatform('All');
    setSelectedGenre('All');
    setSelectedYear('All');
  };

  // Get available filter values dynamically based on products in the current category
  const filterOptions = useMemo(() => {
    const currentCategoryProducts = products.filter(
      p => catalogCategory === 'all' || p.category === catalogCategory
    );

    const brands = ['All', ...new Set(currentCategoryProducts.map(p => p.brand))];
    const prices = currentCategoryProducts.map(p => p.price);
    const minPrice = prices.length ? Math.min(...prices) : 0;
    const maxPriceVal = prices.length ? Math.max(...prices) : 4000;

    // Spec filters
    let rams = ['All'];
    let storages = ['All'];
    let platforms = ['All'];
    let genres = ['All'];
    let years = ['All'];

    currentCategoryProducts.forEach(p => {
      if (p.specs) {
        if (p.specs['RAM Options']) {
          p.specs['RAM Options'].forEach(r => { if (!rams.includes(r)) rams.push(r); });
        }
        if (p.specs['Storage Options']) {
          p.specs['Storage Options'].forEach(s => { if (!storages.includes(s)) storages.push(s); });
        }
        if (p.specs['Platform']) {
          // Can be string like "PS5" or list
          const platStr = p.specs['Platform'];
          platStr.split(',').map(pl => pl.trim()).forEach(pl => {
            if (!platforms.includes(pl)) platforms.push(pl);
          });
        }
        if (p.specs['Genre']) {
          if (!genres.includes(p.specs['Genre'])) genres.push(p.specs['Genre']);
        }
        if (p.specs['Release Year']) {
          if (!years.includes(p.specs['Release Year'])) years.push(p.specs['Release Year']);
        }
      }
    });

    return { brands, minPrice, maxPriceVal, rams, storages, platforms, genres, years };
  }, [products, catalogCategory]);

  // Filter and Sort products
  const filteredProducts = useMemo(() => {
    let result = products.filter(p => {
      if (catalogCategory === 'wishlist') return wishlist.includes(p.id);
      return catalogCategory === 'all' || p.category === catalogCategory;
    });

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(p => p.name.toLowerCase().includes(query) || p.brand.toLowerCase().includes(query) || (p.description && p.description.toLowerCase().includes(query)));
    }

    // Apply generic brand filter
    if (selectedBrand !== 'All') {
      result = result.filter(p => p.brand === selectedBrand);
    }

    // Apply price filter
    result = result.filter(p => p.price <= maxPrice);

    // Category specific filters
    if (catalogCategory === 'phones' || catalogCategory === 'laptops') {
      if (selectedRam !== 'All') {
        result = result.filter(p => p.specs?.['RAM Options']?.includes(selectedRam));
      }
      if (selectedStorage !== 'All') {
        result = result.filter(p => p.specs?.['Storage Options']?.includes(selectedStorage));
      }
    } else if (catalogCategory === 'gaming') {
      if (selectedPlatform !== 'All') {
        result = result.filter(p => p.specs?.['Platform']?.includes(selectedPlatform));
      }
      if (selectedGenre !== 'All') {
        result = result.filter(p => p.specs?.['Genre'] === selectedGenre);
      }
      if (selectedYear !== 'All') {
        result = result.filter(p => p.specs?.['Release Year'] === selectedYear);
      }
    }

    // Apply Sorting
    return [...result].sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return 0; // Default featured order
    });
  }, [products, catalogCategory, selectedBrand, maxPrice, selectedRam, selectedStorage, selectedPlatform, selectedGenre, selectedYear, sortBy, wishlist, searchQuery]);

  const viewProductDetails = (id) => {
    setSelectedProductId(id);
    setStorefrontTab('detail');
  };

  return (
    <div className="container space-y-8">
      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-premium-border pb-4">
        <button
          onClick={() => handleCategoryChange('all')}
          className={`premium-btn text-xs font-semibold ${
            catalogCategory === 'all' 
              ? 'premium-btn-primary' 
              : 'premium-btn-secondary'
          }`}
        >
          <Layers size={14} />
          التشكيلة الكاملة
        </button>
        <button
          onClick={() => handleCategoryChange('phones')}
          className={`premium-btn text-xs font-semibold ${
            catalogCategory === 'phones' 
              ? 'premium-btn-primary' 
              : 'premium-btn-secondary'
          }`}
        >
          <Smartphone size={14} />
          الجوالات الذكية
        </button>
        <button
          onClick={() => handleCategoryChange('laptops')}
          className={`premium-btn text-xs font-semibold ${
            catalogCategory === 'laptops' 
              ? 'premium-btn-primary' 
              : 'premium-btn-secondary'
          }`}
        >
          <Laptop size={14} />
          اللابتوبات
        </button>
        <button
          onClick={() => handleCategoryChange('gaming')}
          className={`premium-btn text-xs font-semibold ${
            catalogCategory === 'gaming' 
              ? 'premium-btn-primary' 
              : 'premium-btn-secondary'
          }`}
        >
          <Gamepad2 size={14} />
          ألعاب الفيديو
        </button>
        <button
          onClick={() => handleCategoryChange('wishlist')}
          className={`premium-btn text-xs font-semibold ${
            catalogCategory === 'wishlist' 
              ? 'border-premium-accent text-premium-text bg-premium-card shadow-sm' 
              : 'premium-btn-secondary text-red-400 hover:text-red-500'
          }`}
        >
          <Heart size={14} className={catalogCategory === 'wishlist' ? "fill-red-500 text-red-500" : ""} />
          المفضلة
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <aside className="space-y-6 bg-premium-card p-6 border border-premium-border rounded-lg h-fit shadow-sm">
          <div className="flex items-center gap-2 border-b border-premium-border pb-3">
            <SlidersHorizontal size={16} className="text-premium-text" />
            <h3 className="text-sm font-semibold text-premium-text uppercase tracking-wider">التصفية</h3>
          </div>

          {/* Brand Filter */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-premium-text uppercase tracking-wider block">العلامة التجارية</label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="premium-input text-xs"
            >
              {filterOptions.brands.map(brand => (
                <option key={brand} value={brand}>{brand === 'All' ? 'الكل' : brand}</option>
              ))}
            </select>
          </div>

          {/* Price Range Filter */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-premium-text uppercase tracking-wider">السعر الأقصى</span>
              <span className="text-premium-muted">${maxPrice}</span>
            </div>
            <input
              type="range"
              min={filterOptions.minPrice}
              max={filterOptions.maxPriceVal || 4000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-zinc-500 cursor-pointer h-1.5 bg-premium-bg rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-premium-muted">
              <span>${filterOptions.minPrice}</span>
              <span>${filterOptions.maxPriceVal || 4000}</span>
            </div>
          </div>

          {/* Conditional Filters for Phones & Laptops */}
          {(catalogCategory === 'phones' || catalogCategory === 'laptops') && (
            <>
              {/* RAM Filter */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-premium-text uppercase tracking-wider block">الذاكرة (RAM)</label>
                <select
                  value={selectedRam}
                  onChange={(e) => setSelectedRam(e.target.value)}
                  className="premium-input text-xs"
                >
                  {filterOptions.rams.map(ram => (
                    <option key={ram} value={ram}>{ram === 'All' ? 'جميع الخيارات' : ram}</option>
                  ))}
                </select>
              </div>

              {/* Storage Filter */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-premium-text uppercase tracking-wider block">سعة التخزين</label>
                <select
                  value={selectedStorage}
                  onChange={(e) => setSelectedStorage(e.target.value)}
                  className="premium-input text-xs"
                >
                  {filterOptions.storages.map(storage => (
                    <option key={storage} value={storage}>{storage === 'All' ? 'جميع الخيارات' : storage}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {/* Conditional Filters for Video Games */}
          {catalogCategory === 'gaming' && (
            <>
              {/* Platform Filter */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-premium-text uppercase tracking-wider block">المنصة</label>
                <select
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value)}
                  className="premium-input text-xs"
                >
                  {filterOptions.platforms.map(plat => (
                    <option key={plat} value={plat}>{plat === 'All' ? 'الكل' : plat}</option>
                  ))}
                </select>
              </div>

              {/* Genre Filter */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-premium-text uppercase tracking-wider block">النوع</label>
                <select
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="premium-input text-xs"
                >
                  {filterOptions.genres.map(genre => (
                    <option key={genre} value={genre}>{genre === 'All' ? 'الكل' : genre}</option>
                  ))}
                </select>
              </div>

              {/* Release Year Filter */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-premium-text uppercase tracking-wider block">سنة الإصدار</label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="premium-input text-xs"
                >
                  {filterOptions.years.map(yr => (
                    <option key={yr} value={yr}>{yr === 'All' ? 'الكل' : yr}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {/* Reset Action */}
          <button
            onClick={() => handleCategoryChange(catalogCategory)}
            className="w-full premium-btn premium-btn-secondary py-2 text-xs font-semibold"
          >
            مسح التصفية
          </button>
        </aside>

        {/* Catalog Main Panel */}
        <main className="lg:col-span-3 space-y-6">
          {/* Header toolbar */}
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-premium-card p-4 border border-premium-border rounded-lg shadow-sm">
            <p className="text-xs text-premium-muted">
              عرض <span className="font-semibold text-premium-text">{filteredProducts.length}</span> منتج
            </p>

            {/* Sorting */}
            <div className="flex items-center gap-2">
              <ArrowUpDown size={14} className="text-premium-muted" />
              <span className="text-xs font-medium text-premium-muted">الترتيب:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent border-0 text-xs font-semibold text-premium-text focus:ring-0 cursor-pointer outline-none"
              >
                <option value="featured">التشكيلة المميزة</option>
                <option value="price-low">السعر: من الأقل للأعلى</option>
                <option value="price-high">السعر: من الأعلى للأقل</option>
                <option value="rating">الأعلى تقييماً</option>
              </select>
            </div>
          </div>

          {/* Grid Layout */}
          {filteredProducts.length === 0 ? (
            <div className="bg-premium-card border border-premium-border rounded-lg p-16 text-center space-y-4 shadow-sm">
              <p className="text-premium-muted text-sm font-light">
                لا توجد منتجات تطابق خيارات التصفية المحددة.
              </p>
              <button
                onClick={() => handleCategoryChange(catalogCategory)}
                className="premium-btn premium-btn-secondary text-xs"
              >
                إعادة تعيين التصفية
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  onClick={() => viewProductDetails(product.id)}
                  className="premium-card group cursor-pointer p-4 flex flex-col justify-between"
                >
                  <div>
                    {/* Image Block */}
                    <div className="w-full aspect-square bg-premium-bg rounded-lg border border-premium-border/50 p-6 flex items-center justify-center relative mb-4 overflow-hidden group-hover:bg-premium-card transition-colors duration-300">
                      {product.originalPrice && (
                        <span className="absolute top-3 right-3 text-[9px] font-bold bg-premium-accent text-white px-2 py-1 rounded shadow-sm z-10">
                          تخفيض
                        </span>
                      )}
                      {product.stock <= 3 && product.stock > 0 && (
                        <span className="absolute top-3 right-3 text-[9px] font-bold bg-orange-100 text-orange-700 border border-orange-200 px-2 py-1 rounded shadow-sm z-10">
                          متبقي {product.stock} فقط
                        </span>
                      )}
                      {product.stock === 0 && (
                        <span className="absolute inset-0 bg-premium-card/80 backdrop-blur-[2px] flex items-center justify-center text-xs font-bold text-premium-muted tracking-wider z-20">
                          نفدت الكمية
                        </span>
                      )}
                      <button 
                        onClick={(e) => { e.stopPropagation(); toggleWishlist(product.id); }}
                        className="absolute top-3 left-3 p-1.5 rounded-full bg-premium-card/80 hover:bg-premium-card text-premium-muted hover:text-red-500 shadow-sm transition-all z-20"
                      >
                        <Heart size={14} className={wishlist.includes(product.id) ? "fill-red-500 text-red-500" : ""} />
                      </button>
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110 dark:invert-0"
                      />
                    </div>

                    {/* Metadata */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px] font-bold tracking-wider text-premium-muted uppercase">
                        <span>{product.brand}</span>
                        <span>★ {product.rating}</span>
                      </div>
                      <h4 className="text-sm font-medium text-premium-text truncate">{product.name}</h4>
                    </div>
                  </div>

                  {/* Actions & Price */}
                  <div className="pt-4 border-t border-premium-border mt-4 flex items-end justify-between">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-semibold text-premium-text">${product.price}</span>
                        {product.originalPrice && (
                          <span className="text-xs text-premium-muted line-through ml-1.5">${product.originalPrice}</span>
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
          )}
        </main>
      </div>
    </div>
  );
};

export default Catalog;
