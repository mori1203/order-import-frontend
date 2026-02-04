
import React, { useState } from 'react';
import { useData } from '../hooks/useData';
import { useAuth } from '../hooks/useAuth';
import Modal from '../components/Modal';
import { Region, Product, ProductStatus } from '../types';
import { Plus, Edit, Trash2, Tag } from 'lucide-react';

const ProductManagement: React.FC = () => {
  const { products, regions, addProduct, updateProduct, deleteProduct, addRegion, deleteRegion } = useData();
  const { hasPermission } = useAuth();
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isRegionModalOpen, setIsRegionModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newRegionName, setNewRegionName] = useState('');
  const [quantityAdjustment, setQuantityAdjustment] = useState('');
  const [productForm, setProductForm] = useState<Omit<Product, 'id'>>({
    regionId: '',
    name: '',
    status: ProductStatus.Listed,
    cost: 0,
    profit: 0,
    price: 0,
    quantity: 0,
  });

  const openAddModal = () => {
    setEditingProduct(null);
    setProductForm({
      regionId: regions[0]?.id || '',
      name: '',
      status: ProductStatus.Listed,
      cost: 0,
      profit: 0,
      price: 0,
      quantity: 0,
    });
    setQuantityAdjustment('');
    setIsProductModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setProductForm(product);
    setQuantityAdjustment('');
    setIsProductModalOpen(true);
  };

  const handleProductFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const newForm = { ...productForm, [name]: name === 'cost' || name === 'profit' || name === 'price' || name === 'quantity' ? parseFloat(value) || 0 : value };
    if (name === 'cost' || name === 'profit') {
        newForm.price = newForm.cost + newForm.profit;
    }
    if(name === 'price') {
        newForm.profit = newForm.price - newForm.cost;
    }
    setProductForm(newForm);
  };
  
  const handleApplyAdjustment = () => {
    const adjustmentValue = parseInt(quantityAdjustment, 10);
    if (!isNaN(adjustmentValue)) {
        setProductForm(prev => ({
            ...prev,
            quantity: Math.max(0, prev.quantity + adjustmentValue)
        }));
        setQuantityAdjustment(''); // Clear input after applying
    }
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name || !productForm.regionId) {
        alert("請填寫商品名稱和選擇地區");
        return;
    }
    if (editingProduct) {
      updateProduct({ ...editingProduct, ...productForm });
    } else {
      addProduct(productForm);
    }
    setIsProductModalOpen(false);
  };
  
  const handleRegionSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if(newRegionName.trim()) {
          addRegion(newRegionName.trim());
          setNewRegionName('');
          setIsRegionModalOpen(false);
      }
  };

  const handleStatusChange = (product: Product, newStatus: ProductStatus) => {
    updateProduct({ ...product, status: newStatus });
  };

  return (
    <div className="space-y-6">
      <div className="p-6 bg-gray-800 rounded-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold flex items-center"><Tag className="mr-2"/>代購地區分類</h2>
          <button onClick={() => setIsRegionModalOpen(true)} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700">
            <Plus className="w-4 h-4 mr-2" />
            新增地區
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
            {regions.map(region => (
                <div key={region.id} className="flex items-center bg-gray-700 text-white py-1 px-3 rounded-full">
                    <span>{region.name}</span>
                    {hasPermission('delete') && (
                      <button onClick={() => deleteRegion(region.id)} className="ml-2 text-red-400 hover:text-red-300">
                          <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                </div>
            ))}
        </div>
      </div>
      
      <div className="bg-gray-800 rounded-lg shadow overflow-hidden">
        <div className="flex justify-between items-center p-6">
            <h2 className="text-xl font-semibold">商品列表</h2>
            <button onClick={openAddModal} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                新增商品
            </button>
        </div>
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-700">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">代購地區</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">商品名稱</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">狀態</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">成本</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">毛利</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">銷售金額</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">庫存數量</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">操作</th>
                    </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700">
                    {products.map(product => {
                        const region = regions.find(r => r.id === product.regionId);
                        const isDelisted = product.status === ProductStatus.Delisted;
                        return (
                        <tr key={product.id} className={`${isDelisted ? 'bg-red-900 bg-opacity-30' : ''}`}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{region?.name}</td>
                            <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${isDelisted ? 'text-red-400' : 'text-white'}`}>{product.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <select
                                    value={product.status}
                                    onChange={(e) => handleStatusChange(product, e.target.value as ProductStatus)}
                                    className={`px-2 py-1 text-xs font-semibold rounded-md border-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-500 ${
                                        isDelisted 
                                        ? 'bg-red-900 border-red-700 text-red-200' 
                                        : 'bg-green-900 border-green-700 text-green-200'
                                    }`}
                                >
                                    <option value={ProductStatus.Listed}>上架</option>
                                    <option value={ProductStatus.Delisted}>下架</option>
                                </select>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">NT$ {product.cost.toLocaleString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">NT$ {product.profit.toLocaleString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">NT$ {product.price.toLocaleString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-semibold">{product.quantity}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <button onClick={() => openEditModal(product)} className="text-indigo-400 hover:text-indigo-300 mr-4"><Edit className="w-5 h-5"/></button>
                                {hasPermission('delete') && (
                                    <button onClick={() => deleteProduct(product.id)} className="text-red-400 hover:text-red-300"><Trash2 className="w-5 h-5"/></button>
                                )}
                            </td>
                        </tr>
                    )})}
                </tbody>
            </table>
        </div>
      </div>
      
      <Modal isOpen={isRegionModalOpen} onClose={() => setIsRegionModalOpen(false)} title="新增代購地區">
        <form onSubmit={handleRegionSubmit} className="space-y-4">
            <div>
                <label htmlFor="regionName" className="block text-sm font-medium text-gray-300">地區名稱</label>
                <input
                    type="text"
                    id="regionName"
                    value={newRegionName}
                    onChange={(e) => setNewRegionName(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                />
            </div>
            <div className="flex justify-end">
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">儲存</button>
            </div>
        </form>
      </Modal>

      <Modal isOpen={isProductModalOpen} onClose={() => setIsProductModalOpen(false)} title={editingProduct ? '編輯商品' : '新增商品'}>
        <form onSubmit={handleProductSubmit} className="space-y-4">
            <div>
                <label htmlFor="regionId" className="block text-sm font-medium text-gray-300">代購地區</label>
                <select id="regionId" name="regionId" value={productForm.regionId} onChange={handleProductFormChange} className="mt-1 block w-full pl-3 pr-10 py-2 bg-gray-700 border-gray-600 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md" required>
                    {regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-300">商品名稱</label>
                <input type="text" id="name" name="name" value={productForm.name} onChange={handleProductFormChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" required />
            </div>
             <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-gray-300">商品數量</label>
                <input type="number" id="quantity" name="quantity" value={productForm.quantity} onChange={handleProductFormChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" required />
            </div>

            {editingProduct && (
                <div className="p-3 bg-gray-700/50 border border-gray-600 rounded-md">
                    <label htmlFor="quantityAdjustment" className="block text-sm font-medium text-gray-300">
                        庫存調整 (可輸入正/負數)
                    </label>
                    <div className="mt-1 flex items-center gap-2">
                        <input 
                            type="number" 
                            id="quantityAdjustment" 
                            name="quantityAdjustment"
                            value={quantityAdjustment}
                            onChange={(e) => setQuantityAdjustment(e.target.value)}
                            placeholder="例如: +10 或 -5"
                            className="block w-full px-3 py-2 bg-gray-900 border border-gray-500 rounded-md text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                        <button 
                            type="button" 
                            onClick={handleApplyAdjustment}
                            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 whitespace-nowrap"
                        >
                            套用調整
                        </button>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-3 gap-4">
                <div>
                    <label htmlFor="cost" className="block text-sm font-medium text-gray-300">成本</label>
                    <input type="number" id="cost" name="cost" value={productForm.cost} onChange={handleProductFormChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                    <label htmlFor="profit" className="block text-sm font-medium text-gray-300">毛利</label>
                    <input type="number" id="profit" name="profit" value={productForm.profit} onChange={handleProductFormChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                    <label htmlFor="price" className="block text-sm font-medium text-gray-300">銷售金額</label>
                    <input type="number" id="price" name="price" value={productForm.price} onChange={handleProductFormChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                </div>
            </div>
            <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-300">商品狀態</label>
                <select id="status" name="status" value={productForm.status} onChange={handleProductFormChange} className="mt-1 block w-full pl-3 pr-10 py-2 bg-gray-700 border-gray-600 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">
                    <option value={ProductStatus.Listed}>上架</option>
                    <option value={ProductStatus.Delisted}>下架</option>
                </select>
            </div>
            <div className="flex justify-end pt-4">
                <button type="button" onClick={() => setIsProductModalOpen(false)} className="mr-2 px-4 py-2 text-sm font-medium text-gray-300 bg-gray-600 rounded-md hover:bg-gray-500">取消</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">儲存</button>
            </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProductManagement;
