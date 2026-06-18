import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { CheckCircle2, AlertCircle, X, Info } from 'lucide-react';

const ToastContext = createContext(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast phải được sử dụng trong ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    // Tự động tắt sau 3 giây
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const success = useCallback((message) => showToast(message, 'success'), [showToast]);
  const error = useCallback((message) => showToast(message, 'error'), [showToast]);
  const info = useCallback((message) => showToast(message, 'info'), [showToast]);
  const warning = useCallback((message) => showToast(message, 'warning'), [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, success, error, info, warning }}>
      {children}
      {/* Khung chứa các Toast */}
      <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-3 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 min-w-[300px] max-w-[400px] rounded-xl shadow-lg border transition-all duration-300 animate-slide-in-right ${
              toast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
              toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' :
              toast.type === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-800' :
              'bg-blue-50 border-blue-200 text-blue-800'
            }`}
          >
            {/* Icon */}
            <div className="flex-shrink-0">
              {toast.type === 'success' && <CheckCircle2 className="text-emerald-500" size={24} />}
              {toast.type === 'error' && <AlertCircle className="text-rose-500" size={24} />}
              {toast.type === 'warning' && <AlertCircle className="text-amber-500" size={24} />}
              {toast.type === 'info' && <Info className="text-blue-500" size={24} />}
            </div>
            
            {/* Nội dung */}
            <div className="flex-1 text-[14px] font-semibold">
              {toast.message}
            </div>

            {/* Nút đóng */}
            <button 
              onClick={() => removeToast(toast.id)}
              className={`flex-shrink-0 rounded-lg p-1 transition-colors ${
                toast.type === 'success' ? 'hover:bg-emerald-200 text-emerald-600' :
                toast.type === 'error' ? 'hover:bg-rose-200 text-rose-600' :
                toast.type === 'warning' ? 'hover:bg-amber-200 text-amber-600' :
                'hover:bg-blue-200 text-blue-600'
              }`}
            >
              <X size={18} />
            </button>
          </div>
        ))}
      </div>
      
      {/* CSS Animation */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        .animate-slide-in-right {
          animation: slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}} />
    </ToastContext.Provider>
  );
};
