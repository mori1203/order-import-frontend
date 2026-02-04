
import React from 'react';
import { useData } from '../hooks/useData';
import { useAuth } from '../hooks/useAuth';
import { Order, OrderStatus, ProductStatus } from '../types';
import { Edit, Trash2, FileDown, User, Phone, CreditCard } from 'lucide-react';

declare var XLSX: any;

const Shipments: React.FC = () => {
  const { orders, products, updateOrder, deleteOrder } = useData();
  const { hasPermission } = useAuth();
  
  const handleStatusChange = (order: Order, newStatus: OrderStatus) => {
    updateOrder({ ...order, status: newStatus });
  };
  
  const getOrderTotal = (orderItems: Order['items']) => {
    return orderItems.reduce((total, item) => {
      const product = products.find(p => p.id === item.productId);
      if (product && product.status === ProductStatus.Listed) {
        return total + item.priceAtOrder * item.quantity;
      }
      return total;
    }, 0);
  };

  const exportToExcel = () => {
    const dataToExport = orders.map(order => ({
        '訂單ID': order.id,
        '訂單狀態': order.status,
        '客戶姓名': order.customer.name,
        '聯絡資訊': order.customer.contact,
        '匯款後五碼': order.customer.paymentLastFive,
        '訂單品項': order.items.map(item => {
            const product = products.find(p => p.id === item.productId);
            const isDelisted = product?.status === ProductStatus.Delisted;
            return `${product?.name || '未知商品'} x ${item.quantity} ${isDelisted ? '(已下架)' : ''}`;
        }).join('\n'),
        '訂單總金額': getOrderTotal(order.items),
        '建立時間': new Date(order.createdAt).toLocaleString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "出貨清單");
    XLSX.writeFile(workbook, "出貨與客戶清單.xlsx");
  };

  return (
    <div className="bg-gray-800 rounded-lg shadow overflow-hidden">
        <div className="flex justify-between items-center p-6">
            <h2 className="text-xl font-semibold">出貨與客戶清單</h2>
            <button onClick={exportToExcel} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700">
                <FileDown className="w-4 h-4 mr-2" />
                匯出清單 (Excel)
            </button>
        </div>
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-700">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">訂單狀態</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">消費者資訊</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">訂單品項</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">總金額</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">操作</th>
                    </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700">
                    {orders.map(order => (
                        <tr key={order.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <select 
                                    value={order.status}
                                    onChange={(e) => handleStatusChange(order, e.target.value as OrderStatus)}
                                    className={`w-full p-2 rounded-md text-sm border-2 ${
                                        {
                                            [OrderStatus.Preparing]: 'bg-orange-900 border-orange-700 text-orange-200',
                                            [OrderStatus.Shipping]: 'bg-blue-900 border-blue-700 text-blue-200',
                                            [OrderStatus.Completed]: 'bg-green-900 border-green-700 text-green-200',
                                        }[order.status]
                                    }`}
                                >
                                    <option value={OrderStatus.Preparing}>備貨中</option>
                                    <option value={OrderStatus.Shipping}>出貨中</option>
                                    <option value={OrderStatus.Completed}>完成出貨</option>
                                </select>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                <div className="flex items-center mb-1"><User className="w-4 h-4 mr-2 text-gray-400"/> {order.customer.name}</div>
                                <div className="flex items-center mb-1"><Phone className="w-4 h-4 mr-2 text-gray-400"/> {order.customer.contact}</div>
                                <div className="flex items-center"><CreditCard className="w-4 h-4 mr-2 text-gray-400"/> ...{order.customer.paymentLastFive}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                <ul>
                                    {order.items.map((item, index) => {
                                        const product = products.find(p => p.id === item.productId);
                                        const isDelisted = product?.status === ProductStatus.Delisted;
                                        return (
                                            <li key={index} className={isDelisted ? 'line-through text-red-400' : ''}>
                                                {product?.name || '商品不存在'} x {item.quantity}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-white">
                                NT$ {getOrderTotal(order.items).toLocaleString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                {hasPermission('delete') && (
                                    <button onClick={() => deleteOrder(order.id)} className="text-red-400 hover:text-red-300">
                                        <Trash2 className="w-5 h-5"/>
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
  );
};

export default Shipments;
