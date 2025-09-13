import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import PurchaseRequisitions from './components/PurchaseRequisitions';
import PurchaseOrders from './components/PurchaseOrders';
import Suppliers from './components/Suppliers';
import Users from './components/Users';
import NotificationBell from './components/NotificationBell';

import type { Page, User, PurchaseRequisition, Supplier, ApprovalHistory, Notification } from './types';
import { Role, RequisitionStatus } from './types';

// Mock Data
const MOCK_USERS: User[] = [
  { id: 'user-1', name: 'أحمد محمود', role: Role.Member },
  { id: 'user-2', name: 'فاطمة علي', role: Role.HotelManager },
  { id: 'user-3', name: 'خالد الغامدي', role: Role.ProcurementOfficer },
  { id: 'user-4', name: 'سارة عبدالله', role: Role.ProcurementManager },
  { id: 'user-5', name: 'يوسف حمد', role: Role.Finance },
];

const MOCK_SUPPLIERS: Supplier[] = [
    { id: 'sup-1', name: 'شركة التوريدات العصرية', contactPerson: 'محمد الصالح', email: 'msaleh@as.com', phone: '0501234567' },
    { id: 'sup-2', name: 'مؤسسة الحلول الفندقية', contactPerson: 'علياء خان', email: 'akhan@hs.com', phone: '0557654321' },
];

const MOCK_REQUISITIONS: PurchaseRequisition[] = [
  { 
    id: 'PR-001', 
    requesterId: 'user-1',
    requesterName: 'أحمد محمود',
    department: 'الأغذية والمشروبات',
    date: '2024-07-28',
    items: [
        { id: 'item-1', name: 'صناديق مياه معدنية', quantity: 50, estimatedPrice: 15 },
        { id: 'item-2', name: 'كراتين مناديل ورقية', quantity: 100, estimatedPrice: 25 },
    ],
    status: RequisitionStatus.PendingHotelManager,
    approvalHistory: [
        { by: 'أحمد محمود', role: Role.Member, status: RequisitionStatus.Draft, date: new Date().toISOString() }
    ],
  },
  { 
    id: 'PR-002', 
    requesterId: 'user-1',
    requesterName: 'أحمد محمود',
    department: 'التدبير الفندقي',
    date: '2024-07-29',
    items: [
        { id: 'item-3', name: 'شامبو للفنادق (عبوة 1000)', quantity: 10, estimatedPrice: 150 },
        { id: 'item-4', name: 'صابون (كرتون 500)', quantity: 20, estimatedPrice: 120, selectedSupplierId: 'sup-2' },
    ],
    status: RequisitionStatus.Approved,
    approvalHistory: [
        { by: 'أحمد محمود', role: Role.Member, status: RequisitionStatus.Draft, date: '2024-07-29T10:00:00Z' },
        { by: 'فاطمة علي', role: Role.HotelManager, status: RequisitionStatus.PendingProcurementEnrichment, date: '2024-07-29T11:00:00Z' },
        { by: 'خالد الغامدي', role: Role.ProcurementOfficer, status: RequisitionStatus.PendingProcurementManager, date: '2024-07-29T14:00:00Z' },
        { by: 'سارة عبدالله', role: Role.ProcurementManager, status: RequisitionStatus.PendingFinance, date: '2024-07-30T09:00:00Z' },
        { by: 'يوسف حمد', role: Role.Finance, status: RequisitionStatus.Approved, date: '2024-07-30T15:00:00Z', notes: 'تمت الموافقة النهائية' },
    ],
  },
   { 
    id: 'PR-003', 
    requesterId: 'user-1',
    requesterName: 'أحمد محمود',
    department: 'الصيانة',
    date: '2024-07-30',
    items: [
        { id: 'item-5', name: 'لمبات LED', quantity: 200, estimatedPrice: 5 },
    ],
    status: RequisitionStatus.PendingProcurementEnrichment,
    approvalHistory: [
         { by: 'أحمد محمود', role: Role.Member, status: RequisitionStatus.Draft, date: '2024-07-30T10:00:00Z' },
         { by: 'فاطمة علي', role: Role.HotelManager, status: RequisitionStatus.PendingProcurementEnrichment, date: '2024-07-30T11:00:00Z' },
    ],
  },
];

const getNextStatus = (currentStatus: RequisitionStatus): RequisitionStatus => {
    switch (currentStatus) {
        case RequisitionStatus.PendingHotelManager: return RequisitionStatus.PendingProcurementEnrichment;
        case RequisitionStatus.PendingProcurementEnrichment: return RequisitionStatus.PendingProcurementManager;
        case RequisitionStatus.PendingProcurementManager: return RequisitionStatus.PendingFinance;
        case RequisitionStatus.PendingFinance: return RequisitionStatus.Approved;
        default: return currentStatus;
    }
}

const getRoleForStatus = (status: RequisitionStatus): Role | null => {
    switch (status) {
        case RequisitionStatus.PendingHotelManager: return Role.HotelManager;
        case RequisitionStatus.PendingProcurementEnrichment: return Role.ProcurementOfficer;
        case RequisitionStatus.PendingProcurementManager: return Role.ProcurementManager;
        case RequisitionStatus.PendingFinance: return Role.Finance;
        default: return null;
    }
};

const usePersistentState = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
    const [state, setState] = useState<T>(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.error(error);
            return initialValue;
        }
    });

    useEffect(() => {
        try {
            window.localStorage.setItem(key, JSON.stringify(state));
        } catch (error) {
            console.error(error);
        }
    }, [key, state]);

    return [state, setState];
};

function App() {
  const [activePage, setActivePage] = useState<Page>('Dashboard');
  const [users, setUsers] = usePersistentState<User[]>('procure_users', MOCK_USERS);
  const [currentUser, setCurrentUser] = useState<User>(users[0]);
  const [suppliers, setSuppliers] = usePersistentState<Supplier[]>('procure_suppliers', MOCK_SUPPLIERS);
  const [requisitions, setRequisitions] = usePersistentState<PurchaseRequisition[]>('procure_requisitions', MOCK_REQUISITIONS);
  const [notifications, setNotifications] = usePersistentState<Notification[]>('procure_notifications', []);

  const createNotification = (userId: string, message: string, requisitionId: string) => {
    const newNotification: Notification = {
      id: crypto.randomUUID(),
      userId,
      message,
      requisitionId,
      isRead: false,
      date: new Date().toISOString(),
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const addRequisition = (requisition: Omit<PurchaseRequisition, 'id' | 'status' | 'approvalHistory' | 'requesterName'>) => {
    const newId = `PR-${(requisitions.length + 1).toString().padStart(3, '0')}`;
    const newRequisition: PurchaseRequisition = {
      ...requisition,
      id: newId,
      requesterName: currentUser.name,
      status: RequisitionStatus.PendingHotelManager,
      approvalHistory: [{
        by: currentUser.name,
        role: currentUser.role,
        status: RequisitionStatus.Draft,
        date: new Date().toISOString(),
        notes: 'تم إنشاء الطلب'
      }]
    };
    setRequisitions(prev => [newRequisition, ...prev]);

    // Notify Hotel Manager
    const hotelManagers = users.filter(u => u.role === Role.HotelManager);
    hotelManagers.forEach(manager => {
        createNotification(manager.id, `طلب شراء جديد (${newId}) بانتظار موافقتك`, newId);
    });
  };

  const updateRequisition = (updatedReq: PurchaseRequisition) => {
    const oldReq = requisitions.find(r => r.id === updatedReq.id);
    if (!oldReq) return;

    let newStatus = updatedReq.status;
    let newHistoryEntry: ApprovalHistory = {
        by: currentUser.name,
        role: currentUser.role,
        status: newStatus, // Will be updated if it's an approval step
        date: new Date().toISOString(),
    };

    // This handles the "approve" button click which doesn't change status directly
    if (updatedReq.status !== RequisitionStatus.Approved && updatedReq.status !== RequisitionStatus.Rejected) {
        const potentialNextStatus = getNextStatus(updatedReq.status);
        if (potentialNextStatus !== updatedReq.status) {
            newStatus = potentialNextStatus;
        }
    }
    
    // Add notes for rejection
    if (updatedReq.status === RequisitionStatus.Rejected) {
        const history = updatedReq.approvalHistory[updatedReq.approvalHistory.length - 1];
        if (history) newHistoryEntry.notes = history.notes;
    }
    
    newHistoryEntry.status = newStatus;
    const finalReq = { ...updatedReq, status: newStatus, approvalHistory: [...oldReq.approvalHistory, newHistoryEntry] };
    setRequisitions(prev => prev.map(r => r.id === finalReq.id ? finalReq : r));
    
    // --- Notification Logic ---
    // 1. Notify Requester
    if (newStatus === RequisitionStatus.Rejected) {
      createNotification(finalReq.requesterId, `تم رفض طلبك (${finalReq.id})`, finalReq.id);
    } else if (newStatus === RequisitionStatus.Approved) {
      createNotification(finalReq.requesterId, `تمت الموافقة النهائية على طلبك (${finalReq.id})`, finalReq.id);
    } else {
      createNotification(finalReq.requesterId, `تقدم طلبك (${finalReq.id}) إلى مرحلة: ${newStatus}`, finalReq.id);
    }

    // 2. Notify Next Approver
    const nextApproverRole = getRoleForStatus(newStatus);
    if (nextApproverRole) {
        const nextApprovers = users.filter(u => u.role === nextApproverRole);
        nextApprovers.forEach(approver => {
            createNotification(approver.id, `طلب شراء (${finalReq.id}) بانتظار مراجعتك.`, finalReq.id);
        });
    }
  };
  
  const addSupplier = (supplier: Omit<Supplier, 'id'>) => {
    const newSupplier: Supplier = { ...supplier, id: `sup-${suppliers.length + 1}`};
    setSuppliers(prev => [...prev, newSupplier]);
  }

  const addUser = (user: Omit<User, 'id'>) => {
    const newUser: User = { ...user, id: `user-${users.length + 1}`};
    setUsers(prev => [...prev, newUser]);
  }

  const updateUser = (updatedUser: User) => {
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
  }

  const markNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => n.userId === currentUser.id ? { ...n, isRead: true } : n));
  };
  
  const renderPage = () => {
    switch (activePage) {
      case 'Dashboard':
        return <Dashboard requisitions={requisitions} currentUser={currentUser} />;
      case 'Requisitions':
        return <PurchaseRequisitions requisitions={requisitions} addRequisition={addRequisition} updateRequisition={updateRequisition} currentUser={currentUser} suppliers={suppliers}/>;
      case 'Orders':
        return <PurchaseOrders requisitions={requisitions} suppliers={suppliers} />;
      case 'Suppliers':
        return <Suppliers suppliers={suppliers} addSupplier={addSupplier} />;
      case 'Users':
        return <Users users={users} addUser={addUser} updateUser={updateUser} />;
      default:
        return <Dashboard requisitions={requisitions} currentUser={currentUser} />;
    }
  };

  return (
    <div className="flex bg-gray-100 min-h-screen font-sans" dir="rtl">
      <Sidebar activePage={activePage} setActivePage={setActivePage} currentUser={currentUser} />
      <div className="flex-1 flex flex-col mr-64">
        <header className="bg-white shadow-sm p-4 flex justify-between items-center sticky top-0 z-10 border-b border-gray-200">
             <div className="flex items-center gap-4">
                 <h2 className="text-xl text-gray-600">مرحباً, <span className="font-semibold text-gray-800">{currentUser.name}</span></h2>
                 <span className="text-sm bg-gray-200 text-gray-700 px-2 py-1 rounded-full">{currentUser.role}</span>
            </div>
            <div className="flex items-center gap-6">
                <NotificationBell 
                    notifications={notifications.filter(n => n.userId === currentUser.id)}
                    onOpen={markNotificationsAsRead}
                />
                <div className="relative">
                    <select
                        value={currentUser.id}
                        onChange={(e) => {
                            const user = users.find(u => u.id === e.target.value);
                            if (user) setCurrentUser(user);
                        }}
                        className="appearance-none bg-white border border-gray-300 rounded-md py-2 px-4 pr-8 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-indigo-500"
                    >
                        {users.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
                    </select>
                     <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center px-2 text-gray-700">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                    </div>
                </div>
            </div>
        </header>
        <main className="flex-1 p-8">
            {renderPage()}
        </main>
      </div>
    </div>
  );
}

export default App;