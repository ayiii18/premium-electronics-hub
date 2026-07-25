import React from 'react';
import { useApp } from '../../context/AppContext';
import { Landmark, CheckSquare, AlertTriangle, ShieldCheck, Activity } from 'lucide-react';

const Insights = () => {
  const { metrics, webhooks } = useApp();

  // Metric card parameters
  const cards = [
    {
      title: "إجمالي المبالغ المفوضة",
      value: `$${metrics.totalAuthorized.toLocaleString()}`,
      desc: "المبالغ المحجوزة على بطاقات العملاء",
      icon: Landmark,
      color: "border-zinc-300"
    },
    {
      title: "إجمالي الإيرادات المحصلة",
      value: `$${metrics.totalCaptured.toLocaleString()}`,
      desc: "المبالغ المحصلة بعد التأكيد",
      icon: ShieldCheck,
      color: "border-zinc-400"
    },
    {
      title: "المنتجات منخفضة المخزون",
      value: metrics.lowStockCount,
      desc: "المنتجات التي تقل عن حد التنبيه",
      icon: AlertTriangle,
      color: metrics.lowStockCount > 0 ? "border-zinc-500 animate-pulse bg-premium-bg" : "border-zinc-200"
    },
    {
      title: "شحنات قيد التوصيل",
      value: metrics.liveDeliveriesCount,
      desc: "الطلبات قيد الشحن والتوصيل حالياً",
      icon: Activity,
      color: "border-zinc-300"
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <span className="text-[10px] font-bold tracking-widest text-premium-muted uppercase">المقاييس التشغيلية</span>
        <h2 className="text-xl font-normal text-premium-text">نظرة عامة على تحليلات الأعمال</h2>
      </div>

      {/* Grid Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div 
              key={idx} 
              className={`bg-premium-card border p-6 rounded-lg shadow-sm flex flex-col justify-between ${card.color}`}
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold tracking-wider text-premium-muted uppercase block">{card.title}</span>
                  <span className="text-xl font-bold text-premium-text block">{card.value}</span>
                </div>
                <div className="w-8 h-8 rounded-full border border-premium-border flex items-center justify-center text-premium-muted bg-premium-bg">
                  <Icon size={14} />
                </div>
              </div>
              <p className="text-[10px] text-premium-muted font-light mt-4 leading-normal">
                {card.desc}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* SVG Visualization Chart (Left 7 Cols) */}
        <section className="lg:col-span-8 bg-premium-card border border-premium-border rounded-lg p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-premium-border pb-3">
            <h3 className="text-xs font-semibold text-premium-text uppercase tracking-wider">تحليلات مصادر الإيرادات</h3>
            <span className="text-[10px] text-premium-muted font-light">آخر 7 أيام (محاكاة)</span>
          </div>

          {/* SVG Line Chart */}
          <div className="relative">
            <svg viewBox="0 0 500 200" className="w-full h-auto overflow-visible">
              {/* Grids */}
              <line x1="40" y1="20" x2="480" y2="20" stroke="#E4E4E7" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="40" y1="70" x2="480" y2="70" stroke="#E4E4E7" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="40" y1="120" x2="480" y2="120" stroke="#E4E4E7" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="40" y1="170" x2="480" y2="170" stroke="#D4D4D8" strokeWidth="1" />

              {/* Y Axis Labels */}
              <text x="30" y="24" textAnchor="end" fontSize="8" fill="#A1A1AA" fontWeight="500">$5k</text>
              <text x="30" y="74" textAnchor="end" fontSize="8" fill="#A1A1AA" fontWeight="500">$3k</text>
              <text x="30" y="124" textAnchor="end" fontSize="8" fill="#A1A1AA" fontWeight="500">$1k</text>
              <text x="30" y="174" textAnchor="end" fontSize="8" fill="#A1A1AA" fontWeight="500">$0</text>

              {/* X Axis Labels */}
              <text x="50" y="186" textAnchor="middle" fontSize="8" fill="#A1A1AA">Mon</text>
              <text x="120" y="186" textAnchor="middle" fontSize="8" fill="#A1A1AA">Tue</text>
              <text x="190" y="186" textAnchor="middle" fontSize="8" fill="#A1A1AA">Wed</text>
              <text x="260" y="186" textAnchor="middle" fontSize="8" fill="#A1A1AA">Thu</text>
              <text x="330" y="186" textAnchor="middle" fontSize="8" fill="#A1A1AA">Fri</text>
              <text x="400" y="186" textAnchor="middle" fontSize="8" fill="#A1A1AA">Sat</text>
              <text x="470" y="186" textAnchor="middle" fontSize="8" fill="#A1A1AA">Sun</text>

              {/* Series 1: Authorized Hold Trend (Muted Gray Line) */}
              <polyline
                fill="none"
                stroke="#A1A1AA"
                strokeWidth="1.5"
                strokeDasharray="3 2"
                points="50,150 120,130 190,140 260,110 330,80 400,60 470,90"
              />

              {/* Series 2: Captured Settled Trend (Solid Accent Steel Gray Line) */}
              <polyline
                fill="none"
                stroke="#71717A"
                strokeWidth="2.5"
                points="50,165 120,150 190,155 260,130 330,95 400,80 470,110"
              />

              {/* Dots on Captured Line */}
              <circle cx="50" cy="165" r="3.5" fill="#71717A" stroke="#FFFFFF" strokeWidth="1" className="chart-line-dot cursor-pointer" />
              <circle cx="120" cy="150" r="3.5" fill="#71717A" stroke="#FFFFFF" strokeWidth="1" className="chart-line-dot cursor-pointer" />
              <circle cx="190" cy="155" r="3.5" fill="#71717A" stroke="#FFFFFF" strokeWidth="1" className="chart-line-dot cursor-pointer" />
              <circle cx="260" cy="130" r="3.5" fill="#71717A" stroke="#FFFFFF" strokeWidth="1" className="chart-line-dot cursor-pointer" />
              <circle cx="330" cy="95" r="3.5" fill="#71717A" stroke="#FFFFFF" strokeWidth="1" className="chart-line-dot cursor-pointer" />
              <circle cx="400" cy="80" r="3.5" fill="#71717A" stroke="#FFFFFF" strokeWidth="1" className="chart-line-dot cursor-pointer" />
              <circle cx="470" cy="110" r="3.5" fill="#71717A" stroke="#FFFFFF" strokeWidth="1" className="chart-line-dot cursor-pointer" />
            </svg>
          </div>

          <div className="flex gap-6 text-[10px] justify-center pt-2">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-0.5 border-t-2 border-dashed border-[#A1A1AA]" />
              <span className="font-semibold text-premium-text">المبالغ المفوضة المحجوزة</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-0.5 bg-[#71717A]" />
              <span className="font-semibold text-premium-text">الإيرادات المحصلة</span>
            </div>
          </div>
        </section>

        {/* Live Stream Webhooks (Right 4 Cols) */}
        <section className="lg:col-span-4 bg-premium-card border border-premium-border rounded-lg p-6 shadow-sm flex flex-col justify-between h-[360px]">
          <div className="space-y-4 flex-grow flex flex-col overflow-hidden">
            <div className="flex justify-between items-center border-b border-premium-border pb-3 flex-shrink-0">
              <h3 className="text-xs font-semibold text-premium-text uppercase tracking-wider">أحداث النظام المباشرة</h3>
              <span className="w-2 h-2 rounded-full bg-zinc-400 animate-ping" />
            </div>

            {/* List log */}
            <div className="flex-grow overflow-y-auto space-y-3 pr-1 text-[10px]">
              {webhooks.map((log) => (
                <div 
                  key={log.id} 
                  className="p-2.5 bg-premium-bg/30 border border-premium-border rounded font-mono space-y-1"
                >
                  <div className="flex justify-between items-center text-premium-muted text-[9px] font-semibold border-b border-premium-border/40 pb-1">
                    <span className="uppercase">حدث {log.type}</span>
                    <span>{log.time}</span>
                  </div>
                  <p className="text-premium-text font-light leading-relaxed break-words">{log.message}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Pie Chart: Sales by Category */}
        <section className="lg:col-span-6 bg-premium-card border border-premium-border rounded-lg p-6 shadow-sm flex flex-col justify-between">
          <h3 className="text-xs font-semibold text-premium-text uppercase tracking-wider mb-6">المبيعات حسب الفئة</h3>
          <div className="flex-grow flex items-center justify-center relative">
            <svg viewBox="0 0 100 100" className="w-48 h-48 transform -rotate-90">
              {/* Stroke Dasharray = (Percentage * 251.2 / 100) 251.2 */}
              <circle cx="50" cy="50" r="40" fill="transparent" stroke="#27272a" strokeWidth="20" strokeDasharray="175.84 251.2" /> {/* Phones 70% */}
              <circle cx="50" cy="50" r="40" fill="transparent" stroke="#a1a1aa" strokeWidth="20" strokeDasharray="50.24 251.2" strokeDashoffset="-175.84" /> {/* Laptops 20% */}
              <circle cx="50" cy="50" r="40" fill="transparent" stroke="#e4e4e7" strokeWidth="20" strokeDasharray="25.12 251.2" strokeDashoffset="-226.08" /> {/* Gaming 10% */}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              <span className="text-2xl font-bold text-premium-text">8,452</span>
              <span className="text-[10px] text-premium-muted uppercase">إجمالي الطلبات</span>
            </div>
          </div>
          <div className="flex gap-4 text-[10px] justify-center mt-4 font-semibold text-premium-text">
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-zinc-800" /> الجوالات (70%)</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-zinc-400" /> اللابتوبات (20%)</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-zinc-200" /> الألعاب (10%)</div>
          </div>
        </section>

        {/* Top Selling Products */}
        <section className="lg:col-span-6 bg-premium-card border border-premium-border rounded-lg p-6 shadow-sm flex flex-col justify-between">
          <h3 className="text-xs font-semibold text-premium-text uppercase tracking-wider mb-6">المنتجات الأكثر مبيعاً</h3>
          <div className="flex-grow space-y-4">
             {[
               { name: "ايفون 15 برو ماكس 256 جيجابايت", sales: 124, price: "4,699 د.ك" },
               { name: "سامسونج جالاكسي اس 24 الترا", sales: 98, price: "4,399 د.ك" },
               { name: "أبل ماك بوك برو M3 Pro", sales: 85, price: "8,499 د.ك" },
               { name: "سوني بلايستيشن 5 نسخة الأقراص", sales: 72, price: "1,899 د.ك" }
             ].map((item, i) => (
               <div key={i} className="flex justify-between items-center text-sm border-b border-premium-border pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-premium-bg flex items-center justify-center font-bold text-premium-muted text-xs">{i + 1}</div>
                    <span className="text-premium-text font-medium">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-premium-accent">{item.sales} وحدة</div>
                    <div className="text-[10px] text-premium-muted">{item.price}</div>
                  </div>
               </div>
             ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Insights;
