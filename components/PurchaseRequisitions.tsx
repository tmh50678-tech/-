import { useState } from 'react';
import type { PurchaseRequisition, PurchaseRequisitionItem, User, ApprovalHistory, Supplier } from '../types';
import { RequisitionStatus, Role } from '../types';
import Modal from './ui/Modal';
import Badge from './ui/Badge';
import { PlusCircleIcon, EyeIcon, CheckCircleIcon, SparklesIcon, XCircleIcon, TrashIcon, HistoryIcon } from './ui/icons';
import { enrichRequisitionItems } from '../services/geminiService';

interface PurchaseRequisitionsProps {
  requisitions: PurchaseRequisition[];
  addRequisition: (requisition: Omit<PurchaseRequisition, 'id' | 'status' | 'approvalHistory' | 'requesterName'>) => void;
  updateRequisition: (requisition: PurchaseRequisition) => void;
  currentUser: User;
  suppliers: Supplier[];
}

const statusColors: { [key in RequisitionStatus]: string } = {
  [RequisitionStatus.Draft]: 'bg-gray-100 text-gray-800',
  [RequisitionStatus.PendingHotelManager]: 'bg-yellow-100 text-yellow-800',
  [RequisitionStatus.PendingProcurementEnrichment]: 'bg-orange-100 text-orange-800',
  [RequisitionStatus.PendingProcurementManager]: 'bg-purple-100 text-purple-800',
  [RequisitionStatus.PendingFinance]: 'bg-cyan-100 text-cyan-800',
  [RequisitionStatus.Approved]: 'bg-green-100 text-green-800',
  [RequisitionStatus.Rejected]: 'bg-red-100 text-red-800',
};

const NewRequisitionForm: React.FC<{ onSave: (requisition: Omit<PurchaseRequisition, 'id' | 'status' | 'approvalHistory' | 'requesterName'>) => void; onClose: () => void; currentUser: User }> = ({ onSave, onClose, currentUser }) => {
    const [department, setDepartment] = useState('');
    const [items, setItems] = useState<Omit<PurchaseRequisitionItem, 'id' | 'suggestedSuppliers' | 'selectedSupplierId'>[]>([{ name: '', quantity: 1, estimatedPrice: 0 }]);

    const handleItemChange = (index: number, field: keyof Omit<PurchaseRequisitionItem, 'id' | 'suggestedSuppliers' | 'selectedSupplierId'>, value: string | number) => {
        const newItems = [...items];
        // @ts-ignore
        newItems[index][field] = value;
        setItems(newItems);
    };

    const addItem = () => setItems([...items, { name: '', quantity: 1, estimatedPrice: 0 }]);
    const removeItem = (index: number) => setItems(items.filter((_, i) => i !== index));

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            requesterId: currentUser.id,
            department,
            date: new Date().toISOString().split('T')[0],
            items: items.map(item => ({...item, id: crypto.randomUUID()}))
        });
        onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-700">القسم</label>
                <input type="text" value={department} onChange={e => setDepartment(e.target.value)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
            </div>
            <fieldset>
                <legend className="text-lg font-medium text-gray-900">البنود</legend>
                <div className="mt-4 space-y-4 max-h-60 overflow-y-auto pr-2">
                    {items.map((item, index) => (
                        <div key={index} className="grid grid-cols-12 gap-4 items-center">
                            <input type="text" placeholder="اسم البند" value={item.name} onChange={e => handleItemChange(index, 'name', e.target.value)} required className="col-span-5 mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
                            <input type="number" placeholder="الكمية" min="1" value={item.quantity} onChange={e => handleItemChange(index, 'quantity', parseInt(e.target.value, 10))} required className="col-span-3 mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
                            <input type="number" placeholder="السعر" min="0" step="0.01" value={item.estimatedPrice} onChange={e => handleItemChange(index, 'estimatedPrice', parseFloat(e.target.value))} required className="col-span-3 mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
                            <button type="button" onClick={() => removeItem(index)} className="col-span-1 text-red-500 hover:text-red-700 flex items-center justify-center"><TrashIcon className="w-4 h-4" /></button>
                        </div>
                    ))}
                </div>
                <button type="button" onClick={addItem} className="mt-4 text-indigo-600 hover:text-indigo-800 text-sm font-medium">إضافة بند آخر</button>
            </fieldset>
            <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">إلغاء</button>
                <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">إنشاء طلب</button>
            </div>
        </form>
    );
};

const RequisitionDetailsModal: React.FC<{ requisition: PurchaseRequisition | null; onClose: () => void; suppliers: Supplier[] }> = ({ requisition, onClose, suppliers }) => {
    if (!requisition) return null;
    const totalCost = requisition.items.reduce((acc, item) => acc + item.estimatedPrice * item.quantity, 0);

    return (
        <Modal isOpen={!!requisition} onClose={onClose} title={`تفاصيل طلب الشراء - ${requisition.id}`}>
            <div className="space-y-4">
                <p><strong>مقدم الطلب:</strong> {requisition.requesterName}</p>
                <p><strong>القسم:</strong> {requisition.department}</p>
                <p><strong>التاريخ:</strong> {requisition.date}</p>
                <p><strong>الحالة:</strong> <Badge color={statusColors[requisition.status]}>{requisition.status}</Badge></p>
                <h4 className="font-semibold pt-4 border-t mt-4">البنود:</h4>
                <div className="max-h-60 overflow-y-auto pr-2">
                <ul className="list-disc pl-5 space-y-2">
                    {requisition.items.map(item => {
                        const selectedSupplier = suppliers.find(s => s.id === item.selectedSupplierId);
                        return (
                        <li key={item.id}>
                           <span className="font-semibold">{item.name}</span> - الكمية: {item.quantity} - السعر: {item.estimatedPrice.toLocaleString('ar-SA', { style: 'currency', currency: 'SAR' })}
                           {item.suggestedSuppliers && item.suggestedSuppliers.length > 0 && <p className="text-xs text-gray-500 pl-4">موردون مقترحون: {item.suggestedSuppliers.join(', ')}</p>}
                           {selectedSupplier && <p className="text-xs text-blue-600 font-semibold pl-4">المورد المختار: {selectedSupplier.name}</p>}
                        </li>
                    )})}
                </ul>
                </div>
                <p className="font-bold text-lg pt-4 border-t mt-4">التكلفة الإجمالية: {totalCost.toLocaleString('ar-SA', { style: 'currency', currency: 'SAR' })}</p>

                <h4 className="font-semibold pt-4 border-t mt-4 flex items-center gap-2"><HistoryIcon/> سجل الموافقات:</h4>
                 <ul className="space-y-2 text-sm text-gray-600">
                    {requisition.approvalHistory.map((h, i) => (
                        <li key={i} className="border-r-2 pr-4 border-gray-200">
                            <p className="font-semibold">{h.status} بواسطة {h.by} ({h.role})</p>
                            <p className="text-xs text-gray-400">{new Date(h.date).toLocaleString('ar-SA')}</p>
                            {h.notes && <p className="text-xs text-red-500 italic">ملاحظات: {h.notes}</p>}
                        </li>
                    ))}
                 </ul>
            </div>
        </Modal>
    );
};


const EnrichModal: React.FC<{ requisition: PurchaseRequisition; onClose: () => void; onSave: (updatedRequisition: PurchaseRequisition) => void; suppliers: Supplier[]; }> = ({ requisition, onClose, onSave, suppliers }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [enrichedItems, setEnrichedItems] = useState<PurchaseRequisitionItem[]>(requisition.items.map(i => ({...i})));

    const handleEnrich = async () => {
        setIsLoading(true);
        const result = await enrichRequisitionItems(requisition.items);
        if (result && result.enrichedItems) {
            const updatedItems = requisition.items.map(originalItem => {
                const enriched = result.enrichedItems.find((ei: any) => ei.originalName === originalItem.name);
                if (enriched) {
                    return {
                        ...originalItem,
                        name: enriched.standardizedName,
                        estimatedPrice: enriched.estimatedMarketPrice,
                        suggestedSuppliers: enriched.potentialSuppliers,
                    };
                }
                return originalItem;
            });
            setEnrichedItems(updatedItems);
        }
        setIsLoading(false);
    };

    const handleSave = () => {
        onSave({ ...requisition, items: enrichedItems });
        onClose();
    };

    const allSupplierOptions = [...suppliers];
    enrichedItems.forEach(item => {
        item.suggestedSuppliers?.forEach(suggestedName => {
            if (!allSupplierOptions.some(s => s.name === suggestedName)) {
                allSupplierOptions.push({id: suggestedName, name: suggestedName, contactPerson: '', email: '', phone: ''});
            }
        });
    });
    
    return (
        <Modal isOpen={true} onClose={onClose} title={`إثراء طلب الشراء - ${requisition.id}`}>
            <p className="mb-4 text-gray-600">يمكنك استخدام الذكاء الاصطناعي لاقتراح أسماء وأسعار وموردين للبنود. راجع التغييرات قبل الحفظ.</p>
            <button onClick={handleEnrich} disabled={isLoading} className="mb-4 flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg shadow-sm hover:bg-purple-700 disabled:bg-purple-300 transition-colors">
                <SparklesIcon />
                {isLoading ? 'جاري التحليل...' : 'تحليل وإثراء بالذكاء الاصطناعي'}
            </button>
            <div className="space-y-4 max-h-80 overflow-y-auto">
                {enrichedItems.map((item, index) => (
                    <div key={item.id} className="p-3 bg-gray-50 rounded-lg">
                        <p className="font-semibold">البند الأصلي: <span className="text-gray-500 font-normal">{requisition.items[index].name}</span></p>
                        <hr className="my-2"/>
                        <label className="block text-sm font-medium text-gray-700">الاسم المقترح</label>
                        <input type="text" value={item.name} onChange={e => {
                            const newItems = [...enrichedItems];
                            newItems[index].name = e.target.value;
                            setEnrichedItems(newItems);
                        }} className="mt-1 w-full border border-gray-300 rounded-md py-1 px-2" />

                        <label className="block text-sm font-medium text-gray-700 mt-2">السعر المقترح</label>
                        <input type="number" value={item.estimatedPrice} onChange={e => {
                             const newItems = [...enrichedItems];
                             newItems[index].estimatedPrice = parseFloat(e.target.value);
                             setEnrichedItems(newItems);
                        }} className="mt-1 w-full border border-gray-300 rounded-md py-1 px-2" />

                         <label className="block text-sm font-medium text-gray-700 mt-2">الموردون المقترحون</label>
                         <input type="text" value={item.suggestedSuppliers?.join(', ')} onChange={e => {
                             const newItems = [...enrichedItems];
                             newItems[index].suggestedSuppliers = e.target.value.split(',').map(s => s.trim());
                             setEnrichedItems(newItems);
                         }} className="mt-1 w-full border border-gray-300 rounded-md py-1 px-2" />
                         
                         <label className="block text-sm font-medium text-gray-700 mt-2">اختيار المورد</label>
                         <select
                            value={item.selectedSupplierId || ''}
                            onChange={e => {
                                const newItems = [...enrichedItems];
                                newItems[index].selectedSupplierId = e.target.value || undefined;
                                setEnrichedItems(newItems);
                            }}
                            className="mt-1 w-full border border-gray-300 rounded-md py-1 px-2 bg-white"
                         >
                            <option value="">-- اختر مورد --</option>
                            {allSupplierOptions.map(supplier => (
                                <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
                            ))}
                         </select>
                    </div>
                ))}
            </div>
            <div className="flex justify-end gap-3 pt-4 mt-4 border-t">
                <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">إلغاء</button>
                <button type="button" onClick={handleSave} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">حفظ التغييرات</button>
            </div>
        </Modal>
    );
};

const RejectModal: React.FC<{onReject: (reason: string) => void, onClose: () => void}> = ({onReject, onClose}) => {
    const [reason, setReason] = useState('');
    return (
        <Modal isOpen={true} onClose={onClose} title="رفض طلب الشراء">
            <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">سبب الرفض</label>
                <textarea value={reason} onChange={e => setReason(e.target.value)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" rows={4}></textarea>
            </div>
             <div className="flex justify-end gap-3 pt-4 mt-4 border-t">
                <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">إلغاء</button>
                <button type="button" onClick={() => { if(reason) onReject(reason) }} disabled={!reason} className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 disabled:bg-red-300">تأكيد الرفض</button>
            </div>
        </Modal>
    );
}


const PurchaseRequisitions: React.FC<PurchaseRequisitionsProps> = ({ requisitions, addRequisition, updateRequisition, currentUser, suppliers }) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [viewingRequisition, setViewingRequisition] = useState<PurchaseRequisition | null>(null);
  const [enrichingRequisition, setEnrichingRequisition] = useState<PurchaseRequisition | null>(null);
  const [rejectingRequisition, setRejectingRequisition] = useState<PurchaseRequisition | null>(null);

  const visibleRequisitions = currentUser.role === Role.Member 
    ? requisitions.filter(r => r.requesterId === currentUser.id)
    : requisitions;
    
  const getActionForRequisition = (req: PurchaseRequisition) => {
    const { status } = req;
    const { role } = currentUser;

    const actions = {
        approve: false,
        reject: false,
        enrich: false,
    };

    if ( (role === Role.HotelManager && status === RequisitionStatus.PendingHotelManager) ||
         (role === Role.ProcurementManager && status === RequisitionStatus.PendingProcurementManager) ||
         (role === Role.Finance && status === RequisitionStatus.PendingFinance) ) {
        actions.approve = true;
        actions.reject = true;
    }
    
    if (role === Role.ProcurementOfficer && status === RequisitionStatus.PendingProcurementEnrichment) {
        actions.enrich = true;
        actions.reject = true; // Can also reject if items are not clear
    }

    return actions;
  }

  return (
    <div>
        <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">طلبات الشراء</h1>
            <button onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg shadow-sm hover:bg-indigo-700 transition-colors">
                <PlusCircleIcon />
                <span>طلب جديد</span>
            </button>
        </div>

        <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="إنشاء طلب شراء جديد">
            <NewRequisitionForm onSave={addRequisition} onClose={() => setIsCreateModalOpen(false)} currentUser={currentUser} />
        </Modal>

        <RequisitionDetailsModal requisition={viewingRequisition} onClose={() => setViewingRequisition(null)} suppliers={suppliers} />
        {enrichingRequisition && <EnrichModal requisition={enrichingRequisition} onSave={updateRequisition} onClose={() => setEnrichingRequisition(null)} suppliers={suppliers} />}
        {rejectingRequisition && <RejectModal onClose={() => setRejectingRequisition(null)} onReject={(reason) => {
            updateRequisition({ ...rejectingRequisition, status: RequisitionStatus.Rejected, approvalHistory: [...rejectingRequisition.approvalHistory, { by: currentUser.name, role: currentUser.role, status: RequisitionStatus.Rejected, date: new Date().toISOString(), notes: reason }] });
            setRejectingRequisition(null);
        }} />}

        <div className="bg-white p-6 rounded-xl shadow-md overflow-x-auto">
            <table className="w-full min-w-max text-right">
            <thead className="bg-gray-50 border-b-2 border-gray-200">
                <tr>
                    <th className="p-4 text-sm font-semibold tracking-wide">رقم الطلب</th>
                    <th className="p-4 text-sm font-semibold tracking-wide">مقدم الطلب</th>
                    <th className="p-4 text-sm font-semibold tracking-wide">التاريخ</th>
                    <th className="p-4 text-sm font-semibold tracking-wide">التكلفة</th>
                    <th className="p-4 text-sm font-semibold tracking-wide">الحالة</th>
                    <th className="p-4 text-sm font-semibold tracking-wide">الإجراءات</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
                {visibleRequisitions.map((req) => {
                    const actions = getActionForRequisition(req);
                    return (
                        <tr key={req.id} className="hover:bg-gray-50">
                            <td className="p-4 text-sm text-gray-700">{req.id}</td>
                            <td className="p-4 text-sm text-gray-700">{req.requesterName}</td>
                            <td className="p-4 text-sm text-gray-700">{req.date}</td>
                            <td className="p-4 text-sm text-gray-700 font-mono">
                              {req.items.reduce((acc, item) => acc + item.estimatedPrice * item.quantity, 0).toLocaleString('ar-SA', { style: 'currency', currency: 'SAR' })}
                            </td>
                            <td className="p-4">
                                <Badge color={statusColors[req.status]}>{req.status}</Badge>
                            </td>
                            <td className="p-4 text-sm text-gray-700 flex items-center gap-2">
                                <button title="عرض التفاصيل" onClick={() => setViewingRequisition(req)} className="text-gray-500 hover:text-indigo-600"><EyeIcon className="w-5 h-5"/></button>
                                {actions.approve && <button title="موافقة" onClick={() => updateRequisition(req)} className="text-green-500 hover:text-green-700"><CheckCircleIcon className="w-5 h-5"/></button>}
                                {actions.enrich && <button title="تحليل وإثراء بالذكاء الاصطناعي" onClick={() => setEnrichingRequisition(req)} className="text-purple-500 hover:text-purple-700"><SparklesIcon className="w-5 h-5"/></button>}
                                {actions.reject && <button title="رفض" onClick={() => setRejectingRequisition(req)} className="text-red-500 hover:text-red-700"><XCircleIcon className="w-5 h-5"/></button>}
                            </td>
                        </tr>
                    );
                })}
                {visibleRequisitions.length === 0 && (
                    <tr>
                        <td colSpan={7} className="text-center p-6 text-gray-500">لا توجد طلبات شراء لعرضها.</td>
                    </tr>
                )}
            </tbody>
            </table>
      </div>
    </div>
  );
};

export default PurchaseRequisitions;