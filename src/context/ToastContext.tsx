import React, { createContext, useContext, useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AlertCircle, CheckCircle2, X, Sparkles, Info } from "lucide-react";

export interface Toast {
  id: string;
  title: string;
  message: string;
  type: "emergency" | "warning" | "reminder" | "info";
}

interface ToastContextType {
  toasts: Toast[];
  triggerToast: (title: string, message: string, type: Toast["type"]) => void;
  removeToast: (id: string) => void;
  clearAllToasts: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const triggerToast = useCallback((title: string, message: string, type: Toast["type"]) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setToasts((prev) => [...prev, { id, title, message, type }]);
    
    // Auto-dismiss after 6 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearAllToasts = useCallback(() => {
    setToasts([]);
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, triggerToast, removeToast, clearAllToasts }}>
      {children}
      
      {/* Premium Toast Notifications System */}
      <div className="fixed top-20 right-6 z-50 pointer-events-none w-full max-w-sm space-y-3">
        <AnimatePresence>
          {toasts.length > 1 && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="pointer-events-auto flex justify-end"
            >
              <button
                onClick={clearAllToasts}
                className="text-[10px] font-semibold text-rose-500 hover:text-rose-600 bg-rose-50 border border-rose-200 hover:border-rose-300 px-3 py-1.5 rounded-full shadow-sm hover:shadow transition-all cursor-pointer flex items-center space-x-1"
              >
                <span>Clear all notifications ({toasts.length})</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className="pointer-events-auto w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-lg flex gap-3.5 items-start"
            >
              <div className={`p-1.5 rounded-lg shrink-0 ${
                toast.type === "emergency" ? "bg-rose-50 text-rose-600 border border-rose-100" :
                toast.type === "warning" ? "bg-amber-50 text-amber-600 border border-amber-100" :
                toast.type === "reminder" ? "bg-blue-50 text-blue-600 border border-blue-100" :
                "bg-slate-50 text-slate-600 border border-slate-100"
              }`}>
                {toast.type === "emergency" || toast.type === "warning" ? (
                  <AlertCircle className="h-4.5 w-4.5" />
                ) : toast.type === "reminder" ? (
                  <CheckCircle2 className="h-4.5 w-4.5" />
                ) : (
                  <Info className="h-4.5 w-4.5" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-900 leading-none">{toast.title}</p>
                <p className="text-[11px] text-slate-600 font-medium leading-relaxed mt-1.5">{toast.message}</p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-slate-700 transition-all cursor-pointer rounded-full p-0.5 hover:bg-slate-50"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};
