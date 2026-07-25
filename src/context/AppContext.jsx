import React, { createContext, useState, useContext, useEffect } from 'react';
import { initialProducts } from '../data/mockProducts';
import { supabase } from '../lib/supabase';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [products, setProducts] = useState(initialProducts);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  
  // User Authentication State
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Views navigation & filtering states
  const [activeView, setActiveView] = useState('storefront'); // 'storefront' | 'admin'
  const [storefrontTab, setStorefrontTab] = useState('home'); // 'home' | 'catalog' | 'detail'
  const [selectedProductId, setSelectedProductId] = useState('phone-1');
  const [catalogCategory, setCatalogCategory] = useState('phones');
  const [searchQuery, setSearchQuery] = useState('');
  const [adminModule, setAdminModule] = useState('insights'); // 'insights' | 'inventory' | 'orders' | 'logistics'
  
  // Live orders state
  const [orders, setOrders] = useState([]);

  // Dark Mode
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Toast Notifications
  const [toasts, setToasts] = useState([]);

  // Wishlist
  const [wishlist, setWishlist] = useState([]);
  
  // System Live Logs
  const [webhooks, setWebhooks] = useState([]);

  // Initialize Auth
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (event === 'SIGNED_OUT' || !currentUser) {
        setActiveView('storefront');
        setStorefrontTab('home');
        setUserProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async () => {
    if (user) {
      const adminEmails = ['admin1@teco.com', 'admin2@teco.com', 'admin3@teco.com', 'admin@teco.com'];
      const isAdminEmail = adminEmails.includes(user.email?.toLowerCase());

      try {
        const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        if (error) throw error;
        setUserProfile({
          ...data,
          role: isAdminEmail ? 'admin' : data.role
        });
      } catch (e) {
        console.error("Profile fetch error:", e);
        // Fallback to customer or admin if email is in the list
        setUserProfile({ 
          id: user.id, 
          email: user.email, 
          role: isAdminEmail ? 'admin' : 'customer', 
          full_name: user.email.split('@')[0] 
        });
      }
    } else {
      setUserProfile(null);
    }
  };

  // Fetch User Profile
  useEffect(() => {
    fetchProfile();
  }, [user]);

  
  // Fetch real data from Supabase
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        let query = supabase.from('products').select('*');
        
        // Server-side filtering for search query only
        if (searchQuery) {
          query = query.ilike('name', `%${searchQuery}%`);
        }

        const { data, error } = await query;
        
        if (error) {
          console.error("Supabase Products Error:", error.message);
          return;
        }
        
        if (data) {
          const formatted = data.map(p => ({
            id: p.id,
            name: p.name,
            description: p.description,
            brand: p.brand,
            category: p.category,
            categoryAr: p.categoryar || p.categoryAr || (p.category === 'phones' ? 'الجوالات' : p.category === 'laptops' ? 'اللابتوبات' : 'ألعاب الفيديو'),
            price: p.price,
            originalPrice: p.original_price,
            discount: p.discount,
            rating: p.rating,
            image: p.image,
            images: p.images || [p.image],
            specs: p.specs || {},
            stock: p.stock !== undefined ? p.stock : 15
          }));
          setProducts(formatted);
        }
      } catch (e) {
        console.error("Failed to fetch products from Supabase");
      }
    };
    fetchProducts();
  }, [searchQuery]);

  // Fetch orders from Supabase
  useEffect(() => {
    const fetchOrders = async () => {
      // If not admin and not logged in, don't fetch orders yet. They will fetch when logged in.
      // But if admin, fetch all. If customer, fetch own.
      // RLS handles the filtering automatically!
      if (!user) {
        setOrders([]);
        return;
      }
      
      try {
        const { data, error } = await supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false });
        if (error) {
          console.error("Supabase Orders Error:", error.message);
          return;
        }
        if (data) {
          const formattedOrders = data.map(o => ({
            id: o.id, // Keep UUID or mapped ID
            customerName: o.customer_name,
            email: o.customer_email,
            items: o.order_items.map(item => ({
              id: item.product_id,
              name: item.product_name,
              specs: item.specs,
              quantity: item.quantity,
              price: item.price
            })),
            total: o.total,
            status: o.status,
            date: new Date(o.created_at).toLocaleString(),
            shippingStep: o.status === 'pending' ? 0 : o.status === 'READY_FOR_SHIPPING' ? 1 : o.status === 'DELIVERED' ? 3 : 0,
            serialNumbers: o.serial_numbers || []
          }));
          setOrders(formattedOrders);
        }
      } catch (e) {
        console.error("Failed to fetch orders from Supabase");
      }
    };
    fetchOrders();
  }, [user]); // Re-fetch orders when user logs in/out
  
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);
  
  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };
  
  const toggleWishlist = (productId) => {
    setWishlist(prev => {
      if (prev.includes(productId)) {
        addToast('تم الإزالة من المفضلة');
        return prev.filter(id => id !== productId);
      } else {
        addToast('تمت الإضافة للمفضلة 🤍');
        return [...prev, productId];
      }
    });
  };
  
  // Scroll to top on navigation
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeView, storefrontTab, selectedProductId, catalogCategory, adminModule]);
  
  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const { data, error } = await supabase.from('system_logs').select('*').order('created_at', { ascending: false }).limit(50);
        if (!error && data) {
          setWebhooks(data.map(log => ({
            id: log.id,
            type: log.type,
            message: log.message,
            time: new Date(log.created_at).toTimeString().split(' ')[0]
          })));
        }
      } catch (e) { console.error(e); }
    };
    fetchLogs();
  }, []);

  const logWebhook = async (type, message) => {
    const time = new Date().toTimeString().split(' ')[0];
    const newLogLocal = { id: Date.now(), type, message, time };
    setWebhooks(prev => [newLogLocal, ...prev.slice(0, 49)]);
    
    // Also send to Supabase
    await supabase.from('system_logs').insert([{ type, message }]);
  };

  // Cart operations
  const addToCart = (product, quantity, selectedSpecs, addOns) => {
    // Calculate final unit price based on options
    let unitPrice = product.price;
    
    // Storage price diff
    if (selectedSpecs.Storage && product.specs.StoragePriceDiff) {
      unitPrice += product.specs.StoragePriceDiff[selectedSpecs.Storage] || 0;
    }
    // RAM price diff
    if (selectedSpecs.RAM && product.specs.RAMPriceDiff) {
      unitPrice += product.specs.RAMPriceDiff[selectedSpecs.RAM] || 0;
    }
    
    // Add-on prices
    let addOnsPrice = 0;
    if (addOns.extendedWarranty) addOnsPrice += 50; // Warranty standard price
    if (addOns.accidentalProtection) addOnsPrice += 100; // Protection standard price

    const totalPrice = (unitPrice + addOnsPrice) * quantity;

    const specsStr = [
      selectedSpecs.Storage ? `${selectedSpecs.Storage}` : '',
      selectedSpecs.RAM ? `${selectedSpecs.RAM} RAM` : '',
      selectedSpecs.Platform ? `${selectedSpecs.Platform}` : '',
      addOns.extendedWarranty ? 'ضمان ممدد' : '',
      addOns.accidentalProtection ? 'حماية ضد الحوادث' : ''
    ].filter(Boolean).join(', ') || 'النسخة القياسية';

    const newItem = {
      cartId: `${product.id}-${Date.now()}`,
      id: product.id,
      name: product.name,
      image: product.image,
      specs: specsStr,
      quantity,
      unitPrice: unitPrice + addOnsPrice,
      totalPrice
    };

    setCart(prev => [...prev, newItem]);
    setCartOpen(true);
    addToast(`تم إضافة ${product.name} للسلة بنجاح!`);
    logWebhook("cart", `تم إضافة '${product.name}' للسلة. المواصفات: [${specsStr}].`);
  };

  const removeFromCart = (cartId) => {
    setCart(prev => {
      const removed = prev.find(item => item.cartId === cartId);
      if (removed) {
        logWebhook("cart", `تم إزالة '${removed.name}' من السلة.`);
      }
      return prev.filter(item => item.cartId !== cartId);
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  const checkoutCart = async (customerInfo) => {
    if (cart.length === 0) return;

    // Use passed values or fallback
    const cartSubtotal = customerInfo.subtotal || cart.reduce((sum, item) => sum + item.totalPrice, 0);
    const cartDiscount = customerInfo.discount || 0;
    const cartTotal = customerInfo.total || cartSubtotal - cartDiscount;

    try {
      // 1. Insert Order
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert([{
          customer_name: customerInfo.name,
          customer_email: customerInfo.email,
          user_id: user ? user.id : null, // Attach to logged in user if exists
          subtotal: cartSubtotal,
          discount: cartDiscount,
          total: cartTotal,
          status: 'PENDING_CONFIRMATION'
        }])
        .select()
        .single();

      if (orderError) throw orderError;

      // 2. Insert Order Items
      const orderItemsToInsert = cart.map(item => ({
        order_id: orderData.id,
        product_id: item.id,
        product_name: item.name,
        quantity: item.quantity,
        price: item.unitPrice,
        specs: item.specs
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItemsToInsert);

      if (itemsError) throw itemsError;

      // 3. Update local state
      const newOrder = {
        id: orderData.id,
        customerName: customerInfo.name,
        email: customerInfo.email,
        items: cart.map(item => ({
          id: item.id,
          name: item.name,
          specs: item.specs,
          quantity: item.quantity,
          price: item.unitPrice
        })),
        total: cartTotal,
        status: "pending",
        date: new Date(orderData.created_at).toLocaleString(),
        shippingStep: 0,
        serialNumbers: []
      };

      setOrders(prev => [newOrder, ...prev]);
      clearCart();
      setCartOpen(false);
      setStorefrontTab('home');

      logWebhook("order", `تم بدء معاملة جديدة للعميل ${customerInfo.name}. تم حفظ الطلب بنجاح في قاعدة البيانات.`);
    } catch (err) {
      console.error("Checkout failed:", err);
      addToast("حدث خطأ أثناء إتمام الطلب.", "error");
    }
  };

  // Admin Payment Capture
  const captureOrder = async (orderId) => {
    try {
      const { error } = await supabase.from('orders').update({ status: 'READY_FOR_SHIPPING' }).eq('id', orderId);
      if (error) throw error;
      
      setOrders(prev => prev.map(order => {
        if (order.id === orderId) {
          // Adjust product inventory stock levels
          order.items.forEach(item => {
            setProducts(prevProducts => prevProducts.map(p => {
              if (p.id === item.id) {
                const newStock = Math.max(0, p.stock - item.quantity);
                if (newStock <= 2) {
                  logWebhook("inventory", `⚠️ تحذير انخفاض المخزون: '${p.name}' انخفض إلى ${newStock} وحدة.`);
                }
                // Update stock in DB
                supabase.from('products').update({ stock: newStock }).eq('id', p.id).then();
                return { ...p, stock: newStock };
              }
              return p;
            }));
          });
          logWebhook("order", `⚡ تم تحصيل المعاملة: تم تحصيل $${order.total.toFixed(2)} من طلب ${order.id}. الحالة: جاهز للشحن.`);
          return { ...order, status: "READY_FOR_SHIPPING" };
        }
        return order;
      }));
    } catch (err) {
      console.error(err);
      addToast("فشل تحديث حالة الطلب", "error");
    }
  };

  // Admin Payment Void
  const voidOrder = async (orderId) => {
    try {
      const { error } = await supabase.from('orders').update({ status: 'VOIDED' }).eq('id', orderId);
      if (error) throw error;
      
      setOrders(prev => prev.map(order => {
        if (order.id === orderId) {
          logWebhook("order", `❌ تم إلغاء المعاملة: تم تحرير حجز التفويض لمبلغ $${order.total.toFixed(2)} للطلب ${order.id}. تم إبلاغ العميل.`);
          return { ...order, status: "VOIDED" };
        }
        return order;
      }));
    } catch (err) {
      console.error(err);
      addToast("فشل إلغاء الطلب", "error");
    }
  };

  // Logistics tracking progression
  const updateDeliveryStep = async (orderId, step) => {
    const statusMap = step === 3 ? "DELIVERED" : "READY_FOR_SHIPPING";
    try {
      const { error } = await supabase.from('orders').update({ shipping_step: step, status: statusMap }).eq('id', orderId);
      if (error) throw error;
      
      setOrders(prev => prev.map(order => {
        if (order.id === orderId) {
          const steps = ["تم الاستلام", "قيد النقل", "في طريقها للتوصيل", "تم التوصيل"];
          logWebhook("logistics", `🚚 تقدم التوصيل: تحديث طلب ${order.id}: ${steps[step]}.`);
          return { ...order, shippingStep: step, status: statusMap };
        }
        return order;
      }));
    } catch (err) {
      console.error(err);
      addToast("فشل تحديث مرحلة الشحن", "error");
    }
  };

  // Add inventory product
  const addNewProduct = async (productData) => {
    const generatedId = `${productData.category}-${Date.now()}`;
    const dbProduct = {
      id: generatedId,
      category: productData.category,
      categoryar: productData.category === 'phones' ? 'الجوالات' : productData.category === 'laptops' ? 'اللابتوبات' : 'ألعاب الفيديو',
      name: productData.name,
      brand: productData.brand,
      price: Number(productData.price),
      original_price: productData.originalPrice ? Number(productData.originalPrice) : null,
      discount: productData.discount ? Number(productData.discount) : null,
      stock: Number(productData.stock) || 15,
      image: productData.image || "https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=600&auto=format&fit=crop",
      images: [
        productData.image || "https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=600&auto=format&fit=crop"
      ],
      rating: 5.0,
      specs: productData.specs,
      description: productData.description
    };

    try {
      const { data, error } = await supabase.from('products').insert([dbProduct]).select().single();
      
      if (error) throw error;

      const newProduct = {
        id: data.id,
        category: data.category,
        categoryAr: data.categoryar || data.categoryAr || (data.category === 'phones' ? 'الجوالات' : data.category === 'laptops' ? 'اللابتوبات' : 'ألعاب الفيديو'),
        name: data.name,
        brand: data.brand,
        price: data.price,
        originalPrice: data.original_price,
        discount: data.discount,
        image: data.image,
        images: data.images,
        rating: data.rating,
        reviews: 1,
        stock: data.stock !== undefined ? data.stock : 15,
        specs: data.specs,
        description: data.description
      };

      setProducts(prev => [newProduct, ...prev]);
      logWebhook("inventory", `تم إضافة منتج جديد للكتالوج: ${productData.brand} ${productData.name} تحت فئة ${productData.category}. المخزون: ${productData.stock}.`);
      addToast("تم حفظ المنتج بنجاح في قاعدة البيانات!", "success");
    } catch (err) {
      console.error("Error adding product to DB:", err);
      addToast("فشل الحفظ في قاعدة البيانات", "error");
      
      // Fallback to local only for demo if db fails
      const fallbackProduct = {
        id: generatedId,
        category: productData.category,
        categoryAr: productData.category === 'phones' ? 'الجوالات' : productData.category === 'laptops' ? 'اللابتوبات' : 'ألعاب الفيديو',
        name: productData.name,
        brand: productData.brand,
        price: Number(productData.price),
        originalPrice: productData.originalPrice ? Number(productData.originalPrice) : null,
        discount: productData.discount ? Number(productData.discount) : null,
        image: productData.image || "https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=600&auto=format&fit=crop",
        images: [productData.image || "https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=600&auto=format&fit=crop"],
        rating: 5.0,
        reviews: 1,
        stock: Number(productData.stock),
        specs: productData.specs,
        description: productData.description
      };
      setProducts(prev => [fallbackProduct, ...prev]);
      logWebhook("inventory", `(محلي فقط) تم إضافة منتج جديد للكتالوج: ${productData.brand} ${productData.name}.`);
    }
  };

  // Update inventory product
  const updateProduct = async (productId, productData) => {
    const dbProduct = {
      category: productData.category,
      categoryar: productData.category === 'phones' ? 'الجوالات' : productData.category === 'laptops' ? 'اللابتوبات' : 'ألعاب الفيديو',
      name: productData.name,
      brand: productData.brand,
      price: Number(productData.price),
      original_price: productData.originalPrice ? Number(productData.originalPrice) : null,
      discount: productData.discount ? Number(productData.discount) : null,
      stock: Number(productData.stock),
      image: productData.image || "https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=600&auto=format&fit=crop",
      images: [
        productData.image || "https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=600&auto=format&fit=crop"
      ],
      specs: productData.specs,
      description: productData.description
    };

    try {
      const { data, error } = await supabase
        .from('products')
        .update(dbProduct)
        .eq('id', productId)
        .select()
        .single();

      if (error) throw error;

      const updatedProduct = {
        id: data.id,
        category: data.category,
        categoryAr: data.categoryar || data.categoryAr || (data.category === 'phones' ? 'الجوالات' : data.category === 'laptops' ? 'اللابتوبات' : 'ألعاب الفيديو'),
        name: data.name,
        brand: data.brand,
        price: data.price,
        originalPrice: data.original_price,
        discount: data.discount,
        image: data.image,
        images: data.images,
        rating: data.rating,
        reviews: data.reviews,
        stock: data.stock,
        specs: data.specs,
        description: data.description
      };

      setProducts(prev => prev.map(p => p.id === productId ? updatedProduct : p));
      logWebhook("inventory", `تم تحديث المنتج: ${productData.brand} ${productData.name}. السعر: $${productData.price}.`);
      addToast("تم تحديث المنتج بنجاح في قاعدة البيانات!", "success");
      return true;
    } catch (err) {
      console.error("Error updating product in DB:", err);
      addToast("فشل تحديث المنتج في قاعدة البيانات", "error");

      // Fallback to local only for demo if db fails
      const fallbackProduct = {
        id: productId,
        category: productData.category,
        categoryAr: productData.category === 'phones' ? 'الجوالات' : productData.category === 'laptops' ? 'اللابتوبات' : 'ألعاب الفيديو',
        name: productData.name,
        brand: productData.brand,
        price: Number(productData.price),
        originalPrice: productData.originalPrice ? Number(productData.originalPrice) : null,
        discount: productData.discount ? Number(productData.discount) : null,
        image: productData.image || "https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=600&auto=format&fit=crop",
        images: [productData.image || "https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=600&auto=format&fit=crop"],
        rating: 5.0,
        reviews: 1,
        stock: Number(productData.stock),
        specs: productData.specs,
        description: productData.description
      };
      setProducts(prev => prev.map(p => p.id === productId ? { ...p, ...fallbackProduct } : p));
      logWebhook("inventory", `(محلي فقط) تم تحديث المنتج: ${productData.brand} ${productData.name}.`);
      return true;
    }
  };

  // Bulk Ingestion (Simulated Scanner)
  const ingestBulkStock = (scannedText, targetProductId) => {
    if (!scannedText.trim()) return;

    // Parse each line as a serial / IMEI
    const serials = scannedText.split('\n').map(s => s.trim()).filter(Boolean);
    const count = serials.length;

    if (count === 0) return;

    setProducts(prev => prev.map(p => {
      if (p.id === targetProductId) {
        const updatedStock = p.stock + count;
        logWebhook("inventory", `📥 وصول شحنات ماسح الباركود: تم إدخال ${count} رقم(أرقام) تسلسلية لـ '${p.name}'. ارتفع مخزون المستودع من ${p.stock} إلى ${updatedStock}.`);
        return {
          ...p,
          stock: updatedStock
        };
      }
      return p;
    }));
  };

  // Metrics calculators
  const metrics = {
    totalAuthorized: orders
      .filter(o => o.status === "PENDING_CONFIRMATION")
      .reduce((sum, o) => sum + o.total, 0),
    totalCaptured: orders
      .filter(o => o.status === "READY_FOR_SHIPPING" || o.status === "DELIVERED")
      .reduce((sum, o) => sum + o.total, 0),
    lowStockCount: products.filter(p => p.stock <= 3).length,
    liveDeliveriesCount: orders.filter(o => o.status === "READY_FOR_SHIPPING" && o.shippingStep < 3).length,
  };

  return (
    <AppContext.Provider value={{
      user,
      userProfile,
      authModalOpen,
      setAuthModalOpen,
      products,
      cart,
      cartOpen,
      setCartOpen,
      isDarkMode,
      setIsDarkMode,
      activeView,
      setActiveView,
      storefrontTab,
      setStorefrontTab,
      selectedProductId,
      setSelectedProductId,
      catalogCategory,
      setCatalogCategory,
      searchQuery,
      setSearchQuery,
      adminModule,
      setAdminModule,
      orders,
      webhooks,
      metrics,
      addToCart,
      removeFromCart,
      clearCart,
      checkoutCart,
      captureOrder,
      voidOrder,
      updateDeliveryStep,
      addNewProduct,
      updateProduct,
      ingestBulkStock,
      logWebhook,
      addToast,
      wishlist,
      toggleWishlist,
      fetchProfile
    }}>
      {children}
      
      {/* Global Toast Container */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
        {toasts.map(toast => (
          <div 
            key={toast.id} 
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border animate-slide-up ${
              toast.type === 'success' 
                ? 'bg-green-50/90 border-green-200 text-green-800 dark:bg-green-900/90 dark:border-green-800 dark:text-green-100' 
                : 'bg-premium-card border-premium-border text-premium-text dark:border-slate-700'
            } backdrop-blur-md min-w-[250px]`}
          >
            <div className={`w-2 h-2 rounded-full ${toast.type === 'success' ? 'bg-green-500' : 'bg-premium-accent'}`}></div>
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
