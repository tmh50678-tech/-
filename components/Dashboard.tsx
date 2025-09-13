import type { PurchaseRequisition, User } from '../types';
import { RequisitionStatus, Role } from '../types';
import { FileTextIcon, CheckCircleIcon, ShoppingCartIcon } from './ui/icons';

interface DashboardProps {
  requisitions: PurchaseRequisition[];
  currentUser: User;
}

const getPendingForUserCount = (requisitions: PurchaseRequisition[], user: User): number => {
    return requisitions.filter(r => {
        switch (user.role) {
            case Role.HotelManager:
                return r.status === RequisitionStatus.PendingHotelManager;
            case Role.ProcurementOfficer:
                return r.status === RequisitionStatus.PendingProcurementEnrichment;
            case Role.ProcurementManager:
                return r.status === RequisitionStatus.PendingProcurementManager;
            case Role.Finance:
                return r.status === RequisitionStatus.PendingFinance;
            default:
                return false;
        }
    }).length;
};


const Dashboard: React.FC<DashboardProps> = ({ requisitions, currentUser }) => {
  const userRequisitions = requisitions.filter(r => r.requesterId === currentUser.id);
  const totalRequisitions = currentUser.role === Role.Member ? userRequisitions.length : requisitions.length;
  const approvedRequisitions = requisitions.filter(r => r.status === RequisitionStatus.Approved).length;
  const pendingForUser = getPendingForUserCount(requisitions, currentUser);
  const totalValue = requisitions
    .filter(r => r.status === RequisitionStatus.Approved)
    .reduce((sum, req) => sum + req.items.reduce((itemSum, item) => itemSum + (item.estimatedPrice * item.quantity), 0), 0);

  const stats = [
    { title: 'إجمالي طلباتي', value: totalRequisitions, icon: FileTextIcon, color: 'text-blue-500' },
    { title: 'طلبات معتمدة كلياً', value: approvedRequisitions, icon: CheckCircleIcon, color: 'text-green-500' },
    { title: 'طلبات بانتظار موافقتك', value: pendingForUser, icon: ShoppingCartIcon, color: 'text-yellow-500' },
    { title: 'القيمة الإجمالية (معتمد)', value: totalValue.toLocaleString('ar-SA', { style: 'currency', currency: 'SAR' }), icon: FileTextIcon, color: 'text-indigo-500' }
  ];

  // For members, "pending for you" is not an approval step, so we show their pending requests
  if (currentUser.role === Role.Member) {
      stats[2] = { title: 'طلباتي قيد المراجعة', value: userRequisitions.filter(r => r.status !== RequisitionStatus.Approved && r.status !== RequisitionStatus.Rejected).length, icon: ShoppingCartIcon, color: 'text-yellow-500' };
  }


  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">لوحة المعلومات</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map(stat => (
          <div key={stat.title} className="bg-white p-6 rounded-xl shadow-md flex items-center gap-4">
            <div className={`p-3 rounded-full bg-opacity-20 ${stat.color.replace('text-', 'bg-')}`}>
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
            </div>
            <div>
              <p className="text-gray-500 text-sm">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
