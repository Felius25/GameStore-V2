/**
 * Guardia de rutas privadas del frontend.
 * Restringe el acceso a vistas autenticadas verificando el token de sesión en AuthContext.
 */
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

/**
 * Envuelve una ruta protegida y redirige al login si el usuario no está autenticado.
 * Guarda la ubicación original en `state.from` para restaurarla tras el inicio de sesión.
 * @param {object} props - Propiedades del componente.
 * @param {React.ReactNode} props.children - Contenido de la ruta protegida.
 */
const ProtectedRoute = ({ children }) => {
    const { token } = useAuth();
    const location = useLocation();

    // Si no hay token activo, redirige al login conservando la ruta solicitada
    if (!token) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
};

export default ProtectedRoute;