/**
 * @file AdminRoute.jsx
 * @description Componente de ruta protegida (guard) que restringe el acceso
 * únicamente a usuarios autenticados con rol de administrador ("ADMIN").
 */

import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

/**
 * Envuelve vistas administrativas y redirige automáticamente si el usuario
 * no tiene sesión activa o no posee permisos de administrador.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Contenido o ruta protegida a renderizar.
 * @returns {JSX.Element} Los hijos autorizados o una redirección con `<Navigate />`.
 */
const AdminRoute = ({ children }) => {

    const { user } = useAuth();

    // Sin sesión activa: redirige al inicio de sesión
    if (!user) {

        return <Navigate to="/login" />;
    }

    // Usuario autenticado sin rol de administrador: redirige a la página principal
    if (user.role !== "ADMIN") {

        return <Navigate to="/" />;
    }

    return children;
};

export default AdminRoute;