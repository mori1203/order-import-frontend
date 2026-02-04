
import React, { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProductManagement from './pages/ProductManagement';
import OrderList from './pages/OrderList';
import Inventory from './pages/Inventory';
import Shipments from './pages/Shipments';
import DataImport from './pages/DataImport';
import Logs from './pages/Logs';
import AccountManagement from './pages/AccountManagement';
import Sidebar from './components/Sidebar';
import { Page } from './types';
import { Settings, LogOut, User, Package, DollarSign, BarChart2, FileText, Upload, Warehouse } from 'lucide-react';


const App: React.FC = () => {
  const { user, logout } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'products':
        return <ProductManagement />;
      case 'orders':
        return <OrderList />;
      case 'inventory':
        return <Inventory />;
      case 'shipments':
        return <Shipments />;
      case 'import':
        return <DataImport />;
      case 'logs':
        return <Logs />;
      case 'accounts':
        return <AccountManagement />;
      default:
        return <Dashboard />;
    }
  };

  if (!user) {
    return <Login />;
  }

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <div className="flex flex-col flex-1">
        <header className="flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700">
          <h1 className="text-xl font-semibold capitalize flex items-center">
            {
              {
                'dashboard': <><BarChart2 className="mr-2 h-6 w-6"/>儀表板</>,
                'products': <><Package className="mr-2 h-6 w-6"/>商品管理</>,
                'orders': <><FileText className="mr-2 h-6 w-6"/>訂單清單</>,
                'inventory': <><Warehouse className="mr-2 h-6 w-6"/>商品數量</>,
                'shipments': <><DollarSign className="mr-2 h-6 w-6"/>出貨與客戶清單</>,
                'import': <><Upload className="mr-2 h-6 w-6"/>資料匯入</>,
                'logs': <><Settings className="mr-2 h-6 w-6"/>LOG紀錄</>,
                'accounts': <><User className="mr-2 h-6 w-6"/>帳號管理</>
              }[currentPage]
            }
          </h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm">歡迎, {user.name} ({user.role})</span>
            <button
              onClick={logout}
              className="flex items-center px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 focus:ring-offset-gray-800"
            >
              <LogOut className="w-4 h-4 mr-2" />
              登出
            </button>
          </div>
        </header>
        <main className="flex-1 p-6 overflow-y-auto">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

export default App;
