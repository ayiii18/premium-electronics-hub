import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Truck, Check, HelpCircle, PackageOpen } from 'lucide-react';

const Logistics = () => {
  const { orders, updateDeliveryStep } = useApp();

  // Find all active orders eligible for shipping (READY_FOR_SHIPPING or DELIVERED)
  const activeShippingOrders = orders.filter(o => o.status === "READY_FOR_SHIPPING" || o.status === "DELIVERED");

  const [selectedOrderId, setSelectedOrderId] = useState(activeShippingOrders[0]?.id || '');

  const activeOrder = activeShippingOrders.find(o => o.id === selectedOrderId);

  const steps = [
    { label: "تم الاستلام", desc: "تم استلام الشحنة من المركز الرئيسي" },
    { label: "قيد النقل", desc: "تم دمجها في نظام الشحن" },
    { label: "في طريقها للتوصيل", desc: "تم تسليمها لمندوب التوصيل" },
    { label: "تم التوصيل", desc: "تم تسليم الشحنة للعميل" }
  ];

  return (
    <div className="space-y-8">
      {/* Module Title */}
      <div>
        <span className="text-[10px] font-bold tracking-widest text-premium-muted uppercase">مسار الشحن</span>
        <h2 className="text-xl font-normal text-premium-text">الخدمات اللوجستية وتقدم التوصيل</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Deliveries list (5 Cols) */}
        <section className="lg:col-span-5 bg-premium-card border border-premium-border rounded-lg p-6 shadow-sm space-y-4">
          <div className="border-b border-premium-border pb-3 flex justify-between items-center">
            <h3 className="text-xs font-semibold text-premium-text uppercase tracking-wider">الشحنات النشطة</h3>
            <span className="text-[9px] text-premium-muted font-mono">{activeShippingOrders.length} شحنة نشطة</span>
          </div>

          {activeShippingOrders.length === 0 ? (
            <p className="text-[10px] text-premium-muted font-light text-center py-10 leading-normal">
              لا توجد طلبات تم تأكيد دفعها بعد. يرجى تحصيل المدفوعات أولاً لتفعيل شحن الطلبات.
            </p>
          ) : (
            <div className="space-y-2">
              {activeShippingOrders.map((order) => (
                <div
                  key={order.id}
                  onClick={() => setSelectedOrderId(order.id)}
                  className={`p-3 border rounded-lg cursor-pointer transition-all-smooth flex justify-between items-center ${
                    selectedOrderId === order.id 
                      ? 'bg-premium-bg/85 border-premium-accent' 
                      : 'bg-premium-card border-premium-border hover:bg-premium-bg/30'
                  }`}
                >
                  <div className="text-xs space-y-1">
                    <span className="font-mono font-bold text-premium-text block">{order.id}</span>
                    <span className="text-premium-muted font-light text-[10px] block">{order.customerName}</span>
                  </div>
                  <div className="text-right space-y-1">
                    <span className="text-[9px] font-bold text-premium-text uppercase px-2 py-0.5 border border-premium-border bg-premium-bg rounded">
                      {steps[order.shippingStep].label}
                    </span>
                    <span className="text-[9px] text-premium-muted font-light block">الخطوة {order.shippingStep + 1} من 4</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right Side: Interactive shipment pipeline (7 Cols) */}
        <section className="lg:col-span-7 bg-premium-card border border-premium-border rounded-lg p-6 shadow-sm flex flex-col justify-between min-h-[380px]">
          {activeOrder ? (
            <div className="space-y-8 flex-grow flex flex-col justify-between">
              {/* Details Header */}
              <div className="space-y-4">
                <div className="border-b border-premium-border pb-3 flex justify-between items-center">
                  <h3 className="text-xs font-semibold text-premium-text uppercase tracking-wider">تتبع مسار الشحنة</h3>
                  <span className="font-mono text-xs font-bold text-premium-text">{activeOrder.id}</span>
                </div>

                <div className="text-xs space-y-1 bg-premium-bg/30 p-3 border border-premium-border rounded">
                  <div className="flex justify-between">
                    <span className="text-premium-muted font-light">المستلم:</span>
                    <span className="font-semibold text-premium-text">{activeOrder.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-premium-muted font-light">رقم الشحنة:</span>
                    <span className="font-mono text-premium-text font-semibold">DHL-SILV-{activeOrder.id.replace('ORD-', '')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-premium-muted font-light">محتويات الشحنة:</span>
                    <span className="text-premium-muted truncate max-w-[200px]">{activeOrder.items.map(i => i.name).join(', ')}</span>
                  </div>
                </div>
              </div>

              {/* Progress Stepper Visualiser */}
              <div className="relative py-8 px-4 flex flex-col items-start gap-8">
                {/* Connecting Line */}
                <div className="absolute left-[29px] top-12 bottom-12 w-0.5 bg-premium-border" />
                <div 
                  className="absolute left-[29px] top-12 w-0.5 bg-premium-accent transition-all duration-500 ease-out" 
                  style={{ height: `${(activeOrder.shippingStep / 3) * 80}%` }}
                />

                {steps.map((st, index) => {
                  const isCompleted = index < activeOrder.shippingStep;
                  const isActive = index === activeOrder.shippingStep;
                  const isFuture = index > activeOrder.shippingStep;

                  return (
                    <div 
                      key={index}
                      onClick={() => updateDeliveryStep(activeOrder.id, index)}
                      className="flex items-center gap-6 group cursor-pointer relative z-10"
                    >
                      {/* Step Indicator Dot */}
                      <button
                        className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-xs transition-all duration-300 ${
                          isCompleted
                            ? 'bg-premium-accent border-premium-accent text-white shadow-sm'
                            : isActive
                              ? 'bg-premium-card border-premium-accent text-premium-text ring-4 ring-premium-accent/10 shadow'
                              : 'bg-premium-card border-premium-border text-premium-muted group-hover:border-premium-accent group-hover:text-premium-text'
                        }`}
                        aria-label={`Mark as ${st.label}`}
                      >
                        {isCompleted ? <Check size={14} strokeWidth={3} /> : index + 1}
                      </button>

                      {/* Text */}
                      <div className="text-left space-y-0.5">
                        <span className={`text-xs font-semibold tracking-wide transition-colors ${
                          isActive 
                            ? 'text-premium-text font-bold' 
                            : isFuture 
                              ? 'text-premium-muted font-light' 
                              : 'text-premium-text font-medium'
                        }`}>
                          {st.label}
                        </span>
                        <p className="text-[10px] text-premium-muted font-light leading-normal">
                          {st.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Status Banner */}
              <div className="flex gap-2.5 p-3 bg-premium-bg border border-premium-border rounded text-[9px] text-premium-muted leading-relaxed font-light">
                <HelpCircle size={14} className="flex-shrink-0 mt-0.5 text-premium-muted" />
                <p>
                  <strong>💡 تفاعل المسار:</strong> يمكنك النقر على أي نقطة مباشرة في المسار أعلاه لتحديث حالة الشحنة في الوقت الفعلي.
                </p>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col justify-center items-center text-center p-6 space-y-3">
              <span className="text-[10px] font-bold text-premium-muted uppercase tracking-wider">لم يتم تحديد شحنة</span>
              <p className="text-premium-muted text-xs font-light">حدد رقم تتبع نشط من القائمة لمعاينة تقدم مسار الشحنة.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Logistics;
