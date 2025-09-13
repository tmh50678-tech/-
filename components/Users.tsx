import { useState } from 'react';
import type { User } from '../types';
import { Role } from '../types';
import Modal from './ui/Modal';
import { PlusCircleIcon, EditIcon } from './ui/icons';

interface UsersProps {
  users: User[];
  addUser: (user: Omit<User, 'id'>) => void;
  updateUser: (user: User) => void;
}

const UserForm: React.FC<{ onSave: (user: Omit<User, 'id'>) => void; onClose: () => void; user?: User }> = ({ onSave, onClose, user }) => {
    const [name, setName] = useState(user?.name || '');
    const [role, setRole] = useState<Role>(user?.role || Role.Member);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ name, role });
        onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700">اسم المستخدم</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">الصلاحية</label>
                <select value={role} onChange={e => setRole(e.target.value as Role)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 bg-white">
                    {Object.values(Role).map(r => <option key={r} value={r}>{r}</option>)}
                </select>
            </div>
            <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">إلغاء</button>
                <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">حفظ المستخدم</button>
            </div>
        </form>
    );
}

const Users: React.FC<UsersProps> = ({ users, addUser, updateUser }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | undefined>(undefined);

  const handleSave = (userDto: Omit<User, 'id'>) => {
    if (editingUser) {
        updateUser({ ...editingUser, ...userDto });
    } else {
        addUser(userDto);
    }
    setEditingUser(undefined);
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">إدارة المستخدمين</h1>
        <button onClick={() => { setEditingUser(undefined); setIsModalOpen(true); }} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg shadow-sm hover:bg-indigo-700 transition-colors">
            <PlusCircleIcon />
            <span>إضافة مستخدم</span>
        </button>
      </div>
      
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingUser ? "تعديل مستخدم" : "إضافة مستخدم جديد"}>
          <UserForm 
            onSave={(user) => { handleSave(user); setIsModalOpen(false); }} 
            onClose={() => setIsModalOpen(false)}
            user={editingUser}
          />
      </Modal>

      <div className="bg-white p-6 rounded-xl shadow-md overflow-x-auto">
        <table className="w-full min-w-max text-right">
          <thead className="bg-gray-50 border-b-2 border-gray-200">
            <tr>
              <th className="p-4 text-sm font-semibold tracking-wide">#</th>
              <th className="p-4 text-sm font-semibold tracking-wide">اسم المستخدم</th>
              <th className="p-4 text-sm font-semibold tracking-wide">الصلاحية</th>
              <th className="p-4 text-sm font-semibold tracking-wide">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="p-4 text-sm text-gray-700">{user.id}</td>
                <td className="p-4 text-sm text-gray-700 font-semibold">{user.name}</td>
                <td className="p-4 text-sm text-gray-700">{user.role}</td>
                <td className="p-4 text-sm text-gray-700">
                    <button onClick={() => { setEditingUser(user); setIsModalOpen(true); }} className="text-gray-500 hover:text-indigo-600">
                        <EditIcon className="w-5 h-5"/>
                    </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Users;