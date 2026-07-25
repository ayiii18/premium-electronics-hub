import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, XCircle, AlertCircle, Calendar, Printer } from 'lucide-react';

const OrdersHub = () => {
  const { orders, captureOrder, voidOrder } = useApp();
  const [selectedOrderId, setSelectedOrderId] = useState(orders[0]?.id || '');

  // Get active selected order
  const activeOrder = orders.find(o => o.id === selectedOrderId);

  // Status badge selector helper
  const renderStatusBadge = (status) => {
    switch (status) {
      case "PENDING_CONFIRMATION":
        return <span className="badge badge-pending">بانتظار التأكيد</span>;
      case "READY_FOR_SHIPPING":
        return <span className="badge badge-shipping">جاهز للشحن</span>;
      case "DELIVERED":
        return <span className="badge badge-delivered">تم التوصيل</span>;
      case "VOIDED":
        return <span className="badge border border-zinc-200 bg-premium-card text-zinc-400">ملغى / مسترد</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Module Title */}
      <div>
        <span className="text-[10px] font-bold tracking-widest text-premium-muted uppercase">التحكم في المعاملات</span>
        <h2 className="text-xl font-normal text-premium-text">مركز الطلبات والمدفوعات</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Orders Table (7 Cols) */}
        <section className="lg:col-span-7 bg-premium-card border border-premium-border rounded-lg p-6 shadow-sm space-y-4">
          <div className="border-b border-premium-border pb-3 flex justify-between items-center">
            <h3 className="text-xs font-semibold text-premium-text uppercase tracking-wider">سجل طلبات العملاء</h3>
            <span className="text-[9px] text-premium-muted font-mono">العدد: {orders.length} طلب</span>
          </div>

          <div className="border border-premium-border rounded overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-premium-bg border-b border-premium-border text-premium-text">
                  <th className="p-3 font-semibold">رقم الطلب</th>
                  <th className="p-3 font-semibold">العميل</th>
                  <th className="p-3 font-semibold text-right">التسوية</th>
                  <th className="p-3 font-semibold text-center">الحالة الأمنية</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr 
                    key={order.id} 
                    onClick={() => setSelectedOrderId(order.id)}
                    className={`border-b border-premium-border last:border-0 hover:bg-premium-bg/50 cursor-pointer transition-colors ${
                      selectedOrderId === order.id ? 'bg-premium-bg/80' : ''
                    }`}
                  >
                    <td className="p-3 font-mono font-bold text-premium-text">{order.id}</td>
                    <td className="p-3">
                      <div className="font-medium text-premium-text">{order.customerName}</div>
                      <div className="text-[10px] text-premium-muted font-light">{order.date}</div>
                    </td>
                    <td className="p-3 text-right font-bold text-premium-text">${order.total}</td>
                    <td className="p-3 text-center">{renderStatusBadge(order.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right Side: Payment Settlement Actions (5 Cols) */}
        <section className="lg:col-span-5 bg-premium-card border border-premium-border rounded-lg p-6 shadow-sm flex flex-col justify-between min-h-[380px]">
          {activeOrder ? (
            <div className="space-y-6 flex-grow flex flex-col justify-between">
              {/* Order Specific Info */}
              <div className="space-y-4">
                <div className="border-b border-premium-border pb-3 flex justify-between items-center">
                  <h3 className="text-xs font-semibold text-premium-text uppercase tracking-wider">التحكم في التسوية</h3>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => window.print()}
                      className="text-premium-muted hover:text-premium-accent transition-colors"
                      title="طباعة الفاتورة"
                    >
                      <Printer size={14} />
                    </button>
                    <span className="font-mono text-xs font-bold text-premium-text">{activeOrder.id}</span>
                  </div>
                </div>

                <div className="space-y-3 text-xs leading-normal">
                  <div className="grid grid-cols-2 gap-2 p-3 bg-premium-bg/30 border border-premium-border rounded">
                    <div>
                      <span className="text-[9px] font-bold text-premium-muted uppercase tracking-wider block">العميل</span>
                      <span className="font-semibold text-premium-text">{activeOrder.customerName}</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-premium-muted uppercase tracking-wider block">البريد الإلكتروني</span>
                      <span className="text-premium-muted truncate block">{activeOrder.email}</span>
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="space-y-2">
                    <span className="text-[9px] font-bold text-premium-muted uppercase tracking-wider block">المنتجات المطلوبة</span>
                    <div className="border border-premium-border rounded overflow-hidden max-h-24 overflow-y-auto">
                      {activeOrder.items.map((it, idx) => (
                        <div key={idx} className="p-2 border-b border-premium-border last:border-0 bg-premium-card flex justify-between items-center text-[10px]">
                          <div>
                            <span className="font-medium text-premium-text">{it.name}</span>
                            <span className="text-premium-muted block text-[9px] font-light leading-relaxed">{it.specs}</span>
                          </div>
                          <span className="font-bold text-premium-text text-right flex-shrink-0 ml-4">
                            {it.quantity}x ${it.price}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pricing Total */}
                  <div className="flex justify-between items-baseline p-2 bg-premium-bg rounded border border-premium-border text-sm font-semibold">
                    <span className="text-premium-muted font-medium">قيمة التفويض:</span>
                    <span className="text-premium-text font-bold text-base">${activeOrder.total}</span>
                  </div>

                  {/* Serials details */}
                  {activeOrder.serialNumbers && activeOrder.serialNumbers.length > 0 && (
                    <div className="space-y-1.5 p-3 bg-premium-bg border border-zinc-200 rounded">
                      <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block">أرقام تسلسلية موثقة</span>
                      <div className="font-mono text-[9px] text-zinc-600 flex flex-wrap gap-1">
                        {activeOrder.serialNumbers.map((s, i) => (
                          <span key={i} className="px-1.5 py-0.5 bg-premium-card border border-zinc-200 rounded">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Panels */}
              <div className="pt-6 border-t border-premium-border space-y-3">
                {activeOrder.status === 'PENDING_CONFIRMATION' ? (
                  <>
                    <button
                      onClick={() => captureOrder(activeOrder.id)}
                      className="w-full premium-btn premium-btn-primary py-2.5 flex items-center justify-center gap-2"
                    >
                      <ShieldCheck size={14} />
                      تأكيد المخزون وتحصيل الأموال
                    </button>
                    <button
                      onClick={() => voidOrder(activeOrder.id)}
                      className="w-full premium-btn premium-btn-secondary py-2.5 flex items-center justify-center gap-2 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
                    >
                      <XCircle size={14} />
                      إلغاء الطلب وتحرير الأموال
                    </button>
                    <div className="flex gap-2 p-2 bg-premium-bg border border-premium-border rounded text-[9px] text-premium-muted font-light leading-normal">
                      <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
                      <p>
                        عملية التحصيل ستتحقق من المخزون، تحجز أرقام تسلسلية فريدة، وتحصل المبلغ المفوض مسبقاً.
                      </p>
                    </div>
                  </>
                ) : activeOrder.status === 'READY_FOR_SHIPPING' || activeOrder.status === 'DELIVERED' ? (
                  <div className="p-4 bg-premium-bg border border-zinc-200 rounded text-[11px] text-zinc-600 space-y-1 text-center font-light leading-relaxed">
                    <ShieldCheck size={24} className="text-zinc-400 mx-auto mb-1" />
                    <p className="font-bold text-zinc-700">اكتمل تحصيل الدفع</p>
                    <p>تمت التسوية بنجاح. يرجى تسليم الشحنة لشركة التوصيل في قسم الخدمات اللوجستية.</p>
                  </div>
                ) : (
                  <div className="p-4 bg-red-50/50 border border-red-200 rounded text-[11px] text-red-700 space-y-1 text-center font-light leading-relaxed">
                    <XCircle size={24} className="text-red-400 mx-auto mb-1" />
                    <p className="font-bold">تم إلغاء تفويض المعاملة</p>
                    <p>تم إعادة المبالغ المحجوزة لحساب العميل. تم تحرير المخزون.</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col justify-center items-center text-center p-6 space-y-3">
              <span className="text-[10px] font-bold text-premium-muted uppercase tracking-wider">لم يتم تحديد طلب</span>
              <p className="text-premium-muted text-xs font-light">حدد سجل عميل من القائمة لتفعيل إجراءات تسوية الدفع.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default OrdersHub;
