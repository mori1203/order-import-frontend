
import React from 'react';
import { Page, Role } from '../types';
import { useAuth } from '../hooks/useAuth';
import { BarChart2, Package, FileText, Warehouse, DollarSign, Upload, Settings, User, Trash2, Power } from 'lucide-react';
import { useData } from '../hooks/useData';

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage }) => {
  const { user } = useAuth();
  const { resetSystem } = useData();
  
  const navItems = [
    { id: 'dashboard', label: '儀表板', icon: BarChart2 },
    { id: 'products', label: '商品管理', icon: Package },
    { id: 'orders', label: '訂單清單', icon: FileText },
    { id: 'inventory', label: '商品數量', icon: Warehouse },
    { id: 'shipments', label: '出貨與客戶清單', icon: DollarSign },
    { id: 'import', label: '資料匯入', icon: Upload },
    { id: 'logs', label: 'LOG紀錄', icon: Settings },
    { id: 'accounts', label: '帳號管理', icon: User, adminOnly: true },
  ];

  const NavLink: React.FC<{ item: typeof navItems[0] }> = ({ item }) => (
    <li>
      <button
        onClick={() => setCurrentPage(item.id as Page)}
        className={`flex items-center w-full p-3 rounded-lg transition-colors duration-200 ${
          currentPage === item.id
            ? 'bg-blue-600 text-white'
            : 'text-gray-300 hover:bg-gray-700 hover:text-white'
        }`}
      >
        <item.icon className="w-6 h-6 mr-3" />
        <span className="font-medium">{item.label}</span>
      </button>
    </li>
  );

  return (
    <div className="flex flex-col w-64 h-full bg-gray-800 text-white border-r border-gray-700">
      <div className="flex items-center justify-center h-20 border-b border-gray-700">
        <Power className="w-8 h-8 text-blue-400" />
        <h1 className="ml-3 text-2xl font-bold tracking-wider">代購系統</h1>
      </div>
      <nav className="flex-1 px-4 py-6">
        <ul className="space-y-2">
          {navItems.map(item => {
            if (item.adminOnly && user?.role !== Role.Admin) {
              return null;
            }
            return <NavLink key={item.id} item={item} />;
          })}
        </ul>
      </nav>
      <div className="p-4 border-t border-gray-700">
        {user?.role === Role.Admin && (
          <button
            onClick={resetSystem}
            className="flex items-center justify-center w-full p-3 text-sm font-medium text-white bg-red-800 rounded-lg hover:bg-red-700 transition-colors"
          >
            <Trash2 className="w-5 h-5 mr-2" />
            重置系統
          </button>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
