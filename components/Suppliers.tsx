import { useState } from 'react';
import type { Supplier } from '../types';
import Modal from './ui/Modal';
import { PlusCircleIcon } from './ui/icons';

interface SuppliersProps {
  suppliers: Supplier[];
  addSupplier: (supplier: Omit<Supplier, 'id'>) => void;
}

const NewSupplierForm: React.FC<{ onSave: (supplier: Omit<Supplier, 'id'>) => void; onClose: () => void }> = ({ onSave, onClose }) => {
    const [name, setName] = useState('');
    const [contactPerson, setContactPerson] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ name, contactPerson, email, phone });
        onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700">اسم المورد</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">مسؤول التواصل</label>
                <input type="text" value={contactPerson} onChange={e => setContactPerson(e.target.value)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">البريد الإلكتروني</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">رقم الهاتف</label>
                <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
            </div>
            <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">إلغاء</button>
                <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">حفظ المورد</button>
            </div>
        </form>
    );
}

const Suppliers: React.FC<SuppliersProps> = ({ suppliers, addSupplier }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">إدارة الموردين</h1>
        <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg shadow-sm hover:bg-indigo-700 transition-colors">
            <PlusCircleIcon />
            <span>إضافة مورد</span>
        </button>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="إضافة مورد جديد">
          <NewSupplierForm onSave={addSupplier} onClose={() => setIsModalOpen(false)} />
      </Modal>

      <div className="bg-white p-6 rounded-xl shadow-md overflow-x-auto">
        <table className="w-full min-w-max text-right">
          <thead className="bg-gray-50 border-b-2 border-gray-200">
            <tr>
              <th className="p-4 text-sm font-semibold tracking-wide">اسم المورد</th>
              <th className="p-4 text-sm font-semibold tracking-wide">مسؤول التواصل</th>
              <th className="p-4 text-sm font-semibold tracking-wide">البريد الإلكتروني</th>
              <th className="p-4 text-sm font-semibold tracking-wide">الهاتف</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {suppliers.map((supplier) => (
              <tr key={supplier.id} className="hover:bg-gray-50">
                <td className="p-4 text-sm text-gray-700 font-semibold">{supplier.name}</td>
                <td className="p-4 text-sm text-gray-700">{supplier.contactPerson}</td>
                <td className="p-4 text-sm text-gray-700">{supplier.email}</td>
                <td className="p-4 text-sm text-gray-700">{supplier.phone}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Suppliers;