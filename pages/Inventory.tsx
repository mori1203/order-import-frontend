
import React from 'react';
import { useData } from '../hooks/useData';
import { ProductStatus } from '../types';
import { Package, XCircle } from 'lucide-react';

const Inventory: React.FC = () => {
  const { products, regions } = useData();

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">商品數量監控</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {products.map(product => {
          const region = regions.find(r => r.id === product.regionId);
          const isDelisted = product.status === ProductStatus.Delisted;
          
          return (
            <div key={product.id} className={`relative p-6 rounded-lg shadow-lg transition-transform transform hover:scale-105 ${isDelisted ? 'bg-red-900 bg-opacity-40 border border-red-700' : 'bg-gray-800 border border-gray-700'}`}>
              {isDelisted && (
                <div className="absolute top-2 right-2 flex items-center bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                  <XCircle className="w-4 h-4 mr-1" />
                  下架
                </div>
              )}
              <div className="flex flex-col items-center text-center">
                <Package className={`w-16 h-16 mb-4 ${isDelisted ? 'text-red-400' : 'text-blue-400'}`} />
                <h3 className={`text-lg font-bold ${isDelisted ? 'text-red-300' : 'text-white'}`}>{product.name}</h3>
                <p className="text-sm text-gray-400">{region?.name}</p>
                <div className="mt-4">
                  <p className="text-sm text-gray-400">當前庫存</p>
                  <p className={`text-4xl font-extrabold ${isDelisted ? 'text-red-200' : 'text-white'}`}>
                    {product.quantity}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
        {products.length === 0 && (
          <p className="text-gray-400 col-span-full text-center">尚未新增任何商品。</p>
        )}
      </div>
    </div>
  );
};

export default Inventory;
