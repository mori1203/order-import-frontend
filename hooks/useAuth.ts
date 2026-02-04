
import { useContext } from 'react';
import { AppContext } from '../context/AppContext';

export const useAuth = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AppProvider');
  }
  const { user, login, logout, users, addUser, updateUser, deleteUser, hasPermission } = context;
  return { user, login, logout, users, addUser, updateUser, deleteUser, hasPermission };
};
