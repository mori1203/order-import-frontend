
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import Modal from '../components/Modal';
import { User, Role } from '../types';
import { Plus, Edit, Trash2 } from 'lucide-react';

const AccountManagement: React.FC = () => {
  const { users, addUser, updateUser, deleteUser, user: currentUser } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formState, setFormState] = useState({
      name: '',
      username: '',
      password: '',
      role: Role.Helper,
  });

  // Protect this page for admins only
  if (currentUser?.role !== Role.Admin) {
    return <div className="text-red-400">權限不足，只有管理員可以存取此頁面。</div>;
  }
  
  const openAddModal = () => {
    setEditingUser(null);
    setFormState({ name: '', username: '', password: '', role: Role.Helper });
    setIsModalOpen(true);
  };
  
  const openEditModal = (user: User) => {
    setEditingUser(user);
    setFormState({
        name: user.name,
        username: user.username,
        password: '', // Password field is for changing, not displaying
        role: user.role,
    });
    setIsModalOpen(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
        const updatedUser = { ...editingUser, name: formState.name, username: formState.username, role: formState.role };
        updateUser(updatedUser, formState.password || undefined);
    } else {
        if (!formState.password) {
            alert("新增使用者時必須設定密碼。");
            return;
        }
        addUser({ name: formState.name, username: formState.username, password: formState.password, role: formState.role });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="bg-gray-800 rounded-lg shadow overflow-hidden">
        <div className="flex justify-between items-center p-6">
            <h2 className="text-xl font-semibold">帳號管理</h2>
            <button onClick={openAddModal} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                新增帳號
            </button>
        </div>
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-700">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">名稱</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">帳號</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">帳號身份</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">操作</th>
                    </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700">
                    {users.map(user => (
                        <tr key={user.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{user.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{user.username}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{user.role}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <button onClick={() => openEditModal(user)} className="text-indigo-400 hover:text-indigo-300 mr-4"><Edit className="w-5 h-5"/></button>
                                {currentUser?.id !== user.id && ( // Can't delete yourself
                                    <button onClick={() => deleteUser(user.id)} className="text-red-400 hover:text-red-300"><Trash2 className="w-5 h-5"/></button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingUser ? '編輯帳號' : '新增帳號'}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-300">名稱</label>
                    <input type="text" name="name" value={formState.name} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300">帳號</label>
                    <input type="text" name="username" value={formState.username} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300">密碼</label>
                    <input type="password" name="password" value={formState.password} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white" placeholder={editingUser ? "留空以保持不變" : ""} required={!editingUser}/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300">帳號身份</label>
                    <select name="role" value={formState.role} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white">
                        <option value={Role.Admin}>管理員</option>
                        <option value={Role.Helper}>小幫手</option>
                    </select>
                </div>
                <div className="flex justify-end pt-4">
                    <button type="button" onClick={() => setIsModalOpen(false)} className="mr-2 px-4 py-2 text-sm font-medium text-gray-300 bg-gray-600 rounded-md hover:bg-gray-500">取消</button>
                    <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">儲存</button>
                </div>
            </form>
        </Modal>
    </div>
  );
};

export default AccountManagement;
