
import React, { useState } from 'react';
import { useData } from '../hooks/useData';
import { useAuth } from '../hooks/useAuth';
import { FileDown, Trash2 } from 'lucide-react';

declare var XLSX: any;

const Logs: React.FC = () => {
  const { logs, logPurgeDays, setLogPurgeDays, clearLogs } = useData();
  const { hasPermission } = useAuth();
  const [days, setDays] = useState(logPurgeDays);

  const handleSetPurgeDays = () => {
    setLogPurgeDays(days);
    alert(`LOG 保留天數已設定為 ${days} 天。`);
  };

  const exportToExcel = () => {
    const dataToExport = logs.map(log => ({
        '時間戳': new Date(log.timestamp).toLocaleString(),
        '使用者': log.user,
        '操作': log.action,
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "操作紀錄");
    XLSX.writeFile(workbook, "系統操作紀錄.xlsx");
  };

  return (
    <div className="space-y-6">
      <div className="p-6 bg-gray-800 rounded-lg">
        <h2 className="text-xl font-semibold mb-4">LOG 設定</h2>
        <div className="flex items-center space-x-4">
          <label htmlFor="purge-days" className="text-gray-300">自動清除超過</label>
          <input
            type="number"
            id="purge-days"
            value={days}
            onChange={(e) => setDays(parseInt(e.target.value, 10))}
            className="w-24 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            min="1"
          />
          <span className="text-gray-300">天的紀錄</span>
          <button onClick={handleSetPurgeDays} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
            設定
          </button>
        </div>
      </div>

      <div className="bg-gray-800 rounded-lg shadow overflow-hidden">
        <div className="flex justify-between items-center p-6">
            <h2 className="text-xl font-semibold">LOG 紀錄</h2>
            <div className="flex items-center space-x-2">
                {hasPermission('delete') && (
                    <button onClick={clearLogs} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-red-700 rounded-md hover:bg-red-600">
                        <Trash2 className="w-4 h-4 mr-2" />
                        清除所有紀錄
                    </button>
                )}
                <button onClick={exportToExcel} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700">
                    <FileDown className="w-4 h-4 mr-2" />
                    匯出 (Excel)
                </button>
            </div>
        </div>
        <div className="overflow-x-auto max-h-[60vh]">
            <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-700 sticky top-0">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">時間</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">使用者</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">動作</th>
                    </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700">
                    {logs.map(log => (
                        <tr key={log.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{new Date(log.timestamp).toLocaleString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{log.user}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{log.action}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default Logs;
