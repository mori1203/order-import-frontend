
import { useContext } from 'react';
import { AppContext } from '../context/AppContext';

export const useData = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useData must be used within an AppProvider');
  }
  return context;
};
