import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Trash2, CreditCard, ShieldAlert } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const CartDrawer = () => {
  const { 
    cart, 
    cartOpen, 
    setCartOpen, 
    removeFromCart, 
    checkoutCart,
    user,
    userProfile
  } = useApp();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  // Auto-fill logged in user details when drawer opens
  useEffect(() => {
    if (cartOpen) {
      if (user) {
        setCustomerEmail(user.email || '');
      }
      if (userProfile) {
        setCustomerName(userProfile.full_name || '');
      }
    }
  }, [user, userProfile, cartOpen]);
  
  // Coupon states
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);

  if (!cartOpen) return null;

  const cartSubtotal = cart.reduce((sum, item) => sum + item.totalPrice, 0);
  const discountAmount = Math.round(cartSubtotal * discountPercent / 100);
  const cartTotal = cartSubtotal - discountAmount;

  const handleApplyCoupon = async () => {
    setCouponError('');
    setCouponSuccess('');
    const code = couponCode.trim().toUpperCase();
    
    if (!code) {
      setCouponError('الرجاء إدخال كود الخصم');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', code)
        .eq('is_active', true)
        .single();

      if (error || !data) {
        setDiscountPercent(0);
        setCouponError('كود الخصم غير صالح أو منتهي الصلاحية');
      } else {
        setDiscountPercent(data.discount_percent);
        setCouponSuccess(`تم تطبيق الخصم بنجاح (${data.discount_percent}%)`);
      }
    } catch (err) {
      console.error(err);
      setDiscountPercent(0);
      setCouponError('حدث خطأ أثناء التحقق من الكود');
    }
  };

  const handleSubmitCheckout = (e) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.trim()) {
      setErrorMsg('الاسم والبريد الإلكتروني مطلوبان.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(customerEmail.trim())) {
      setErrorMsg('يرجى إدخال بريد إلكتروني صحيح (مثال: name@example.com).');
      return;
    }
    setErrorMsg('');
    checkoutCart({ 
      name: customerName, 
      email: customerEmail,
      subtotal: cartSubtotal,
      discount: discountAmount,
      total: cartTotal
    });
    
    // Reset local inputs
    setCustomerName('');
    setCustomerEmail('');
    setCouponCode('');
    setDiscountPercent(0);
    setCouponSuccess('');
    setCouponError('');
    setCheckoutSuccess(true);
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        onClick={() => setCartOpen(false)} 
        className="drawer-overlay"
      />

      {/* Drawer */}
      <div className="drawer">
        {/* Header */}
        <div className="p-6 border-b border-premium-border flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-premium-text uppercase tracking-wider">سلة المشتريات</h2>
            {!checkoutSuccess && (
              <p className="text-[10px] text-premium-muted font-light">
                لديك {cart.length} منتج محدد
              </p>
            )}
          </div>
          <button 
            onClick={() => {
              setCartOpen(false);
              setTimeout(() => setCheckoutSuccess(false), 300);
            }}
            className="p-1 rounded hover:bg-premium-bg text-premium-muted hover:text-premium-text transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-grow overflow-y-auto p-6 space-y-6">
          {checkoutSuccess ? (
            <div className="h-64 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-premium-bg border border-premium-border flex items-center justify-center text-green-600 mb-2">
                <ShieldAlert size={32} className="text-premium-accent" />
              </div>
              <h3 className="text-lg font-bold text-premium-text">تم استلام الطلب</h3>
              <p className="text-premium-muted text-xs font-light px-4 leading-relaxed">
                تم تفويض الدفع الخاص بك بنجاح. سيقوم فريقنا بالتحقق من المخزون وإتمام الطلب قريباً.
              </p>
              <button
                onClick={() => {
                  setCartOpen(false);
                  setTimeout(() => setCheckoutSuccess(false), 300);
                }}
                className="mt-6 px-6 py-2 bg-premium-card border border-premium-border text-premium-text text-xs font-semibold rounded hover:bg-premium-bg transition-colors"
              >
                متابعة التسوق
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-center space-y-3">
              <p className="text-premium-muted text-xs font-light">
                سلة التسوق فارغة. اختر منتجات من التشكيلة لإضافتها لطلبك.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => (
                <div 
                  key={item.cartId} 
                  className="flex gap-4 p-3 bg-premium-bg/30 border border-premium-border rounded-lg"
                >
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-16 h-16 object-contain rounded bg-premium-card p-1 border border-premium-border"
                  />
                  <div className="flex-grow text-xs space-y-1">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-semibold text-premium-text">{item.name}</h4>
                      <button 
                        onClick={() => removeFromCart(item.cartId)}
                        className="text-premium-muted hover:text-red-500 transition-colors p-0.5"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                    <p className="text-[10px] text-premium-muted line-clamp-1">{item.specs}</p>
                    <div className="flex justify-between items-baseline pt-2">
                      <span className="text-premium-muted">الكمية: {item.quantity}</span>
                      <span className="font-semibold text-premium-text">${item.totalPrice}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Checkout Footer block */}
        {cart.length > 0 && !checkoutSuccess && (
          <div className="border-t border-premium-border p-6 bg-premium-card space-y-6">
            {/* Coupon field */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-premium-muted uppercase tracking-wider block">كود الخصم</label>
              <div className="flex gap-2">
                <input 
                  type="text"
                  placeholder="أدخل كود الخصم..."
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-grow premium-input text-xs"
                />
                <button 
                  type="button"
                  onClick={handleApplyCoupon}
                  className="premium-btn premium-btn-secondary px-4 py-2 text-xs flex-shrink-0"
                >
                  تطبيق
                </button>
              </div>
              {couponError && <p className="text-[10px] text-red-500 font-semibold">{couponError}</p>}
              {couponSuccess && <p className="text-[10px] text-green-500 font-semibold">{couponSuccess}</p>}
            </div>

            {/* Pricing Summary */}
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-premium-muted">
                <span>المجموع الفرعي</span>
                <span>${cartSubtotal}</span>
              </div>
              {discountPercent > 0 && (
                <div className="flex justify-between text-green-500">
                  <span>الخصم ({discountPercent}%)</span>
                  <span>-${discountAmount}</span>
                </div>
              )}
              <div className="flex justify-between text-premium-muted">
                <span>الشحن</span>
                <span>مجاني</span>
              </div>
              <div className="flex justify-between text-premium-muted">
                <span>الضرائب المقدرة</span>
                <span>تُحسب عند الإتمام</span>
              </div>
              <div className="flex justify-between font-bold text-base pt-2 border-t border-premium-border text-premium-text">
                <span>إجمالي التفويض</span>
                <span>${cartTotal}</span>
              </div>
            </div>

            {/* Pre-Auth Informative Banner */}
            <div className="flex gap-3 p-3 bg-premium-bg border border-premium-border rounded-lg text-[10px] text-premium-text leading-relaxed font-light">
              <ShieldAlert size={20} className="text-premium-accent flex-shrink-0 mt-0.5" />
              <p>
                <strong>🔒 تفويض الدفع نشط:</strong> تم حجز المبلغ مؤقتاً على بطاقتك. سيتم الخصم الفعلي فقط بعد التحقق من المخزون والرقم التسلسلي.
              </p>
            </div>

            {/* Checkout Form */}
            <form onSubmit={handleSubmitCheckout} className="space-y-3">
              <div className="form-group">
                <input
                  type="text"
                  required
                  placeholder="اسم العميل (مثل فهد)"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="premium-input text-xs"
                />
              </div>
              <div className="form-group">
                <input
                  type="email"
                  required
                  placeholder="البريد الإلكتروني (مثل client@example.com)"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="premium-input text-xs"
                />
              </div>

              {errorMsg && (
                <p className="text-[10px] text-red-500 font-semibold">{errorMsg}</p>
              )}

              <button
                type="submit"
                className="w-full premium-btn premium-btn-primary flex items-center justify-center gap-2"
              >
                <CreditCard size={14} />
                تفويض الدفع
              </button>
            </form>
          </div>
        )}
      </div>
    </>
  );
};

export default CartDrawer;
