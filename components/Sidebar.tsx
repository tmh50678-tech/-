import type { Page, User } from '../types';
import { Role } from '../types';
import { HomeIcon, FileTextIcon, ShoppingCartIcon, UsersIcon } from './ui/icons';

interface SidebarProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
  currentUser: User;
}

const navItems = [
  { page: 'Dashboard', label: 'الرئيسية', icon: HomeIcon, roles: Object.values(Role) },
  { page: 'Requisitions', label: 'طلبات الشراء', icon: FileTextIcon, roles: Object.values(Role) },
  { page: 'Orders', label: 'أوامر الشراء', icon: ShoppingCartIcon, roles: [Role.ProcurementManager, Role.Finance] },
  { page: 'Suppliers', label: 'الموردين', icon: UsersIcon, roles: [Role.ProcurementManager, Role.ProcurementOfficer] },
  { page: 'Users', label: 'المستخدمين', icon: UsersIcon, roles: [Role.ProcurementManager] }, // Assuming only top manager can manage users
];

const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage, currentUser }) => {
  const accessibleNavItems = navItems.filter(item => item.roles.includes(currentUser.role));

  return (
    <div className="w-64 bg-gray-800 text-white h-screen p-5 flex flex-col fixed">
      <div className="text-2xl font-bold mb-10 flex items-center gap-3">
        <ShoppingCartIcon className="text-indigo-400" />
        <span>المشتريات</span>
      </div>
      <nav>
        <ul>
          {accessibleNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.page} className="mb-2">
                <button
                  onClick={() => setActivePage(item.page as Page)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg text-right transition-colors duration-200 ${
                    activePage === item.page
                      ? 'bg-indigo-600 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;
