import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle, AlertCircle, X } from "lucide-react";

const ToastContext = createContext();
let nextId = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "success") => {
      const id = ++nextId;
      setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
      setTimeout(() => dismiss(id), 4000);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-5 z-50 flex flex-col items-center gap-2 sm:left-auto sm:right-6 sm:items-end"
      >
        {toasts.map(({ id, message, type }) => (
          <div
            key={id}
            className="pointer-events-auto flex max-w-sm animate-toast-in items-center gap-3 rounded-xl border border-gold/30 bg-panel py-3 pl-4 pr-2 text-sm text-cream shadow-2xl"
          >
            {type === "error" ? (
              <AlertCircle size={18} className="shrink-0 text-red-400" />
            ) : (
              <CheckCircle size={18} className="shrink-0 text-gold" />
            )}
            <span>{message}</span>
            <button
              onClick={() => dismiss(id)}
              aria-label="Dismiss"
              className="rounded-lg p-1.5 text-ash transition hover:text-cream"
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
