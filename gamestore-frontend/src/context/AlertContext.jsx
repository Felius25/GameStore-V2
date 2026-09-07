import { createContext, useContext, useState, useCallback, useRef } from "react";
import ToastContainer from "../components/Alert/ToastContainer";
import ConfirmModal from "../components/Alert/ConfirmModal";
import "../components/Alert/Alert.css";

const AlertContext = createContext(null);

export const AlertProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: "",
    subtitle: "",
    message: "",
    confirmText: "Confirmar",
    cancelText: "Cancelar",
    type: "primary",
  });

  const confirmResolverRef = useRef(null);

  // Remove toast by ID
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Add toast helper
  const addToast = useCallback((toast) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { ...toast, id }]);
    return id;
  }, []);

  const showAlert = useCallback(
    (type, message, title = "", duration = 4000) => {
      return addToast({ type, message, title, duration });
    },
    [addToast]
  );

  const success = useCallback(
    (message, title = "¡Completado!", duration = 4000) => {
      return showAlert("success", message, title, duration);
    },
    [showAlert]
  );

  const error = useCallback(
    (message, title = "Error", duration = 4500) => {
      return showAlert("error", message, title, duration);
    },
    [showAlert]
  );

  const warning = useCallback(
    (message, title = "Atención", duration = 4000) => {
      return showAlert("warning", message, title, duration);
    },
    [showAlert]
  );

  const info = useCallback(
    (message, title = "Información", duration = 4000) => {
      return showAlert("info", message, title, duration);
    },
    [showAlert]
  );

  // Promise-based confirm dialog
  const confirm = useCallback(
    ({
      title = "¿Estás seguro?",
      subtitle = "",
      message = "Esta acción no se puede deshacer.",
      confirmText = "Confirmar",
      cancelText = "Cancelar",
      type = "primary",
    } = {}) => {
      return new Promise((resolve) => {
        confirmResolverRef.current = resolve;
        setConfirmDialog({
          isOpen: true,
          title,
          subtitle,
          message,
          confirmText,
          cancelText,
          type,
        });
      });
    },
    []
  );

  const handleConfirmAction = useCallback(() => {
    if (confirmResolverRef.current) {
      confirmResolverRef.current(true);
      confirmResolverRef.current = null;
    }
    setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const handleCancelAction = useCallback(() => {
    if (confirmResolverRef.current) {
      confirmResolverRef.current(false);
      confirmResolverRef.current = null;
    }
    setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const value = {
    showAlert,
    success,
    error,
    warning,
    info,
    confirm,
    removeToast,
  };

  return (
    <AlertContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onClose={removeToast} />
      <ConfirmModal
        dialog={confirmDialog}
        onConfirm={handleConfirmAction}
        onCancel={handleCancelAction}
      />
    </AlertContext.Provider>
  );
};

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error("useAlert debe utilizarse dentro de un AlertProvider");
  }
  return context;
};

export default AlertContext;
