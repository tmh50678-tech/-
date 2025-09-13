import { useState } from 'react';
import type { Notification } from '../types';
import { BellIcon } from './ui/icons';

interface NotificationBellProps {
  notifications: Notification[];
  onOpen: () => void;
}

const NotificationBell: React.FC<NotificationBellProps> = ({ notifications, onOpen }) => {
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleToggle = () => {
    if (!isOpen) {
      onOpen();
    }
    setIsOpen(!isOpen);
  };

  const sortedNotifications = [...notifications].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="relative">
      <button onClick={handleToggle} className="relative text-gray-600 hover:text-gray-800 focus:outline-none">
        <BellIcon className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-2 w-80 bg-white rounded-lg shadow-xl z-20 border border-gray-200" dir="rtl">
          <div className="p-4 font-semibold border-b text-gray-800">الإشعارات</div>
          <div className="p-2 max-h-80 overflow-y-auto">
            {sortedNotifications.length > 0 ? (
              sortedNotifications.map(notification => (
                <div key={notification.id} className={`p-3 rounded-md cursor-pointer ${!notification.isRead ? 'bg-indigo-50' : 'hover:bg-gray-50'}`}>
                  <p className="text-sm font-medium text-gray-800">{notification.message}</p>
                  <p className="text-xs text-gray-500 mt-1">{new Date(notification.date).toLocaleString('ar-SA')}</p>
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-sm text-gray-500">
                لا توجد إشعارات جديدة.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;