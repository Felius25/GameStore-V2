/**
 * @file ToastContainer.jsx
 * @description Contenedor global que apila y renderiza todas las notificaciones
 * flotantes (`Toast`) activas en la interfaz.
 */

import Toast from "./Toast";

/**
 * Renderiza la lista de toasts activos dentro de una región accesible (`aria-live="polite"`).
 *
 * @param {Object} props
 * @param {Array<Object>} props.toasts - Lista de notificaciones activas.
 * @param {Function} props.onClose - Callback para cerrar una notificación por su ID.
 * @returns {JSX.Element|null}
 */
export default function ToastContainer({ toasts, onClose }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="gs-toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onClose={onClose} />
      ))}
    </div>
  );
}
