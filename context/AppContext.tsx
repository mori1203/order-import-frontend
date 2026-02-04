
import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { User, Role, Region, Product, Order, Log, ProductStatus, OrderStatus } from '../types';

// Simple base64 "hashing" for demonstration. NOT SECURE for production.
const hash = (str: string) => btoa(str);

const initialUsers: User[] = [
  { id: '1', name: 'Mori', username: 'MORIyurou', passwordHash: hash('MORIyurou12030928'), role: Role.Admin },
  { id: '2', name: 'Yurou', username: 'YUROUmori', passwordHash: hash('YUROUmori09281203'), role: Role.Admin },
  { id: '3', name: '皮克敏', username: 'Pikmin', passwordHash: hash('Pikmin123'), role: Role.Helper },
];

const productNames = [
  '壓克力牌收納袋 [丁丁(紫)]', '壓克力牌收納袋 [迪西(綠)]', '壓克力牌收納袋 [拉拉(黃)]', '壓克力牌收納袋 [小波(紅)]',
  '娃包 [丁丁(紫)]', '娃包 [迪西(綠)]', '娃包 [拉拉(黃)]', '娃包 [小波(紅)]',
  '髮夾(一組兩款) [丁丁+迪西]', '髮夾(一組兩款) [拉拉+小波]',
  '髮束(一組兩款) [丁丁+迪西]', '髮束(一組兩款) [拉拉+小波]',
  '環保袋', '小卡套',
  '長型小袋 [Bob 小小兵]', '長型小袋 [Tim 熊娃娃]',
  '零錢包 [Bob 小小兵]', '零錢包 [Tim 熊娃娃]',
  '環保袋 [Bob 小小兵]', '環保袋 [Tim 熊娃娃]',
  '透明小卡包 [第 1 列]', '環保袋 [第 1 列]',
  '卡套 [綠]', '卡套 [紫]', '卡套 [藍]',
  '塑膠夾鏈袋', '束口袋',
];

const initialProducts: Product[] = productNames.map((name, index) => ({
  id: `prod-${index + 1}`,
  regionId: '1', // Default to "日本代購"
  name: name,
  status: ProductStatus.Listed,
  cost: 150,
  profit: 100,
  price: 250,
  quantity: 100,
}));


interface AppState {
  users: User[];
  regions: Region[];
  products: Product[];
  orders: Order[];
  logs: Log[];
  logPurgeDays: number;
}

const initialState: AppState = {
  users: initialUsers,
  regions: [{ id: '1', name: '日本代購' }, { id: '2', name: '韓國代購' }],
  products: initialProducts,
  orders: [],
  logs: [],
  logPurgeDays: 14,
};

interface AppContextType {
  user: User | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  hasPermission: (action: 'delete') => boolean;

  users: User[];
  addUser: (user: Omit<User, 'id' | 'passwordHash'> & { password: string }) => void;
  updateUser: (user: User, newPassword?: string) => void;
  deleteUser: (userId: string) => void;
  
  regions: Region[];
  addRegion: (name: string) => Region;
  deleteRegion: (id: string) => void;
  
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => Product;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;

  orders: Order[];
  addOrder: (order: Omit<Order, 'id' | 'createdAt'>, createdAt?: string) => void;
  updateOrder: (order: Order) => void;
  deleteOrder: (id: string) => void;

  logs: Log[];
  logAction: (action: string) => void;
  logPurgeDays: number;
  setLogPurgeDays: (days: number) => void;
  clearLogs: () => void;

  resetSystem: () => void;
}


export const AppContext = createContext<AppContextType | undefined>(undefined);

// Helper for creating more robust unique IDs
const createUniqueId = () => `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useLocalStorage<AppState>('purchasing-agent-system-data', initialState);
  const [user, setUser] = useLocalStorage<User | null>('purchasing-agent-system-user', null);

  const logAction = useCallback((action: string) => {
    if (!user) return;
    const newLog: Log = {
      id: createUniqueId(),
      timestamp: new Date().toISOString(),
      user: user.name,
      action,
    };
    setData(prev => ({...prev, logs: [newLog, ...prev.logs]}));
  }, [user, setData]);

  // Log Purging Effect
  useEffect(() => {
    const purgeOldLogs = () => {
      const now = Date.now();
      const purgeTime = data.logPurgeDays * 24 * 60 * 60 * 1000;
      const filteredLogs = data.logs.filter(log => now - new Date(log.timestamp).getTime() < purgeTime);
      if (filteredLogs.length < data.logs.length) {
        setData(prev => ({ ...prev, logs: filteredLogs }));
      }
    };
    purgeOldLogs();
    const interval = setInterval(purgeOldLogs, 24 * 60 * 60 * 1000); // Check once a day
    return () => clearInterval(interval);
  }, [data.logPurgeDays, data.logs, setData]);

  const login = (username: string, password) => {
    const foundUser = data.users.find(u => u.username === username && u.passwordHash === hash(password));
    if (foundUser) {
      setUser(foundUser);
      logAction(`使用者 '${foundUser.name}' 登入系統`);
      return true;
    }
    return false;
  };

  const logout = () => {
    if (user) {
      logAction(`使用者 '${user.name}' 登出系統`);
    }
    setUser(null);
  };
  
  const hasPermission = (action: 'delete') => {
    if (!user) return false;
    if (action === 'delete') {
      return user.role === Role.Admin;
    }
    return true; // default allow for non-delete actions
  };
  
  // User Management
  const addUser = (newUser: Omit<User, 'id' | 'passwordHash'> & {password: string}) => {
    const userWithId: User = { ...newUser, id: createUniqueId(), passwordHash: hash(newUser.password) };
    setData(prev => ({...prev, users: [...prev.users, userWithId]}));
    logAction(`新增使用者: ${newUser.name}`);
  };

  const updateUser = (updatedUser: User, newPassword?: string) => {
    setData(prev => ({
      ...prev,
      users: prev.users.map(u => {
        if (u.id === updatedUser.id) {
          const finalUser = { ...updatedUser };
          if (newPassword) {
            finalUser.passwordHash = hash(newPassword);
          }
          return finalUser;
        }
        return u;
      })
    }));
    logAction(`更新使用者資料: ${updatedUser.name}`);
  };

  const deleteUser = (userId: string) => {
    const userName = data.users.find(u => u.id === userId)?.name || '未知';
    setData(prev => ({...prev, users: prev.users.filter(u => u.id !== userId)}));
    logAction(`刪除使用者: ${userName}`);
  };

  // Region Management
  const addRegion = (name: string): Region => {
    const newRegion = { id: createUniqueId(), name };
    setData(prev => ({...prev, regions: [...prev.regions, newRegion]}));
    logAction(`新增代購地區: ${name}`);
    return newRegion;
  };

  const deleteRegion = (id: string) => {
    const regionName = data.regions.find(r => r.id === id)?.name || '未知';
    setData(prev => ({
      ...prev,
      regions: prev.regions.filter(r => r.id !== id),
      products: prev.products.filter(p => p.regionId !== id),
    }));
    logAction(`刪除代購地區: ${regionName} (並移除相關商品)`);
  };

  // Product Management
  const addProduct = (product: Omit<Product, 'id'>): Product => {
    const newProduct = { ...product, id: createUniqueId() };
    setData(prev => ({...prev, products: [...prev.products, newProduct]}));
    logAction(`新增商品: ${product.name}`);
    return newProduct;
  };

  const updateProduct = (updatedProduct: Product) => {
    const oldProduct = data.products.find(p => p.id === updatedProduct.id);
    setData(prev => ({...prev, products: prev.products.map(p => p.id === updatedProduct.id ? updatedProduct : p)}));
    
    // Log meaningful changes
    const changes = [];
    if (oldProduct?.name !== updatedProduct.name) changes.push(`名稱為 '${updatedProduct.name}'`);
    if (oldProduct?.status !== updatedProduct.status) changes.push(`狀態為 '${updatedProduct.status}'`);
    if (oldProduct?.quantity !== updatedProduct.quantity) changes.push(`數量為 ${updatedProduct.quantity}`);
    if (oldProduct?.price !== updatedProduct.price) changes.push(`售價為 ${updatedProduct.price}`);
    
    if (changes.length > 0) {
      logAction(`更新商品 '${oldProduct?.name || updatedProduct.name}': ${changes.join(', ')}`);
    }
  };

  const deleteProduct = (id: string) => {
    const productName = data.products.find(p => p.id === id)?.name || '未知';
    setData(prev => ({...prev, products: prev.products.filter(p => p.id !== id)}));
    logAction(`刪除商品: ${productName}`);
  };

  // Order Management
  const addOrder = (order: Omit<Order, 'id' | 'createdAt'>, createdAt?: string) => {
    const newOrder = { 
        ...order, 
        id: createUniqueId(), 
        createdAt: createdAt || new Date().toISOString() 
    };
    setData(prev => ({...prev, orders: [newOrder, ...prev.orders]}));
    logAction(`新增訂單 - 客戶: ${order.customer.name}`);
  };

  const updateOrder = (updatedOrder: Order) => {
    setData(prev => ({...prev, orders: prev.orders.map(o => o.id === updatedOrder.id ? updatedOrder : o)}));
    logAction(`更新訂單狀態: ${updatedOrder.id} -> ${updatedOrder.status}`);
  };

  const deleteOrder = (id: string) => {
    const orderCustomer = data.orders.find(o => o.id === id)?.customer.name || '未知';
    setData(prev => ({...prev, orders: prev.orders.filter(o => o.id !== id)}));
    logAction(`刪除訂單 - 客戶: ${orderCustomer}`);
  };

  // Log Management
  const setLogPurgeDays = (days: number) => {
    setData(prev => ({...prev, logPurgeDays: days}));
    logAction(`設定 LOG 清除天數為: ${days} 天`);
  };

  const clearLogs = () => {
    setData(prev => ({ ...prev, logs: [] }));
    logAction('手動清除所有 LOG 紀錄');
  };

  const resetSystem = () => {
    if (window.confirm('您確定要重置整個系統嗎？所有資料將被刪除且無法復原！')) {
        localStorage.removeItem('purchasing-agent-system-data');
        localStorage.removeItem('purchasing-agent-system-user');
        window.location.reload();
    }
  };


  const contextValue = {
    user,
    login,
    logout,
    hasPermission,
    users: data.users,
    addUser,
    updateUser,
    deleteUser,
    regions: data.regions,
    addRegion,
    deleteRegion,
    products: data.products,
    addProduct,
    updateProduct,
    deleteProduct,
    orders: data.orders,
    addOrder,
    updateOrder,
    deleteOrder,
    logs: data.logs,
    logAction,
    logPurgeDays: data.logPurgeDays,
    setLogPurgeDays,
    clearLogs,
    resetSystem,
  };

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
};
