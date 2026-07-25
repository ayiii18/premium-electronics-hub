-- ========================================================
-- إعداد قاعدة بيانات متجر الإلكترونيات (Supabase Schema)
-- يرجى نسخ هذا الكود ولصقه في تبويب SQL Editor في منصة Supabase
-- ========================================================

-- 1. حذف الجداول القديمة إن وجدت لتفادي التعارض (اختياري)
-- DROP TABLE IF EXISTS order_items;
-- DROP TABLE IF EXISTS orders;
-- DROP TABLE IF EXISTS products;
-- DROP TABLE IF EXISTS system_logs;

-- 2. إنشاء جدول المنتجات (products)
CREATE TABLE products (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  categoryAr TEXT,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  price NUMERIC NOT NULL,
  original_price NUMERIC,
  discount NUMERIC,
  rating NUMERIC DEFAULT 5.0,
  reviews INTEGER DEFAULT 1,
  stock INTEGER DEFAULT 10,
  image TEXT,
  images TEXT[],
  specs JSONB,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. إنشاء جدول الطلبات (orders)
CREATE TABLE orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  subtotal NUMERIC NOT NULL,
  discount NUMERIC DEFAULT 0,
  total NUMERIC NOT NULL,
  status TEXT DEFAULT 'PENDING_CONFIRMATION', -- PENDING_CONFIRMATION, READY_FOR_SHIPPING, DELIVERED, VOIDED
  shipping_step INTEGER DEFAULT 0, -- 0: المستودع, 1: قيد النقل, 2: في طريقها للتوصيل, 3: تم التوصيل
  serial_numbers TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. إنشاء جدول تفاصيل الطلبات (order_items)
CREATE TABLE order_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  product_id TEXT REFERENCES products(id) NOT NULL,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  price NUMERIC NOT NULL,
  specs TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. إنشاء جدول سجلات النظام (system_logs)
CREATE TABLE system_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  type TEXT NOT NULL, -- 'system', 'order', 'inventory', 'logistics', 'cart'
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ========================================================
-- تفعيل سياسات الأمان (Row Level Security - RLS)
-- ========================================================

-- تفعيل RLS على جميع الجداول
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_logs ENABLE ROW LEVEL SECURITY;

-- سياسات المنتجات (الكل يستطيع القراءة، والإضافة مؤقتاً للجميع للتجربة)
CREATE POLICY "Allow public read access to products" ON products FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to products" ON products FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access to products" ON products FOR UPDATE USING (true);

-- سياسات الطلبات (الكل يستطيع إضافة وقراءة الطلبات مؤقتاً للتجربة)
CREATE POLICY "Allow public all access to orders" ON orders FOR ALL USING (true);
CREATE POLICY "Allow public all access to order_items" ON order_items FOR ALL USING (true);

-- سياسات السجلات
CREATE POLICY "Allow public all access to system_logs" ON system_logs FOR ALL USING (true);

-- ========================================================
-- إضافة بعض البيانات المبدئية (اختياري لتجربة سريعة)
-- ========================================================
INSERT INTO products (id, category, categoryAr, name, brand, price, stock, image, images)
VALUES 
  ('phone-1', 'phones', 'الجوالات', 'iPhone 15 Pro Max', 'Apple', 1199, 50, 'https://images.unsplash.com/photo-1696446701796-da61225697cc?q=80&w=800&auto=format&fit=crop', ARRAY['https://images.unsplash.com/photo-1696446701796-da61225697cc?q=80&w=800&auto=format&fit=crop'])
ON CONFLICT (id) DO NOTHING;
