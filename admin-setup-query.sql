-- ========================================================
-- 1. تحديث الـ Trigger لجعل الحسابات الثلاثة تأخذ صلاحية الأدمن تلقائياً عند التسجيل
-- ========================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'full_name', 
    CASE 
      WHEN LOWER(new.email) IN ('admin1@teco.com', 'admin2@teco.com', 'admin3@teco.com', 'admin@teco.com') THEN 'admin'
      ELSE 'customer'
    END
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ========================================================
-- 2. ترقية الحسابات الحالية (إذا كانت قد سجلت بالفعل) إلى أدمن
-- ========================================================
UPDATE public.profiles
SET role = 'admin'
WHERE LOWER(email) IN ('admin1@teco.com', 'admin2@teco.com', 'admin3@teco.com', 'admin@teco.com');

-- ========================================================
-- 3. حل مشكلة التكرار اللانهائي (Infinite Recursion) في سياسات الأمان (RLS)
-- ========================================================

-- إزالة السياسات القديمة المسببة للتكرار اللانهائي
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can modify products" ON public.products;
DROP POLICY IF EXISTS "Users can read own orders" ON public.orders;
DROP POLICY IF EXISTS "Admins can update all orders" ON public.orders;
DROP POLICY IF EXISTS "Users can view own order items" ON public.order_items;
DROP POLICY IF EXISTS "Admins have full access to logs" ON public.system_logs;
DROP POLICY IF EXISTS "Admins can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete images" ON storage.objects;

-- إنشاء دالة التحقق من دور المسؤول (Admin) مع صلاحية SECURITY DEFINER لتجنب التكرار اللانهائي
CREATE OR REPLACE FUNCTION public.check_is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- إعادة إنشاء السياسات باستخدام الدالة الجديدة
-- سياسات جدول الملفات الشخصية (profiles)
CREATE POLICY "Admins can view all profiles" ON public.profiles 
  FOR SELECT USING (public.check_is_admin());

-- سياسات جدول المنتجات (products)
CREATE POLICY "Admins can modify products" ON public.products 
  FOR ALL USING (public.check_is_admin());

-- سياسات جدول الطلبات (orders)
CREATE POLICY "Users can read own orders" ON public.orders 
  FOR SELECT USING (auth.uid() = user_id OR public.check_is_admin());

CREATE POLICY "Admins can update all orders" ON public.orders 
  FOR UPDATE USING (public.check_is_admin());

-- سياسات تفاصيل الطلبات (order_items)
CREATE POLICY "Users can view own order items" ON public.order_items 
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders WHERE public.orders.id = order_items.order_id AND public.orders.user_id = auth.uid()) 
    OR public.check_is_admin()
  );

-- سياسات سجلات النظام (system_logs)
CREATE POLICY "Admins have full access to logs" ON public.system_logs 
  FOR ALL USING (public.check_is_admin());

-- سياسات وحدة التخزين (storage.objects)
CREATE POLICY "Admins can upload images" ON storage.objects 
  FOR INSERT WITH CHECK (
    bucket_id = 'product-images' AND public.check_is_admin()
  );

CREATE POLICY "Admins can delete images" ON storage.objects 
  FOR DELETE USING (
    bucket_id = 'product-images' AND public.check_is_admin()
  );

-- ========================================================
-- 4. إدراج المنتجات الافتراضية لجميع الأقسام (Seeding Products)
-- ========================================================

INSERT INTO public.products (id, category, categoryAr, name, brand, price, original_price, discount, rating, reviews, stock, image, images, specs, description)
VALUES 
  (
    'phone-1', 
    'phones', 
    'الجوالات', 
    'ايفون 15 برو ماكس', 
    'Apple', 
    1199, 
    1299, 
    8, 
    4.9, 
    142, 
    8, 
    'https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=600&auto=format&fit=crop', 
    ARRAY[
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop'
    ], 
    '{"Screen Size": "6.7 بوصة OLED", "Processor": "Apple A17 Pro (3nm)", "RAM Options": ["8 GB"], "Storage Options": ["256 GB", "512 GB", "1 TB"], "StoragePriceDiff": {"256 GB": 0, "512 GB": 200, "1 TB": 400}, "Camera": "48 ميجابكسل رئيسية + 12 تقريب + 12 واسعة", "Battery": "4441 mAh", "Weight": "221g"}'::jsonb, 
    'استمتع بتجربة أيفون المثالية مع تصميم من التيتانيوم، وشريحة A17 Pro الثورية، وزر الإجراءات القابل للتخصيص، وأقوى نظام كاميرا في تاريخ الأيفون.'
  ),
  (
    'phone-2', 
    'phones', 
    'الجوالات', 
    'سامسونج جالكسي S24 الترا', 
    'Samsung', 
    1249, 
    NULL, 
    NULL, 
    4.8, 
    98, 
    12, 
    'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=600&auto=format&fit=crop', 
    ARRAY[
      'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1580927751497-69f91a054f7f?q=80&w=600&auto=format&fit=crop'
    ], 
    '{"Screen Size": "6.8 بوصة Dynamic AMOLED 2X", "Processor": "Snapdragon 8 Gen 3 for Galaxy", "RAM Options": ["12 GB"], "Storage Options": ["256 GB", "512 GB"], "StoragePriceDiff": {"256 GB": 0, "512 GB": 150}, "Camera": "200 ميجابكسل رئيسية + 50 تقريب", "Battery": "5000 mAh", "Weight": "232g"}'::jsonb, 
    'مرحباً بك في عصر الذكاء الاصطناعي للهواتف. مع Galaxy S24 Ultra، يمكنك إطلاق العنان لمستويات جديدة كلياً من الإبداع والإنتاجية.'
  ),
  (
    'phone-3', 
    'phones', 
    'الجوالات', 
    'جوجل بيكسل 8 برو', 
    'Google', 
    799, 
    999, 
    20, 
    4.7, 
    64, 
    3, 
    'https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=600&auto=format&fit=crop', 
    ARRAY[
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=600&auto=format&fit=crop'
    ], 
    '{"Screen Size": "6.7 بوصة Super Actua", "Processor": "Google Tensor G3", "RAM Options": ["12 GB"], "Storage Options": ["128 GB", "256 GB"], "StoragePriceDiff": {"128 GB": 0, "256 GB": 100}, "Camera": "50 ميجابكسل رئيسية + 48 تقريب + 48 واسعة", "Battery": "5050 mAh", "Weight": "213g"}'::jsonb, 
    'الهاتف الاحترافي من جوجل. يجمع بين أفضل تقنيات الذكاء الاصطناعي وكاميرا بيكسل المتطورة لمساعدتك في إنجاز مهامك بشكل أسرع.'
  ),
  (
    'laptop-1', 
    'laptops', 
    'اللابتوبات', 
    'ماك بوك برو 16 بوصة M3 Max', 
    'Apple', 
    3499, 
    NULL, 
    NULL, 
    4.95, 
    53, 
    5, 
    'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=600&auto=format&fit=crop', 
    ARRAY[
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?q=80&w=600&auto=format&fit=crop'
    ], 
    '{"Screen Size": "16.2 بوصة Liquid Retina XDR", "Graphics": "40-core GPU", "Weight": "2.16kg", "RAM Options": ["36 GB", "48 GB", "128 GB"], "Battery Life": "حتى 22 ساعة", "RAMPriceDiff": {"36 GB": 0, "48 GB": 200, "128 GB": 1000}, "Storage Options": ["1 TB", "2 TB"], "StoragePriceDiff": {"1 TB": 0, "2 TB": 400}}'::jsonb, 
    'ماك بوك برو يحلق عالياً مع شريحة M3 Max. مبني بتقنية 3 نانومتر ليقدم الأداء الأقوى والأكثر تطوراً في الحواسيب الشخصية.'
  ),
  (
    'laptop-2', 
    'laptops', 
    'اللابتوبات', 
    'أسوس روج زيفيرس G14', 
    'ASUS', 
    1599, 
    1999, 
    20, 
    4.6, 
    41, 
    2, 
    'https://images.unsplash.com/photo-1603302576837-37561b2e2302?q=80&w=600&auto=format&fit=crop', 
    ARRAY[
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?q=80&w=600&auto=format&fit=crop'
    ], 
    '{"Screen Size": "14 بوصة ROG Nebula OLED", "Graphics": "NVIDIA GeForce RTX 4070", "Weight": "1.50kg", "Processor": "AMD Ryzen 9 8945HS", "RAM Options": ["16 GB", "32 GB"], "Battery Life": "حتى 10 ساعات", "RAMPriceDiff": {"16 GB": 0, "32 GB": 150}, "Storage Options": ["1 TB"], "StoragePriceDiff": {"1 TB": 0}}'::jsonb, 
    'تتلاقى القوة مع سهولة الحمل في جهاز Zephyrus G14 المذهل. يتميز بهيكل من الألمنيوم وشاشة OLED ساحرة.'
  ),
  (
    'laptop-3', 
    'laptops', 
    'اللابتوبات', 
    'ديل XPS 13 بلس', 
    'Dell', 
    1399, 
    NULL, 
    NULL, 
    4.5, 
    29, 
    7, 
    'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?q=80&w=600&auto=format&fit=crop', 
    ARRAY[
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?q=80&w=600&auto=format&fit=crop'
    ], 
    '{"Screen Size": "13.4 بوصة InfinityEdge 4K", "Graphics": "Intel Iris Xe Graphics", "Weight": "1.24kg", "Processor": "Intel Core i7-1360P", "RAM Options": ["16 GB", "32 GB"], "Battery Life": "حتى 14 ساعة", "RAMPriceDiff": {"16 GB": 0, "32 GB": 200}, "Storage Options": ["512 GB", "1 TB"], "StoragePriceDiff": {"512 GB": 0, "1 TB": 150}}'::jsonb, 
    'لابتوب XPS الأكثر قوة بقياس 13 بوصة يقدم أداءً مضاعفاً. يتميز بلوحة لمس زجاجية خفية وتصميم ثوري.'
  ),
  (
    'game-1', 
    'gaming', 
    'ألعاب الفيديو', 
    'بلايستيشن 5 سليم', 
    'Sony', 
    499, 
    NULL, 
    NULL, 
    4.85, 
    255, 
    14, 
    'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?q=80&w=600&auto=format&fit=crop', 
    ARRAY[
      'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?q=80&w=600&auto=format&fit=crop'
    ], 
    '{"Platform": "PS5", "Genre": "أجهزة كونسول", "Includes": "ذراع تحكم DualSense", "Release Year": "2023", "HDR Support": "نعم، حتى 120 إطار", "Storage Capacity": "1 تيرابايت SSD"}'::jsonb, 
    'استمتع بتحميل فائق السرعة مع قرص SSD فائق السرعة، وانغماس أعمق مع دعم الاستجابة اللمسية والصوت ثلاثي الأبعاد.'
  ),
  (
    'game-2', 
    'gaming', 
    'ألعاب الفيديو', 
    'لعبة إلدن رينج: توسعة شادو أوف ذا إردتري', 
    'FromSoftware', 
    79, 
    NULL, 
    NULL, 
    4.9, 
    840, 
    25, 
    'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=600&auto=format&fit=crop', 
    ARRAY[
      'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=600&auto=format&fit=crop'
    ], 
    '{"Genre": "أكشن و RPG", "Platform": "PS5, Xbox, PC", "Developer": "FromSoftware", "Publisher": "Bandai Namco", "Multiplayer": "تعاوني / تنافسي", "Release Year": "2024"}'::jsonb, 
    'توسعة تقدم قصة جديدة كلياً تدور أحداثها في أرض الظل، مليئة بالغموض، والسراديب الخطرة، والأعداء الجدد.'
  ),
  (
    'game-3', 
    'gaming', 
    'ألعاب الفيديو', 
    'كيبورد أبيكس الميكانيكي للألعاب', 
    'SteelSeries', 
    179, 
    199, 
    10, 
    4.75, 
    122, 
    1, 
    'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=600&auto=format&fit=crop', 
    ARRAY[
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=600&auto=format&fit=crop'
    ], 
    '{"Genre": "اكسسوارات الألعاب", "Layout": "TKL (بدون أرقام جانبية)", "Platform": "PC, Mac, Xbox, PS5", "Switch Type": "مفاتيح HyperMagnetic", "Connectivity": "سلك USB-C قابل للفصل", "Release Year": "2023"}'::jsonb, 
    'أسرع كيبورد في العالم. يمكنك تخصيص نقطة الاستجابة وتعيين إجراءين في مفتاح واحد لتجربة لعب لا تضاهى.'
  )
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  categoryAr = EXCLUDED.categoryAr,
  name = EXCLUDED.name,
  brand = EXCLUDED.brand,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  discount = EXCLUDED.discount,
  rating = EXCLUDED.rating,
  reviews = EXCLUDED.reviews,
  stock = EXCLUDED.stock,
  image = EXCLUDED.image,
  images = EXCLUDED.images,
  specs = EXCLUDED.specs,
  description = EXCLUDED.description;


