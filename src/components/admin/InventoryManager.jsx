import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Plus, Barcode, AlertTriangle, Layers, Loader2, Edit, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const InventoryManager = () => {
  const { products, addNewProduct, updateProduct, ingestBulkStock, addToast } = useApp();

  // Add Product Form States
  const [cat, setCat] = useState('phones');
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [price, setPrice] = useState('');
  const [discount, setDiscount] = useState('');
  const [stock, setStock] = useState('');
  const [image, setImage] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [desc, setDesc] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  
  // Spec inputs
  const [screenSize, setScreenSize] = useState('');
  const [processor, setProcessor] = useState('');
  const [ramOpts, setRamOpts] = useState('8 GB, 16 GB');
  const [storageOpts, setStorageOpts] = useState('256 GB, 512 GB');
  
  // Game spec inputs
  const [platform, setPlatform] = useState('PS5');
  const [genre, setGenre] = useState('Action');
  const [year, setYear] = useState('2024');

  // Scanner states
  const [scanText, setScanText] = useState('');
  const [scanTargetId, setScanTargetId] = useState(products[0]?.id || '');

  // Message notifications
  const [formSuccess, setFormSuccess] = useState(false);
  const [scanSuccess, setScanSuccess] = useState(false);

  // Editing Product States
  const [editingProduct, setEditingProduct] = useState(null);
  const [editCat, setEditCat] = useState('phones');
  const [editName, setEditName] = useState('');
  const [editBrand, setEditBrand] = useState('');
  const [editPrice, setEditPrice] = useState(''); // regular price before discount
  const [editDiscount, setEditDiscount] = useState(''); // discount percentage
  const [editStock, setEditStock] = useState('');
  const [editImage, setEditImage] = useState('');
  const [editImageFile, setEditImageFile] = useState(null);
  const [editDesc, setEditDesc] = useState('');
  
  // Spec inputs for editing
  const [editScreenSize, setEditScreenSize] = useState('');
  const [editProcessor, setEditProcessor] = useState('');
  const [editRamOpts, setEditRamOpts] = useState('');
  const [editStorageOpts, setEditStorageOpts] = useState('');
  
  // Game spec inputs for editing
  const [editPlatform, setEditPlatform] = useState('PS5');
  const [editGenre, setEditGenre] = useState('Action');
  const [editYear, setEditYear] = useState('2024');

  const [editIsUploading, setEditIsUploading] = useState(false);

  const handleStartEdit = (product) => {
    setEditingProduct(product);
    setEditCat(product.category);
    setEditName(product.name);
    setEditBrand(product.brand);
    // If product has a discount, then originalPrice is the regular price, otherwise price is the regular price
    setEditPrice(product.originalPrice || product.price);
    setEditDiscount(product.discount || '');
    setEditStock(product.stock);
    setEditImage(product.image);
    setEditImageFile(null);
    setEditDesc(product.description || '');

    // specs
    if (product.category === 'phones' || product.category === 'laptops') {
      setEditScreenSize(product.specs?.["Screen Size"] || '');
      setEditProcessor(product.specs?.["Processor"] || '');
      setEditRamOpts(Array.isArray(product.specs?.["RAM Options"]) ? product.specs["RAM Options"].join(', ') : '');
      setEditStorageOpts(Array.isArray(product.specs?.["Storage Options"]) ? product.specs["Storage Options"].join(', ') : '');
    } else {
      setEditPlatform(product.specs?.["Platform"] || 'PS5');
      setEditGenre(product.specs?.["Genre"] || 'Action');
      setEditYear(product.specs?.["Release Year"] || '2024');
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editName || !editBrand || !editPrice || editStock === '') return;

    let imageUrl = editImage;
    if (editImageFile) {
      setEditIsUploading(true);
      try {
        const fileExt = editImageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(filePath, editImageFile);

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath);

        imageUrl = publicUrlData.publicUrl;
      } catch (error) {
        console.error("Error uploading image: ", error);
        addToast("فشل رفع الصورة: " + error.message, "error");
        setEditIsUploading(false);
        return;
      }
      setEditIsUploading(false);
    }

    const discountVal = editDiscount ? Number(editDiscount) : 0;
    const basePrice = Number(editPrice);
    const finalPrice = discountVal > 0 ? Math.round(basePrice * (1 - discountVal / 100)) : basePrice;
    const originalPrice = discountVal > 0 ? basePrice : null;

    let specs = {};
    if (editCat === 'phones' || editCat === 'laptops') {
      specs = {
        "Screen Size": editScreenSize || "Standard",
        "Processor": editProcessor || "Standard",
        "RAM Options": editRamOpts.split(',').map(r => r.trim()).filter(Boolean),
        "Storage Options": editStorageOpts.split(',').map(s => s.trim()).filter(Boolean),
        "StoragePriceDiff": editingProduct.specs?.StoragePriceDiff || {},
        "RAMPriceDiff": editingProduct.specs?.RAMPriceDiff || {}
      };
      // Populate mock diffs if empty
      if (specs["RAM Options"].length > 0 && Object.keys(specs["RAMPriceDiff"]).length === 0) {
        specs["RAM Options"].forEach((r, idx) => {
          if (idx > 0) specs["RAMPriceDiff"][r] = idx * 100;
        });
      }
      if (specs["Storage Options"].length > 0 && Object.keys(specs["StoragePriceDiff"]).length === 0) {
        specs["Storage Options"].forEach((s, idx) => {
          if (idx > 0) specs["StoragePriceDiff"][s] = idx * 150;
        });
      }
    } else {
      specs = {
        "Platform": editPlatform,
        "Genre": editGenre,
        "Release Year": editYear
      };
    }

    const success = await updateProduct(editingProduct.id, {
      category: editCat,
      name: editName,
      brand: editBrand,
      price: finalPrice,
      originalPrice,
      discount: discountVal > 0 ? discountVal : null,
      stock: Number(editStock),
      image: imageUrl,
      description: editDesc,
      specs
    });

    if (success) {
      setEditingProduct(null);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!name || !brand || !price || !stock) return;

    let imageUrl = image;

    if (imageFile) {
      setIsUploading(true);
      try {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(filePath, imageFile);

        if (uploadError) {
          throw uploadError;
        }

        const { data: publicUrlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath);

        imageUrl = publicUrlData.publicUrl;
      } catch (error) {
        console.error("Error uploading image: ", error);
        addToast("فشل رفع الصورة: " + error.message, "error");
        setIsUploading(false);
        return; // Don't proceed if upload fails
      }
      setIsUploading(false);
    }

    let specs = {};
    if (cat === 'phones' || cat === 'laptops') {
      specs = {
        "Screen Size": screenSize || "Standard",
        "Processor": processor || "Standard",
        "RAM Options": ramOpts.split(',').map(r => r.trim()).filter(Boolean),
        "Storage Options": storageOpts.split(',').map(s => s.trim()).filter(Boolean),
        "StoragePriceDiff": {},
        "RAMPriceDiff": {}
      };
      // Populate mock diffs
      specs["RAM Options"].forEach((r, idx) => {
        if (idx > 0) specs["RAMPriceDiff"][r] = idx * 100;
      });
      specs["Storage Options"].forEach((s, idx) => {
        if (idx > 0) specs["StoragePriceDiff"][s] = idx * 150;
      });
    } else {
      specs = {
        "Platform": platform,
        "Genre": genre,
        "Release Year": year
      };
    }

    const discountVal = discount ? Number(discount) : 0;
    const basePrice = Number(price);
    const finalPrice = discountVal > 0 ? Math.round(basePrice * (1 - discountVal / 100)) : basePrice;
    const originalPrice = discountVal > 0 ? basePrice : null;

    addNewProduct({
      category: cat,
      name,
      brand,
      price: finalPrice,
      originalPrice,
      discount: discountVal > 0 ? discountVal : null,
      stock,
      image: imageUrl,
      description: desc,
      specs
    });

    // Reset Form
    setName('');
    setBrand('');
    setPrice('');
    setDiscount('');
    setStock('');
    setImage('');
    setImageFile(null);
    setDesc('');
    setScreenSize('');
    setProcessor('');
    
    setFormSuccess(true);
    setTimeout(() => setFormSuccess(false), 3000);
  };

  const handleIngestScan = (e) => {
    e.preventDefault();
    if (!scanText.trim() || !scanTargetId) return;

    ingestBulkStock(scanText, scanTargetId);
    setScanText('');
    
    setScanSuccess(true);
    setTimeout(() => setScanSuccess(false), 3000);
  };

  // Low stock calculation
  const lowStockItems = products.filter(p => p.stock <= 3);

  return (
    <div className="space-y-8">
      {/* Module Title */}
      <div>
        <span className="text-[10px] font-bold tracking-widest text-premium-muted uppercase">المستودع والمخزون</span>
        <h2 className="text-xl font-normal text-premium-text">التحكم في المخزون والإدخال</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Add Product Form (7 Cols) */}
        <section className="lg:col-span-7 bg-premium-card border border-premium-border rounded-lg p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-premium-border pb-3">
            <h3 className="text-xs font-semibold text-premium-text uppercase tracking-wider flex items-center gap-2">
              <Plus size={14} />
              إضافة منتج للكتالوج
            </h3>
            {formSuccess && (
              <span className="text-[10px] font-semibold text-zinc-500 bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded">
                تم حفظ المنتج بنجاح
              </span>
            )}
          </div>

          <form onSubmit={handleAddProduct} className="space-y-4 text-xs">
            {/* Row 1 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">الفئة النشطة</label>
                <select 
                  value={cat} 
                  onChange={(e) => setCat(e.target.value)} 
                  className="premium-input text-xs"
                >
                  <option value="phones">الجوالات الذكية</option>
                  <option value="laptops">اللابتوبات</option>
                  <option value="gaming">ألعاب الفيديو</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">العلامة التجارية / الشركة المصنعة</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Sony, Apple, Samsung" 
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="premium-input text-xs" 
                />
              </div>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="form-group sm:col-span-2">
                <label className="form-label">اسم المنتج</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. PlayStation 5 Pro" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="premium-input text-xs" 
                />
              </div>
              <div className="form-group">
                <label className="form-label">السعر الأساسي ($)</label>
                <input 
                  type="number" 
                  required
                  min="1"
                  placeholder="e.g. 599" 
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="premium-input text-xs" 
                />
              </div>
              <div className="form-group">
                <label className="form-label">الخصم (%)</label>
                <input 
                  type="number" 
                  min="0"
                  max="99"
                  placeholder="e.g. 20" 
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="premium-input text-xs" 
                />
              </div>
            </div>

            {/* Row 3 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="form-group">
                <label className="form-label">المخزون الأولي في المستودع</label>
                <input 
                  type="number" 
                  required
                  min="0"
                  placeholder="e.g. 10" 
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="premium-input text-xs" 
                />
              </div>
              <div className="form-group sm:col-span-2">
                <label className="form-label">صورة المنتج (رفع من الجهاز أو رابط خارجي)</label>
                <div className="flex items-center gap-2">
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files[0])}
                    className="premium-input text-[11px] flex-grow file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-[10px] file:font-semibold file:bg-premium-accent file:text-white hover:file:bg-premium-accent/80" 
                  />
                  <input 
                    type="url" 
                    placeholder="رابط صورة خارجي" 
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    className="premium-input text-xs flex-grow" 
                  />
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label">وصف المنتج</label>
              <textarea 
                placeholder="Write summary specification details..." 
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                rows={2}
                className="premium-input text-xs resize-none" 
              />
            </div>

            {/* Conditional Specs Box */}
            <div className="p-4 bg-premium-bg rounded border border-premium-border space-y-3">
              <span className="text-[10px] font-bold text-premium-text uppercase tracking-wider block">المواصفات الخاصة بالفئة</span>
              
              {(cat === 'phones' || cat === 'laptops') ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label">تفاصيل الشاشة</label>
                    <input 
                      type="text" 
                      placeholder="e.g. 6.7 inches Super Retina" 
                      value={screenSize}
                      onChange={(e) => setScreenSize(e.target.value)}
                      className="premium-input text-[11px]" 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">نوع المعالج</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Apple A17 Pro" 
                      value={processor}
                      onChange={(e) => setProcessor(e.target.value)}
                      className="premium-input text-[11px]" 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">خيارات الذاكرة (مفصولة بفاصلة)</label>
                    <input 
                      type="text" 
                      placeholder="8 GB, 16 GB, 32 GB" 
                      value={ramOpts}
                      onChange={(e) => setRamOpts(e.target.value)}
                      className="premium-input text-[11px]" 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">خيارات التخزين (مفصولة بفاصلة)</label>
                    <input 
                      type="text" 
                      placeholder="256 GB, 512 GB, 1 TB" 
                      value={storageOpts}
                      onChange={(e) => setStorageOpts(e.target.value)}
                      className="premium-input text-[11px]" 
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="form-group">
                    <label className="form-label">المنصة (مثل PS5)</label>
                    <input 
                      type="text" 
                      placeholder="PS5, Xbox, PC" 
                      value={platform}
                      onChange={(e) => setPlatform(e.target.value)}
                      className="premium-input text-[11px]" 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">النوع (مثل RPG)</label>
                    <input 
                      type="text" 
                      placeholder="RPG, Action, Console" 
                      value={genre}
                      onChange={(e) => setGenre(e.target.value)}
                      className="premium-input text-[11px]" 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">سنة الإصدار</label>
                    <input 
                      type="number" 
                      placeholder="2024" 
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="premium-input text-[11px]" 
                    />
                  </div>
                </div>
              )}
            </div>

            <button 
              type="submit" 
              disabled={isUploading}
              className="premium-btn premium-btn-primary w-full py-2.5 flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {isUploading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isUploading ? 'جاري الرفع والإضافة...' : 'إضافة المنتج للمتجر'}
            </button>
          </form>
        </section>

        {/* Right Side: Bulk Ingestion Scan & Warehouse alerts (5 Cols) */}
        <div className="lg:col-span-5 space-y-8 flex flex-col">
          {/* Barcode/IMEI Scanner Ingestion */}
          <section className="bg-premium-card border border-premium-border rounded-lg p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-premium-border pb-3">
              <h3 className="text-xs font-semibold text-premium-text uppercase tracking-wider flex items-center gap-2">
                <Barcode size={14} />
                إدخال كميات عبر ماسح الباركود
              </h3>
              {scanSuccess && (
                <span className="text-[10px] text-zinc-500 bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded">
                  تم تحديث المخزون
                </span>
              )}
            </div>

            <form onSubmit={handleIngestScan} className="space-y-4 text-xs">
              <div className="form-group">
                <label className="form-label">اختر المنتج المستهدف للإدخال</label>
                <select
                  value={scanTargetId}
                  onChange={(e) => setScanTargetId(e.target.value)}
                  className="premium-input text-xs"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.brand} {p.name} ({p.stock} في المخزون)</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <div className="flex justify-between items-baseline mb-1">
                  <label className="form-label">مسح / إدخال الأرقام التسلسلية (رقم واحد لكل سطر)</label>
                  <span className="text-[9px] text-premium-muted">IMEI-358914 أو SN-XXXX</span>
                </div>
                <textarea
                  rows={4}
                  required
                  placeholder="Scan serials here...&#10;SN-APL-8829402&#10;SN-APL-8829403&#10;SN-APL-8829404"
                  value={scanText}
                  onChange={(e) => setScanText(e.target.value)}
                  className="premium-input font-mono text-[11px] resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full premium-btn premium-btn-secondary py-2 text-xs font-semibold flex justify-center items-center gap-2"
              >
                إدخال الأرقام التسلسلية الممسوحة
              </button>
            </form>
          </section>

          {/* Warehouse Low Stock Warnings */}
          <section className="bg-premium-card border border-premium-border rounded-lg p-6 shadow-sm flex-grow space-y-4">
            <div className="border-b border-premium-border pb-3">
              <h3 className="text-xs font-semibold text-premium-text uppercase tracking-wider flex items-center gap-2">
                <AlertTriangle size={14} className="text-zinc-500" />
                تنبيهات انخفاض مخزون المستودع
              </h3>
            </div>

            {lowStockItems.length === 0 ? (
              <p className="text-[10px] text-premium-muted font-light text-center py-6">
                جميع المنتجات في الكتالوج متوفرة بكميات كافية.
              </p>
            ) : (
              <div className="border border-premium-border rounded overflow-hidden">
                <table className="w-full text-left text-[10px] border-collapse">
                  <thead>
                    <tr className="bg-premium-bg border-b border-premium-border text-premium-text">
                      <th className="p-2 font-semibold">المنتج</th>
                      <th className="p-2 font-semibold">العلامة التجارية</th>
                      <th className="p-2 font-semibold text-right">المخزون المتاح</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStockItems.map((item) => (
                      <tr key={item.id} className="border-b border-premium-border last:border-0 hover:bg-premium-bg/50">
                        <td className="p-2 font-medium text-premium-text truncate max-w-[120px]">{item.name}</td>
                        <td className="p-2 text-premium-muted">{item.brand}</td>
                        <td className="p-2 text-right font-bold text-red-500">{item.stock} وحدة</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Existing Products Management Table */}
      <section className="bg-premium-card border border-premium-border rounded-lg p-6 shadow-sm space-y-4">
        <div className="border-b border-premium-border pb-3 flex justify-between items-center">
          <h3 className="text-xs font-semibold text-premium-text uppercase tracking-wider flex items-center gap-2">
            <Layers size={14} />
            إدارة وتعديل المنتجات الحالية
          </h3>
          <span className="text-[10px] text-premium-muted">إجمالي المنتجات: {products.length}</span>
        </div>

        <div className="overflow-x-auto border border-premium-border rounded">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-premium-bg border-b border-premium-border text-premium-text text-[10px] font-bold uppercase tracking-wider">
                <th className="p-3 text-right">الصورة</th>
                <th className="p-3 text-right">المنتج</th>
                <th className="p-3 text-right">الفئة</th>
                <th className="p-3 text-right">العلامة التجارية</th>
                <th className="p-3 text-right">السعر ($)</th>
                <th className="p-3 text-right">الخصم (%)</th>
                <th className="p-3 text-right">المخزون</th>
                <th className="p-3 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const isDiscounted = !!product.discount && !!product.originalPrice;
                return (
                  <tr key={product.id} className="border-b border-premium-border last:border-0 hover:bg-premium-bg/40 text-premium-text transition-colors">
                    <td className="p-3">
                      <img src={product.image} alt={product.name} className="w-10 h-10 object-contain rounded bg-white border border-premium-border p-1" />
                    </td>
                    <td className="p-3 font-semibold text-right max-w-[200px] truncate">{product.name}</td>
                    <td className="p-3 text-right">
                      {product.category === 'phones' ? 'الجوالات' : product.category === 'laptops' ? 'اللابتوبات' : 'ألعاب الفيديو'}
                    </td>
                    <td className="p-3 text-right text-premium-muted">{product.brand}</td>
                    <td className="p-3 text-right">
                      {isDiscounted ? (
                        <div className="flex flex-col items-end">
                          <span className="font-bold text-premium-accent">${product.price}</span>
                          <span className="text-[10px] text-premium-muted line-through">${product.originalPrice}</span>
                        </div>
                      ) : (
                        <span className="font-bold">${product.price}</span>
                      )}
                    </td>
                    <td className="p-3 text-right text-premium-muted font-bold">
                      {product.discount ? `${product.discount}%` : '-'}
                    </td>
                    <td className="p-3 text-right">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        product.stock <= 3 
                          ? 'bg-red-500/10 text-red-500 border border-red-500/20' 
                          : 'bg-premium-accent/10 text-premium-text border border-premium-border'
                      }`}>
                        {product.stock} وحدات
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => handleStartEdit(product)}
                        className="px-3 py-1 bg-premium-accent text-white text-[10px] font-bold rounded-full hover:bg-premium-accent/80 transition-colors shadow-sm cursor-pointer"
                      >
                        تعديل
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-premium-text">
          <div className="bg-premium-card border border-premium-border w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden relative max-h-[90vh] flex flex-col animate-fade-in">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-premium-border flex justify-between items-center bg-premium-card">
              <div className="flex items-center gap-2">
                <Edit className="w-5 h-5 text-premium-accent" />
                <h3 className="text-sm font-semibold">تعديل المنتج: {editingProduct.brand} {editingProduct.name}</h3>
              </div>
              <button 
                onClick={() => setEditingProduct(null)}
                className="p-1 text-premium-text/60 hover:text-premium-text hover:bg-premium-bg rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Scrollable Form */}
            <form onSubmit={handleSaveEdit} className="p-6 overflow-y-auto space-y-4 text-xs flex-grow">
              
              {/* Row 1: Category & Brand */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label font-bold text-premium-text">الفئة</label>
                  <select 
                    value={editCat} 
                    onChange={(e) => setEditCat(e.target.value)} 
                    className="premium-input text-xs"
                  >
                    <option value="phones">الجوالات الذكية</option>
                    <option value="laptops">اللابتوبات</option>
                    <option value="gaming">ألعاب الفيديو</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label font-bold text-premium-text">العلامة التجارية / الشركة المصنعة</label>
                  <input 
                    type="text" 
                    required
                    value={editBrand}
                    onChange={(e) => setEditBrand(e.target.value)}
                    className="premium-input text-xs" 
                  />
                </div>
              </div>

              {/* Row 2: Name, Price, Discount, Stock */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="form-group sm:col-span-2">
                  <label className="form-label font-bold text-premium-text">اسم المنتج</label>
                  <input 
                    type="text" 
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="premium-input text-xs" 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label font-bold text-premium-text">السعر الأساسي ($)</label>
                  <input 
                    type="number" 
                    required
                    min="1"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="premium-input text-xs" 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label font-bold text-premium-text">الخصم (%)</label>
                  <input 
                    type="number" 
                    min="0"
                    max="99"
                    placeholder="بدون خصم"
                    value={editDiscount}
                    onChange={(e) => setEditDiscount(e.target.value)}
                    className="premium-input text-xs" 
                  />
                </div>
              </div>

              {/* Discount Realtime Preview */}
              {editPrice && editDiscount && Number(editDiscount) > 0 && (
                <div className="p-3 bg-premium-accent/5 border border-premium-accent/20 rounded flex justify-between items-center animate-fade-in">
                  <span className="font-semibold text-premium-muted">سعر البيع بعد الخصم:</span>
                  <span className="font-bold text-base text-premium-accent">
                    ${Math.round(Number(editPrice) * (1 - Number(editDiscount) / 100))} 
                    <span className="text-[10px] text-premium-muted ml-1.5 line-through">${editPrice}</span>
                  </span>
                </div>
              )}

              {/* Row 3: Stock & Image upload */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="form-group">
                  <label className="form-label font-bold text-premium-text">المخزون المتوفر</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    value={editStock}
                    onChange={(e) => setEditStock(e.target.value)}
                    className="premium-input text-xs" 
                  />
                </div>
                <div className="form-group sm:col-span-2">
                  <label className="form-label font-bold text-premium-text">صورة المنتج</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => setEditImageFile(e.target.files[0])}
                      className="premium-input text-[11px] flex-grow file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-[10px] file:font-semibold file:bg-premium-accent file:text-white hover:file:bg-premium-accent/80" 
                    />
                    <input 
                      type="url" 
                      placeholder="رابط صورة خارجي" 
                      value={editImage}
                      onChange={(e) => setEditImage(e.target.value)}
                      className="premium-input text-xs flex-grow" 
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="form-group">
                <label className="form-label font-bold text-premium-text">وصف المنتج</label>
                <textarea 
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  rows={3}
                  className="premium-input text-xs resize-none" 
                />
              </div>

              {/* Conditional Specs Box */}
              <div className="p-4 bg-premium-bg rounded border border-premium-border space-y-3">
                <span className="text-[10px] font-bold text-premium-text uppercase tracking-wider block">المواصفات الخاصة بالفئة</span>
                
                {(editCat === 'phones' || editCat === 'laptops') ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="form-group">
                      <label className="form-label text-premium-text">تفاصيل الشاشة</label>
                      <input 
                        type="text" 
                        value={editScreenSize}
                        onChange={(e) => setEditScreenSize(e.target.value)}
                        className="premium-input text-[11px]" 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label text-premium-text">نوع المعالج</label>
                      <input 
                        type="text" 
                        value={editProcessor}
                        onChange={(e) => setEditProcessor(e.target.value)}
                        className="premium-input text-[11px]" 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label text-premium-text">خيارات الذاكرة (مفصولة بفاصلة)</label>
                      <input 
                        type="text" 
                        value={editRamOpts}
                        onChange={(e) => setEditRamOpts(e.target.value)}
                        className="premium-input text-[11px]" 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label text-premium-text">خيارات التخزين (مفصولة بفاصلة)</label>
                      <input 
                        type="text" 
                        value={editStorageOpts}
                        onChange={(e) => setEditStorageOpts(e.target.value)}
                        className="premium-input text-[11px]" 
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="form-group">
                      <label className="form-label text-premium-text">المنصة</label>
                      <input 
                        type="text" 
                        value={editPlatform}
                        onChange={(e) => setEditPlatform(e.target.value)}
                        className="premium-input text-[11px]" 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label text-premium-text">النوع</label>
                      <input 
                        type="text" 
                        value={editGenre}
                        onChange={(e) => setEditGenre(e.target.value)}
                        className="premium-input text-[11px]" 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label text-premium-text">سنة الإصدار</label>
                      <input 
                        type="number" 
                        value={editYear}
                        onChange={(e) => setEditYear(e.target.value)}
                        className="premium-input text-[11px]" 
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer / Buttons */}
              <div className="flex gap-3 pt-4 border-t border-premium-border bg-premium-card justify-end">
                <button 
                  type="button" 
                  onClick={() => setEditingProduct(null)}
                  className="premium-btn premium-btn-secondary px-6 py-2 cursor-pointer"
                >
                  إلغاء
                </button>
                <button 
                  type="submit" 
                  disabled={editIsUploading}
                  className="premium-btn premium-btn-primary px-8 py-2 flex items-center gap-2 disabled:opacity-70 cursor-pointer font-bold"
                >
                  {editIsUploading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editIsUploading ? 'جاري الحفظ...' : 'حفظ التعديلات'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryManager;
