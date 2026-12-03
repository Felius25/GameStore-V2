/**
 * Contexto global de notificaciones (toasts) y diálogos de confirmación.
 * Permite mostrar alertas tipadas (`success`, `error`, `warning`, `info`)
 * y abrir modales de confirmación basados en Promesas desde cualquier componente.
 */
import { createContext, useContext, useState, useCallback, useRef } from "react";
import ToastContainer from "../components/Alert/ToastContainer";
import ConfirmModal from "../components/Alert/ConfirmModal";
import "../components/Alert/Alert.css";

const AlertContext = createContext(null);

/**
 * Proveedor que gestiona la cola de toasts activos y el estado del modal de confirmación,
 * renderizando ambos componentes globales junto al árbol de la aplicación.
 */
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

  // Referencia a la función `resolve` de la Promesa activa del diálogo de confirmación
  const confirmResolverRef = useRef(null);

  // Elimina un toast activo por su identificador único
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Agrega un nuevo toast asignándole un ID único basado en timestamp y sufijo aleatorio
  const addToast = useCallback((toast) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { ...toast, id }]);
    return id;
  }, []);

  /**
   * Crea y muestra una notificación toast genérica.
   * @param {"success"|"error"|"warning"|"info"} type - Variante visual de la alerta.
   * @param {string} message - Mensaje principal.
   * @param {string} [title=""] - Título opcional.
   * @param {number} [duration=4000] - Duración en milisegundos antes de cerrarse.
   * @returns {string} ID del toast creado.
   */
  const showAlert = useCallback(
    (type, message, title = "", duration = 4000) => {
      return addToast({ type, message, title, duration });
    },
    [addToast]
  );

  // Atajos tipados para mostrar notificaciones con títulos y duraciones predeterminadas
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

  /**
   * Abre el modal de confirmación y devuelve una Promesa que resuelve en `true`
   * si el usuario confirma o `false` si cancela.
   * @param {Object} [options] - Textos y estilo visual del modal de confirmación.
   * @returns {Promise<boolean>} Decisión seleccionada por el usuario.
   */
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

  // Resuelve la promesa pendiente como confirmada (`true`) y cierra el modal
  const handleConfirmAction = useCallback(() => {
    if (confirmResolverRef.current) {
      confirmResolverRef.current(true);
      confirmResolverRef.current = null;
    }
    setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
  }, []);

  // Resuelve la promesa pendiente como cancelada (`false`) y cierra el modal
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
      {/* Contenedor flotante de notificaciones y modal global de confirmación */}
      <ToastContainer toasts={toasts} onClose={removeToast} />
      <ConfirmModal
        dialog={confirmDialog}
        onConfirm={handleConfirmAction}
        onCancel={handleCancelAction}
      />
    </AlertContext.Provider>
  );
};

/**
 * Hook personalizado para consumir el contexto de alertas y confirmaciones.
 * Lanza un error si se invoca fuera de un `AlertProvider`.
 */
export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error("useAlert debe utilizarse dentro de un AlertProvider");
  }
  return context;
};

export default AlertContext;
