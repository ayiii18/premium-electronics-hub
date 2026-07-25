export const initialProducts = [
  // Mobile Phones
  {
    id: "phone-1",
    category: "phones",
    categoryAr: "الجوالات",
    name: "ايفون 15 برو ماكس",
    brand: "Apple",
    price: 1199,
    originalPrice: 1299,
    discount: 8,
    image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=600&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?q=80&w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop"
    ],
    rating: 4.9,
    reviews: 142,
    stock: 8,
    specs: {
      "Screen Size": "6.7 بوصة OLED",
      "Processor": "Apple A17 Pro (3nm)",
      "RAM Options": ["8 GB"],
      "Storage Options": ["256 GB", "512 GB", "1 TB"],
      "StoragePriceDiff": { "256 GB": 0, "512 GB": 200, "1 TB": 400 },
      "Camera": "48 ميجابكسل رئيسية + 12 تقريب + 12 واسعة",
      "Battery": "4441 mAh",
      "Weight": "221g"
    },
    description: "استمتع بتجربة أيفون المثالية مع تصميم من التيتانيوم، وشريحة A17 Pro الثورية، وزر الإجراءات القابل للتخصيص، وأقوى نظام كاميرا في تاريخ الأيفون."
  },
  {
    id: "phone-2",
    category: "phones",
    categoryAr: "الجوالات",
    name: "سامسونج جالكسي S24 الترا",
    brand: "Samsung",
    price: 1249,
    image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=600&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1580927751497-69f91a054f7f?q=80&w=600&auto=format&fit=crop"
    ],
    rating: 4.8,
    reviews: 98,
    stock: 12,
    specs: {
      "Screen Size": "6.8 بوصة Dynamic AMOLED 2X",
      "Processor": "Snapdragon 8 Gen 3 for Galaxy",
      "RAM Options": ["12 GB"],
      "Storage Options": ["256 GB", "512 GB"],
      "StoragePriceDiff": { "256 GB": 0, "512 GB": 150 },
      "Camera": "200 ميجابكسل رئيسية + 50 تقريب",
      "Battery": "5000 mAh",
      "Weight": "232g"
    },
    description: "مرحباً بك في عصر الذكاء الاصطناعي للهواتف. مع Galaxy S24 Ultra، يمكنك إطلاق العنان لمستويات جديدة كلياً من الإبداع والإنتاجية."
  },
  {
    id: "phone-3",
    category: "phones",
    categoryAr: "الجوالات",
    name: "جوجل بيكسل 8 برو",
    brand: "Google",
    price: 799,
    originalPrice: 999,
    discount: 20,
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=600&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=600&auto=format&fit=crop"
    ],
    rating: 4.7,
    reviews: 64,
    stock: 3,
    specs: {
      "Screen Size": "6.7 بوصة Super Actua",
      "Processor": "Google Tensor G3",
      "RAM Options": ["12 GB"],
      "Storage Options": ["128 GB", "256 GB"],
      "StoragePriceDiff": { "128 GB": 0, "256 GB": 100 },
      "Camera": "50 ميجابكسل رئيسية + 48 تقريب + 48 واسعة",
      "Battery": "5050 mAh",
      "Weight": "213g"
    },
    description: "الهاتف الاحترافي من جوجل. يجمع بين أفضل تقنيات الذكاء الاصطناعي وكاميرا بيكسل المتطورة لمساعدتك في إنجاز مهامك بشكل أسرع."
  },

  // Laptops
  {
    id: "laptop-1",
    category: "laptops",
    categoryAr: "اللابتوبات",
    name: "ماك بوك برو 16 بوصة M3 Max",
    brand: "Apple",
    price: 3499,
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=600&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?q=80&w=600&auto=format&fit=crop"
    ],
    rating: 4.95,
    reviews: 53,
    stock: 5,
    specs: {
      "Screen Size": "16.2 بوصة Liquid Retina XDR",
      "Processor": "Apple M3 Max (16-core CPU)",
      "RAM Options": ["36 GB", "48 GB", "128 GB"],
      "RAMPriceDiff": { "36 GB": 0, "48 GB": 200, "128 GB": 1000 },
      "Storage Options": ["1 TB", "2 TB"],
      "StoragePriceDiff": { "1 TB": 0, "2 TB": 400 },
      "Graphics": "40-core GPU",
      "Battery Life": "حتى 22 ساعة",
      "Weight": "2.16kg"
    },
    description: "ماك بوك برو يحلق عالياً مع شريحة M3 Max. مبني بتقنية 3 نانومتر ليقدم الأداء الأقوى والأكثر تطوراً في الحواسيب الشخصية."
  },
  {
    id: "laptop-2",
    category: "laptops",
    categoryAr: "اللابتوبات",
    name: "أسوس روج زيفيرس G14",
    brand: "ASUS",
    price: 1599,
    originalPrice: 1999,
    discount: 20,
    image: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?q=80&w=600&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1603302576837-37561b2e2302?q=80&w=600&auto=format&fit=crop"
    ],
    rating: 4.6,
    reviews: 41,
    stock: 2,
    specs: {
      "Screen Size": "14 بوصة ROG Nebula OLED",
      "Processor": "AMD Ryzen 9 8945HS",
      "RAM Options": ["16 GB", "32 GB"],
      "RAMPriceDiff": { "16 GB": 0, "32 GB": 150 },
      "Storage Options": ["1 TB"],
      "StoragePriceDiff": { "1 TB": 0 },
      "Graphics": "NVIDIA GeForce RTX 4070",
      "Battery Life": "حتى 10 ساعات",
      "Weight": "1.50kg"
    },
    description: "تتلاقى القوة مع سهولة الحمل في جهاز Zephyrus G14 المذهل. يتميز بهيكل من الألمنيوم وشاشة OLED ساحرة."
  },
  {
    id: "laptop-3",
    category: "laptops",
    categoryAr: "اللابتوبات",
    name: "ديل XPS 13 بلس",
    brand: "Dell",
    price: 1399,
    image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?q=80&w=600&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?q=80&w=600&auto=format&fit=crop"
    ],
    rating: 4.5,
    reviews: 29,
    stock: 7,
    specs: {
      "Screen Size": "13.4 بوصة InfinityEdge 4K",
      "Processor": "Intel Core i7-1360P",
      "RAM Options": ["16 GB", "32 GB"],
      "RAMPriceDiff": { "16 GB": 0, "32 GB": 200 },
      "Storage Options": ["512 GB", "1 TB"],
      "StoragePriceDiff": { "512 GB": 0, "1 TB": 150 },
      "Graphics": "Intel Iris Xe Graphics",
      "Battery Life": "حتى 14 ساعة",
      "Weight": "1.24kg"
    },
    description: "لابتوب XPS الأكثر قوة بقياس 13 بوصة يقدم أداءً مضاعفاً. يتميز بلوحة لمس زجاجية خفية وتصميم ثوري."
  },

  // Video Games & Gaming Gear
  {
    id: "game-1",
    category: "gaming",
    categoryAr: "ألعاب الفيديو",
    name: "بلايستيشن 5 سليم",
    brand: "Sony",
    price: 499,
    image: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?q=80&w=600&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?q=80&w=600&auto=format&fit=crop"
    ],
    rating: 4.85,
    reviews: 255,
    stock: 14,
    specs: {
      "Platform": "PS5",
      "Genre": "أجهزة كونسول",
      "Release Year": "2023",
      "Storage Capacity": "1 تيرابايت SSD",
      "HDR Support": "نعم، حتى 120 إطار",
      "Includes": "ذراع تحكم DualSense"
    },
    description: "استمتع بتحميل فائق السرعة مع قرص SSD فائق السرعة، وانغماس أعمق مع دعم الاستجابة اللمسية والصوت ثلاثي الأبعاد."
  },
  {
    id: "game-2",
    category: "gaming",
    categoryAr: "ألعاب الفيديو",
    name: "لعبة إلدن رينج: توسعة شادو أوف ذا إردتري",
    brand: "FromSoftware",
    price: 79,
    image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=600&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=600&auto=format&fit=crop"
    ],
    rating: 4.9,
    reviews: 840,
    stock: 25,
    specs: {
      "Platform": "PS5, Xbox, PC",
      "Genre": "أكشن و RPG",
      "Release Year": "2024",
      "Developer": "FromSoftware",
      "Publisher": "Bandai Namco",
      "Multiplayer": "تعاوني / تنافسي"
    },
    description: "توسعة تقدم قصة جديدة كلياً تدور أحداثها في أرض الظل، مليئة بالغموض، والسراديب الخطرة، والأعداء الجدد."
  },
  {
    id: "game-3",
    category: "gaming",
    categoryAr: "ألعاب الفيديو",
    name: "كيبورد أبيكس الميكانيكي للألعاب",
    brand: "SteelSeries",
    price: 179,
    originalPrice: 199,
    discount: 10,
    image: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=600&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=600&auto=format&fit=crop"
    ],
    rating: 4.75,
    reviews: 122,
    stock: 1, // Low stock alert
    specs: {
      "Platform": "PC, Mac, Xbox, PS5",
      "Genre": "اكسسوارات الألعاب",
      "Release Year": "2023",
      "Switch Type": "مفاتيح HyperMagnetic",
      "Layout": "TKL (بدون أرقام جانبية)",
      "Connectivity": "سلك USB-C قابل للفصل"
    },
    description: "أسرع كيبورد في العالم. يمكنك تخصيص نقطة الاستجابة وتعيين إجراءين في مفتاح واحد لتجربة لعب لا تضاهى."
  }
];
