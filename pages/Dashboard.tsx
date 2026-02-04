
import React, { useMemo } from 'react';
import { useData } from '../hooks/useData';
import StatCard from '../components/StatCard';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { DollarSign, Archive, Truck, CheckCircle, Package } from 'lucide-react';
import { ProductStatus, OrderStatus } from '../types';

const Dashboard: React.FC = () => {
  const { orders, products } = useData();

  const data = useMemo(() => {
    const totalRevenue = orders.reduce((acc, order) => {
        const orderTotal = order.items.reduce((itemAcc, item) => {
            const product = products.find(p => p.id === item.productId);
            if (product && product.status === ProductStatus.Listed) {
                return itemAcc + item.priceAtOrder * item.quantity;
            }
            return itemAcc;
        }, 0);
        return acc + orderTotal;
    }, 0);

    const totalCost = orders.reduce((acc, order) => {
        const orderCost = order.items.reduce((itemAcc, item) => {
            const product = products.find(p => p.id === item.productId);
            if (product && product.status === ProductStatus.Listed) {
                return itemAcc + product.cost * item.quantity;
            }
            return itemAcc;
        }, 0);
        return acc + orderCost;
    }, 0);

    const totalProfit = totalRevenue - totalCost;

    const statusCounts = orders.reduce((acc, order) => {
        acc[order.status] = (acc[order.status] || 0) + 1;
        return acc;
    }, {} as Record<OrderStatus, number>);
    
    // Generate chart data from real orders, grouped by day
    const dailyData = orders.reduce((acc, order) => {
      const date = new Date(order.createdAt).toISOString().split('T')[0]; // Get 'YYYY-MM-DD'

      if (!acc[date]) {
          acc[date] = { name: date, 營收: 0, 毛利: 0, 成本: 0 };
      }

      const orderRevenue = order.items.reduce((sum, item) => {
          const product = products.find(p => p.id === item.productId);
          if (product && product.status === ProductStatus.Listed) {
              return sum + item.priceAtOrder * item.quantity;
          }
          return sum;
      }, 0);

      const orderCost = order.items.reduce((sum, item) => {
          const product = products.find(p => p.id === item.productId);
          if (product && product.status === ProductStatus.Listed) {
              return sum + product.cost * item.quantity;
          }
          return sum;
      }, 0);
      
      const orderProfit = orderRevenue - orderCost;

      acc[date].營收 += orderRevenue;
      acc[date].成本 += orderCost;
      acc[date].毛利 += orderProfit;

      return acc;
    }, {} as Record<string, { name: string; 營收: number; 毛利: number; 成本: number; }>);

    const chartData = Object.values(dailyData).sort((a, b) => new Date(a.name).getTime() - new Date(b.name).getTime());
    
    const productQuantityData = products.map(p => ({
        name: p.name,
        數量: p.quantity,
    }));


    return { totalRevenue, totalCost, totalProfit, statusCounts, chartData, productQuantityData };
  }, [orders, products]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-TW', { style: 'currency', currency: 'TWD', minimumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={<DollarSign className="w-6 h-6 text-white"/>} 
          title="整體營收" 
          value={formatCurrency(data.totalRevenue)} 
          description="所有已完成訂單的總金額"
          colorClass="bg-green-500"
        />
        <StatCard 
          icon={<Archive className="w-6 h-6 text-white"/>} 
          title="毛利" 
          value={formatCurrency(data.totalProfit)}
          description="營收減去成本"
          colorClass="bg-blue-500"
        />
        <StatCard 
          icon={<Package className="w-6 h-6 text-white"/>} 
          title="成本" 
          value={formatCurrency(data.totalCost)}
          description="所有訂單的總成本"
          colorClass="bg-yellow-500"
        />
        <StatCard 
          icon={<Truck className="w-6 h-6 text-white"/>} 
          title="總訂單數" 
          value={orders.length.toString()}
          description="系統內所有訂單"
          colorClass="bg-purple-500"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="flex items-center p-4 bg-gray-800 rounded-lg">
            <div className="p-3 mr-4 text-orange-500 bg-orange-100 rounded-full dark:text-orange-100 dark:bg-orange-500">
                <Package className="w-5 h-5"/>
            </div>
            <div>
                <p className="mb-2 text-sm font-medium text-gray-400">備貨中</p>
                <p className="text-lg font-semibold text-white">{data.statusCounts[OrderStatus.Preparing] || 0}</p>
            </div>
        </div>
        <div className="flex items-center p-4 bg-gray-800 rounded-lg">
            <div className="p-3 mr-4 text-blue-500 bg-blue-100 rounded-full dark:text-blue-100 dark:bg-blue-500">
                <Truck className="w-5 h-5"/>
            </div>
            <div>
                <p className="mb-2 text-sm font-medium text-gray-400">出貨中</p>
                <p className="text-lg font-semibold text-white">{data.statusCounts[OrderStatus.Shipping] || 0}</p>
            </div>
        </div>
        <div className="flex items-center p-4 bg-gray-800 rounded-lg">
            <div className="p-3 mr-4 text-green-500 bg-green-100 rounded-full dark:text-green-100 dark:bg-green-500">
                <CheckCircle className="w-5 h-5"/>
            </div>
            <div>
                <p className="mb-2 text-sm font-medium text-gray-400">完成出貨</p>
                <p className="text-lg font-semibold text-white">{data.statusCounts[OrderStatus.Completed] || 0}</p>
            </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-6">
        <div className="p-4 bg-gray-800 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">商品各數量圖</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.productQuantityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
              <XAxis dataKey="name" stroke="#A0AEC0" tick={{fontSize: 12}} interval={0} angle={-30} textAnchor="end" height={80} />
              <YAxis stroke="#A0AEC0" />
              <Tooltip contentStyle={{ backgroundColor: '#2D3748', border: '1px solid #4A5568' }}/>
              <Legend />
              <Bar dataKey="數量" fill="#6366F1" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="p-4 bg-gray-800 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">營運圖表 (營收、毛利、成本)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
              <XAxis dataKey="name" stroke="#A0AEC0" />
              <YAxis stroke="#A0AEC0" />
              <Tooltip contentStyle={{ backgroundColor: '#2D3748', border: '1px solid #4A5568' }}/>
              <Legend />
              <Line type="monotone" dataKey="營收" stroke="#48BB78" activeDot={{ r: 8 }} />
              <Line type="monotone" dataKey="毛利" stroke="#4299E1" />
              <Line type="monotone" dataKey="成本" stroke="#F6E05E" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
