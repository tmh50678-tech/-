import { useState } from 'react';
import type { PurchaseRequisition, Supplier } from '../types';
import { RequisitionStatus } from '../types';
import Badge from './ui/Badge';
import Modal from './ui/Modal';
import { EyeIcon } from './ui/icons';

interface PurchaseOrdersProps {
  requisitions: PurchaseRequisition[];
  suppliers: Supplier[];
}

const OrderDetailsModal: React.FC<{ order: PurchaseRequisition | null; onClose: () => void; suppliers: Supplier[] }> = ({ order, onClose, suppliers }) => {
    if (!order) return null;
    const totalCost = order.items.reduce((acc, item) => acc + item.estimatedPrice * item.quantity, 0);
    const approvalDate = order.approvalHistory.slice().reverse().find(h => h.status.includes('معتمد'))?.date.split('T')[0] || order.date;


    return (
        <Modal isOpen={!!order} onClose={onClose} title={`تفاصيل أمر الشراء - ${order.id.replace('PR', 'PO')}`}>
            <div className="space-y-4">
                <p><strong>مقدم الطلب:</strong> {order.requesterName}</p>
                <p><strong>القسم:</strong> {order.department}</p>
                <p><strong>تاريخ الموافقة النهائية:</strong> {approvalDate}</p>
                <h4 className="font-semibold pt-4 border-t mt-4">البنود:</h4>
                <div className="max-h-60 overflow-y-auto pr-2">
                    <table className="w-full text-sm text-right">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th scope="col" className="px-4 py-2">البند</th>
                                <th scope="col" className="px-4 py-2">الكمية</th>
                                <th scope="col" className="px-4 py-2">السعر</th>
                                <th scope="col" className="px-4 py-2">المورد المختار</th>
                            </tr>
                        </thead>
                        <tbody>
                            {order.items.map(item => {
                                const supplier = suppliers.find(s => s.id === item.selectedSupplierId);
                                return (
                                    <tr key={item.id} className="bg-white border-b">
                                        <td className="px-4 py-2 font-medium text-gray-900">{item.name}</td>
                                        <td className="px-4 py-2">{item.quantity}</td>
                                        <td className="px-4 py-2">{item.estimatedPrice.toLocaleString('ar-SA', { style: 'currency', currency: 'SAR' })}</td>
                                        <td className="px-4 py-2">{supplier ? supplier.name : <span className="text-gray-400">لم يحدد</span>}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                <p className="font-bold text-lg pt-4 border-t mt-4">التكلفة الإجمالية: {totalCost.toLocaleString('ar-SA', { style: 'currency', currency: 'SAR' })}</p>
            </div>
        </Modal>
    );
};


const PurchaseOrders: React.FC<PurchaseOrdersProps> = ({ requisitions, suppliers }) => {
  const [viewingOrder, setViewingOrder] = useState<PurchaseRequisition | null>(null);
  const purchaseOrders = requisitions.filter(req => req.status === RequisitionStatus.Approved);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">أوامر الشراء</h1>
      
      <OrderDetailsModal order={viewingOrder} onClose={() => setViewingOrder(null)} suppliers={suppliers} />

      <div className="bg-white p-6 rounded-xl shadow-md overflow-x-auto">
        <table className="w-full min-w-max text-right">
          <thead className="bg-gray-50 border-b-2 border-gray-200">
            <tr>
              <th className="p-4 text-sm font-semibold tracking-wide">رقم الأمر</th>
              <th className="p-4 text-sm font-semibold tracking-wide">مقدم الطلب</th>
              <th className="p-4 text-sm font-semibold tracking-wide">القسم</th>
              <th className="p-4 text-sm font-semibold tracking-wide">تاريخ الموافقة</th>
              <th className="p-4 text-sm font-semibold tracking-wide">التكلفة الإجمالية</th>
              <th className="p-4 text-sm font-semibold tracking-wide">الحالة</th>
              <th className="p-4 text-sm font-semibold tracking-wide">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {purchaseOrders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="p-4 text-sm text-gray-700">{order.id.replace('PR', 'PO')}</td>
                <td className="p-4 text-sm text-gray-700">{order.requesterName}</td>
                <td className="p-4 text-sm text-gray-700">{order.department}</td>
                <td className="p-4 text-sm text-gray-700">{order.approvalHistory.slice().reverse().find(h => h.status.includes('معتمد'))?.date.split('T')[0] || order.date}</td>
                <td className="p-4 text-sm text-gray-700 font-mono">
                  {order.items.reduce((acc, item) => acc + item.estimatedPrice * item.quantity, 0).toLocaleString('ar-SA', { style: 'currency', currency: 'SAR' })}
                </td>
                <td className="p-4">
                  <Badge color="bg-blue-100 text-blue-800">تم الإنشاء</Badge>
                </td>
                <td className="p-4">
                    <button title="عرض التفاصيل" onClick={() => setViewingOrder(order)} className="text-gray-500 hover:text-indigo-600">
                        <EyeIcon className="w-5 h-5"/>
                    </button>
                </td>
              </tr>
            ))}
             {purchaseOrders.length === 0 && (
                <tr>
                    <td colSpan={7} className="text-center p-6 text-gray-500">لا توجد أوامر شراء حالياً.</td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PurchaseOrders;