import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, Plus, Check, ShoppingBag, ShieldCheck, HelpCircle, Star, UserCircle, MessageSquare } from 'lucide-react';

const ProductDetail = () => {
  const { 
    products, 
    selectedProductId,
    setSelectedProductId,
    setStorefrontTab, 
    addToCart 
  } = useApp();

  // Find product
  const product = products.find(p => p.id === selectedProductId) || products[0];

  // Active configurations
  const [activeImage, setActiveImage] = useState('');
  const [selectedStorage, setSelectedStorage] = useState('');
  const [selectedRam, setSelectedRam] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('');
  
  // Checkbox add-ons states
  const [addOns, setAddOns] = useState({
    extendedWarranty: false,
    accidentalProtection: false
  });

  const [quantity, setQuantity] = useState(1);

  // Sync initial specs
  useEffect(() => {
    if (product) {
      setActiveImage(product.image);
      
      if (product.specs?.['Storage Options']) {
        setSelectedStorage(product.specs['Storage Options'][0]);
      } else {
        setSelectedStorage('');
      }
      
      if (product.specs?.['RAM Options']) {
        setSelectedRam(product.specs['RAM Options'][0]);
      } else {
        setSelectedRam('');
      }

      if (product.specs?.['Platform']) {
        // First platform
        const plats = product.specs['Platform'].split(',').map(p => p.trim());
        setSelectedPlatform(plats[0]);
      } else {
        setSelectedPlatform('');
      }

      setAddOns({
        extendedWarranty: false,
        accidentalProtection: false
      });
      setQuantity(1);
    }
  }, [product]);

  if (!product) return null;

  // Calculate dynamic configured price
  const calculateConfiguredPrice = () => {
    let base = product.price;

    if (selectedStorage && product.specs?.StoragePriceDiff) {
      base += product.specs.StoragePriceDiff[selectedStorage] || 0;
    }
    if (selectedRam && product.specs?.RAMPriceDiff) {
      base += product.specs.RAMPriceDiff[selectedRam] || 0;
    }

    if (addOns.extendedWarranty) base += 50;
    if (addOns.accidentalProtection) base += 100;

    return base * quantity;
  };

  const currentTotalPrice = calculateConfiguredPrice();

  const relatedProducts = products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const mockReviews = [
    { id: 1, user: "أحمد س.", rating: 5, text: "منتج ممتاز جداً، أنصح به بشدة!", date: "منذ أسبوعين" },
    { id: 2, user: "سارة م.", rating: 4, text: "جودة رائعة، لكن التوصيل تأخر قليلاً.", date: "منذ شهر" },
    { id: 3, user: "خالد ع.", rating: 5, text: "أفضل قيمة مقابل السعر.", date: "منذ شهرين" },
  ];

  const handleAddToCart = () => {
    const specs = {
      Storage: selectedStorage,
      RAM: selectedRam,
      Platform: selectedPlatform
    };
    addToCart(product, quantity, specs, addOns);
  };

  const hasStorageOptions = product.specs?.['Storage Options']?.length > 0;
  const hasRamOptions = product.specs?.['RAM Options']?.length > 0;
  const hasPlatformOptions = product.specs?.['Platform'];

  return (
    <div className="container space-y-6">
      {/* Back navigation */}
      <div className="flex justify-end">
        <button
          onClick={() => setStorefrontTab('catalog')}
          className="premium-btn premium-btn-secondary py-1.5 px-3 flex items-center gap-1.5 text-xs font-semibold"
        >
          <ArrowLeft size={14} />
          العودة للمنتجات
        </button>
      </div>

      {/* Split screen layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 bg-premium-card p-6 md:p-10 border border-premium-border rounded-xl shadow-sm">
        {/* Left Column: Image Gallery */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          {/* Main preview */}
          <div className="aspect-square bg-premium-bg rounded-2xl border border-premium-border/50 p-8 flex items-center justify-center relative overflow-hidden group">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-premium-accent/10 rounded-full dark:invert-0 blur-3xl transition-all duration-500 group-hover:scale-150"></div>
            <img 
              src={activeImage || product.image} 
              alt={product.name} 
              className="w-full h-full object-contain dark:invert-0 relative z-10 transition-transform duration-700 hover:scale-105" 
            />
            {product.discount && (
              <span className="absolute top-4 left-4 text-[11px] font-bold bg-premium-accent text-white px-3 py-1 rounded-md shadow-md z-20">
                خصم {product.discount}%
              </span>
            )}
          </div>

          {/* Thumbnails */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2">
              {product.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-20 flex-shrink-0 bg-premium-bg rounded-xl border p-2 flex items-center justify-center transition-all ${
                    (activeImage || product.image) === img 
                      ? 'border-premium-accent ring-2 ring-premium-accent/20 bg-premium-card' 
                      : 'border-premium-border/50 hover:border-premium-accent/50 hover:bg-premium-card'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-contain dark:invert-0" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Title, Configs, Add-ons & Specs */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
          <div className="space-y-6">
            {/* Header info */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold tracking-wider text-premium-muted uppercase">
                <span>{product.brand}</span>
                <span>⭐ {product.rating} ({product.reviews} تقييم)</span>
              </div>
              <h1 className="font-serif text-2xl md:text-3xl font-light text-premium-text">
                {product.name}
              </h1>
              <p className="text-xs text-premium-muted font-light leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Spec Variant Selectors */}
            {(hasStorageOptions || hasRamOptions || hasPlatformOptions) && (
              <div className="space-y-4 p-4 bg-premium-bg rounded-lg border border-premium-border">
                <h3 className="text-xs font-bold text-premium-text uppercase tracking-wider">تخصيص الجهاز</h3>

                {/* Storage Selector */}
                {hasStorageOptions && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-semibold text-premium-muted uppercase block">سعة التخزين</span>
                    <div className="flex flex-wrap gap-2">
                      {product.specs['Storage Options'].map((opt) => {
                        const priceDiff = product.specs.StoragePriceDiff?.[opt] || 0;
                        return (
                          <button
                            key={opt}
                            onClick={() => setSelectedStorage(opt)}
                            className={`px-3 py-1.5 rounded text-xs font-medium border transition-all ${
                              selectedStorage === opt 
                                ? 'bg-premium-accent border-premium-accent text-white shadow-sm' 
                                : 'bg-premium-card border-premium-border text-premium-text hover:border-premium-accent'
                            }`}
                          >
                            {opt} {priceDiff > 0 ? `(+$${priceDiff})` : ''}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* RAM Selector */}
                {hasRamOptions && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-semibold text-premium-muted uppercase block">الذاكرة (RAM)</span>
                    <div className="flex flex-wrap gap-2">
                      {product.specs['RAM Options'].map((opt) => {
                        const priceDiff = product.specs.RAMPriceDiff?.[opt] || 0;
                        return (
                          <button
                            key={opt}
                            onClick={() => setSelectedRam(opt)}
                            className={`px-3 py-1.5 rounded text-xs font-medium border transition-all ${
                              selectedRam === opt 
                                ? 'bg-premium-accent border-premium-accent text-white shadow-sm' 
                                : 'bg-premium-card border-premium-border text-premium-text hover:border-premium-accent'
                            }`}
                          >
                            {opt} {priceDiff > 0 ? `(+$${priceDiff})` : ''}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Platform Selector */}
                {hasPlatformOptions && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-semibold text-premium-muted uppercase block">اختر المنصة</span>
                    <div className="flex flex-wrap gap-2">
                      {product.specs['Platform'].split(',').map((opt) => {
                        const cleanOpt = opt.trim();
                        return (
                          <button
                            key={cleanOpt}
                            onClick={() => setSelectedPlatform(cleanOpt)}
                            className={`px-3 py-1.5 rounded text-xs font-medium border transition-all ${
                              selectedPlatform === cleanOpt 
                                ? 'bg-premium-accent border-premium-accent text-white shadow-sm' 
                                : 'bg-premium-card border-premium-border text-premium-text hover:border-premium-accent'
                            }`}
                          >
                            {cleanOpt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Protection Add-ons */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-premium-text uppercase tracking-wider">الحماية والإضافات</h3>
              
              <div className="space-y-2">
                {/* Extended Warranty */}
                <label className="flex items-start gap-3 p-3 bg-premium-card border border-premium-border rounded-lg hover:border-premium-accent cursor-pointer transition-all-smooth">
                  <input
                    type="checkbox"
                    checked={addOns.extendedWarranty}
                    onChange={(e) => setAddOns(prev => ({ ...prev, extendedWarranty: e.target.checked }))}
                    className="mt-0.5 rounded border-premium-border text-zinc-600 focus:ring-zinc-500 accent-zinc-500 w-4 h-4"
                  />
                  <div className="text-xs">
                    <span className="font-semibold text-premium-text flex items-center gap-1.5">
                      ضمان ممتد (+ $50)
                      <ShieldCheck size={12} className="text-premium-muted" />
                    </span>
                    <p className="text-[10px] text-premium-muted font-light mt-0.5">
                      يضيف 24 شهرًا من تغطية الأعطال الميكانيكية، مع خدمة استلام محلي سريعة.
                    </p>
                  </div>
                </label>

                {/* Accidental Protection */}
                <label className="flex items-start gap-3 p-3 bg-premium-card border border-premium-border rounded-lg hover:border-premium-accent cursor-pointer transition-all-smooth">
                  <input
                    type="checkbox"
                    checked={addOns.accidentalProtection}
                    onChange={(e) => setAddOns(prev => ({ ...prev, accidentalProtection: e.target.checked }))}
                    className="mt-0.5 rounded border-premium-border text-zinc-600 focus:ring-zinc-500 accent-zinc-500 w-4 h-4"
                  />
                  <div className="text-xs">
                    <span className="font-semibold text-premium-text">تأمين الحماية من الحوادث (+ $100)</span>
                    <p className="text-[10px] text-premium-muted font-light mt-0.5">
                      يغطي كسور الشاشة، والسقوط، وتلامس السوائل العرضي بدون رسوم إضافية.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Technical Specifications Table */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-premium-text uppercase tracking-wider">المواصفات التقنية</h3>
              <div className="border border-premium-border rounded-lg overflow-hidden bg-premium-card">
                <table className="w-full text-xs text-left border-collapse">
                  <tbody>
                    {Object.entries(product.specs || {}).map(([key, value]) => {
                      if (key.includes('PriceDiff') || key.includes('Options')) return null;
                      return (
                        <tr key={key} className="border-b border-premium-border last:border-0 hover:bg-premium-bg transition-colors">
                          <td className="p-2.5 font-medium text-premium-text bg-premium-bg/40 w-1/3 border-r border-premium-border">{key}</td>
                          <td className="p-2.5 text-premium-muted font-light">{value}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Pricing, Quantity & Add to Cart */}
          <div className="pt-6 border-t border-premium-border flex flex-wrap items-center justify-between gap-6 bg-premium-bg/40 p-4 rounded-lg border border-premium-border">
            <div className="space-y-1">
              <span className="text-[10px] font-semibold text-premium-muted uppercase tracking-wider block">السعر الإجمالي</span>
              <span className="text-2xl font-bold text-premium-text">${currentTotalPrice}</span>
            </div>

            <div className="flex items-center gap-4">
              {/* Quantity */}
              <div className="flex items-center border border-premium-border rounded-lg bg-premium-card p-1">
                <button
                  disabled={quantity <= 1}
                  onClick={() => setQuantity(q => q - 1)}
                  className="w-8 h-8 flex items-center justify-center text-premium-text font-bold disabled:text-premium-muted disabled:cursor-not-allowed hover:bg-premium-bg rounded"
                >
                  −
                </button>
                <span className="w-8 text-center text-xs font-semibold text-premium-text">{quantity}</span>
                <button
                  disabled={quantity >= product.stock}
                  onClick={() => setQuantity(q => q + 1)}
                  className="w-8 h-8 flex items-center justify-center text-premium-text font-bold disabled:text-premium-muted disabled:cursor-not-allowed hover:bg-premium-bg rounded"
                >
                  +
                </button>
              </div>

              {/* Action Button */}
              {product.stock > 0 ? (
                <button
                  onClick={handleAddToCart}
                  className="premium-btn premium-btn-primary flex items-center gap-2"
                >
                  <ShoppingBag size={16} />
                  أضف للسلة
                </button>
              ) : (
                <button
                  disabled
                  className="premium-btn premium-btn-primary flex items-center gap-2 bg-zinc-200 border-zinc-200 text-premium-muted cursor-not-allowed"
                >
                  نفدت الكمية
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-16 bg-premium-card rounded-2xl shadow-sm border border-premium-border p-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <h3 className="text-xl font-bold text-premium-text mb-6 flex items-center gap-2">
          <MessageSquare size={20} className="text-premium-accent" />
          تقييمات العملاء
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="flex items-center gap-4 mb-6">
              <div className="text-5xl font-bold text-premium-text">{product.rating}</div>
              <div>
                <div className="flex text-yellow-400 mb-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} fill={i < Math.floor(product.rating) ? "currentColor" : "none"} />
                  ))}
                </div>
                <div className="text-sm text-premium-muted">بناءً على {product.reviews} تقييم</div>
              </div>
            </div>
            <button className="premium-btn premium-btn-secondary w-full max-w-xs">أضف تقييمك</button>
          </div>
          
          <div className="space-y-6">
            {mockReviews.map((review) => (
              <div key={review.id} className="border-b border-premium-border pb-6 last:border-0 last:pb-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <UserCircle size={32} className="text-slate-300 dark:text-slate-600" />
                    <div>
                      <div className="font-semibold text-premium-text text-sm">{review.user}</div>
                      <div className="text-xs text-premium-muted">{review.date}</div>
                    </div>
                  </div>
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={12} fill={i < review.rating ? "currentColor" : "none"} />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-premium-text/80">{review.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cross-selling (Related Products) */}
      {relatedProducts.length > 0 && (
        <div className="mt-16 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <h3 className="text-xl font-bold text-premium-text mb-6">منتجات ذات صلة</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map(p => (
              <div 
                key={p.id}
                onClick={() => setSelectedProductId(p.id)}
                className="premium-card group cursor-pointer p-4 flex flex-col"
              >
                <div className="w-full aspect-square bg-premium-bg rounded-lg overflow-hidden mb-4 p-4 flex items-center justify-center relative group-hover:bg-premium-card transition-colors">
                  <img src={p.image} alt={p.name} className="w-full h-full object-contain dark:invert-0 group-hover:scale-105 transition-transform duration-300" />
                </div>
                <h4 className="text-sm font-medium text-premium-text truncate mb-1">{p.name}</h4>
                <div className="text-premium-accent font-bold text-sm">{p.price} د.ك</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
