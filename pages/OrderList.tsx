
import React, { useState } from 'react';
import { useData } from '../hooks/useData';
import { useAuth } from '../hooks/useAuth';
import Modal from '../components/Modal';
import { Product, ProductStatus, OrderItem, Customer, OrderStatus } from '../types';
import { Plus, Trash2 } from 'lucide-react';

const OrderList: React.FC = () => {
  const { orders, products, regions, addOrder, deleteOrder } = useData();
  const { hasPermission } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const initialFormState = {
    customer: { name: '', contact: '', paymentLastFive: '' },
    items: [{ productId: '', quantity: 1, priceAtOrder: 0 }],
    status: OrderStatus.Preparing,
  };
  const [orderForm, setOrderForm] = useState<{customer: Customer, items: OrderItem[], status: OrderStatus}>(initialFormState);

  const handleOpenModal = () => {
    setOrderForm(initialFormState);
    setIsModalOpen(true);
  };
  
  const handleCustomerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setOrderForm(prev => ({...prev, customer: {...prev.customer, [e.target.name]: e.target.value }}));
  };

  const handleItemChange = (index: number, e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    const items = [...orderForm.items];
    const currentItem = items[index];

    if (name === 'productId') {
      const product = products.find(p => p.id === value);
      currentItem.productId = value;
      currentItem.priceAtOrder = product ? product.price : 0;
    } else if (name === 'quantity') {
      currentItem.quantity = parseInt(value, 10) || 1;
    }
    
    setOrderForm(prev => ({...prev, items}));
  };
  
  const addItem = () => {
    setOrderForm(prev => ({ ...prev, items: [...prev.items, { productId: '', quantity: 1, priceAtOrder: 0 }]}));
  };
  
  const removeItem = (index: number) => {
    const items = [...orderForm.items];
    items.splice(index, 1);
    setOrderForm(prev => ({ ...prev, items }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderForm.customer.name && orderForm.items.length > 0 && orderForm.items.every(item => item.productId)) {
      addOrder(orderForm);
      setIsModalOpen(false);
    } else {
      alert("請填寫客戶姓名並至少選擇一項商品。");
    }
  };

  const getOrderCalculations = (orderItems: OrderItem[]) => {
    return orderItems.reduce((acc, item) => {
        const product = products.find(p => p.id === item.productId);
        if (product && product.status === ProductStatus.Listed) {
            acc.totalCost += product.cost * item.quantity;
            acc.totalProfit += product.profit * item.quantity;
            acc.totalPrice += item.priceAtOrder * item.quantity;
        }
        return acc;
    }, { totalCost: 0, totalProfit: 0, totalPrice: 0 });
  };

  return (
    <div className="bg-gray-800 rounded-lg shadow overflow-hidden">
        <div className="flex justify-between items-center p-6">
            <h2 className="text-xl font-semibold">訂單清單</h2>
            <button onClick={handleOpenModal} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                新增訂單
            </button>
        </div>
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-700">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">客戶姓名</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">代購地區</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">商品項目</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">總成本</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">總毛利</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">總銷售金額</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">操作</th>
                    </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700">
                    {orders.map(order => {
                        const { totalCost, totalProfit, totalPrice } = getOrderCalculations(order.items);
                        const orderRegions = [...new Set(order.items.map(item => products.find(p => p.id === item.productId)?.regionId).filter(Boolean))];

                        return (
                            <tr key={order.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{order.customer.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                    {orderRegions.map(regionId => regions.find(r => r.id === regionId)?.name).join(', ')}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                    <ul>
                                        {order.items.map((item, index) => {
                                            const product = products.find(p => p.id === item.productId);
                                            const isDelisted = product?.status === ProductStatus.Delisted;
                                            return (
                                                <li key={index} className={isDelisted ? 'line-through text-red-400' : ''}>
                                                    {product?.name || '商品不存在'} x {item.quantity} {isDelisted && '(已下架)'}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">NT$ {totalCost.toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">NT$ {totalProfit.toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">NT$ {totalPrice.toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    {hasPermission('delete') && (
                                        <button onClick={() => deleteOrder(order.id)} className="text-red-400 hover:text-red-300">
                                            <Trash2 className="w-5 h-5"/>
                                        </button>
                                    )}
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="新增訂單">
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="p-4 border border-gray-600 rounded-md">
                <h3 className="text-lg font-medium text-white mb-2">客戶資訊</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300">客戶姓名</label>
                        <input type="text" name="name" value={orderForm.customer.name} onChange={handleCustomerChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300">聯絡資訊</label>
                        <input type="text" name="contact" value={orderForm.customer.contact} onChange={handleCustomerChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300">匯款後五碼</label>
                        <input type="text" name="paymentLastFive" value={orderForm.customer.paymentLastFive} onChange={handleCustomerChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white" />
                    </div>
                </div>
            </div>
            <div className="p-4 border border-gray-600 rounded-md space-y-4">
                <h3 className="text-lg font-medium text-white mb-2">訂單品項</h3>
                {orderForm.items.map((item, index) => (
                    <div key={index} className="flex items-center gap-4">
                        <select name="productId" value={item.productId} onChange={(e) => handleItemChange(index, e)} className="block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white">
                            <option value="">選擇商品</option>
                            {products.filter(p => p.status === ProductStatus.Listed).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                        <input type="number" name="quantity" value={item.quantity} onChange={(e) => handleItemChange(index, e)} min="1" className="block w-24 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white" />
                        <button type="button" onClick={() => removeItem(index)} className="text-red-400 hover:text-red-300"><Trash2/></button>
                    </div>
                ))}
                <button type="button" onClick={addItem} className="text-sm text-blue-400 hover:text-blue-300">+ 新增品項</button>
            </div>
            <div className="flex justify-end pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="mr-2 px-4 py-2 text-sm font-medium text-gray-300 bg-gray-600 rounded-md hover:bg-gray-500">取消</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">建立訂單</button>
            </div>
        </form>
      </Modal>
    </div>
  );
};

export default OrderList;
