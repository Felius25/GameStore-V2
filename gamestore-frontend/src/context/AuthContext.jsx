/**
 * Contexto global de autenticación del frontend de GameStore.
 * Administra el usuario activo y el token JWT en memoria y `localStorage`,
 * además de programar el cierre de sesión automático al vencer el token.
 */
import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import { jwtDecode} from "jwt-decode"

const AuthContext =
createContext();

/**
 * Proveedor de sesión que expone `user`, `token`, `login` y `logout`
 * a toda la jerarquía de componentes de la aplicación.
 */
export const AuthProvider =
({ children }) => {

    const [user, setUser] =
    useState(null);

    const [token, setToken] =
    useState(
        localStorage.getItem("token")
    );

    // Verifica la vigencia del JWT al montar y programa un temporizador para cerrar sesión al expirar
    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) return;

        const decoded = jwtDecode(token);

        // Convierte `exp` (segundos Unix) a milisegundos para calcular el tiempo restante
        const expTime = decoded.exp * 1000;
        const currentTime = Date.now();

        const timeout = expTime - currentTime;

        if (timeout <= 0) {
            logout();
            return;
        }

        const timer = setTimeout(() => {
            logout();
        }, timeout);

        return () => clearTimeout(timer);
        }, []);

    // Restaura la información del usuario almacenada en localStorage al recargar la página
    useEffect(() => {

        const savedUser =
        localStorage.getItem("user");

        if (savedUser) {

            setUser(
                JSON.parse(savedUser)
            );
        }

    }, []);

    /**
     * Persiste las credenciales de sesión en `localStorage` y actualiza el estado global.
     * @param {Object} userData - Perfil del usuario autenticado.
     * @param {string} jwtToken - Token JWT emitido por el backend.
     */
    const login = (
        userData,
        jwtToken
    ) => {

        localStorage.setItem(
            "token",
            jwtToken
        );

        localStorage.setItem(
            "user",
            JSON.stringify(
                userData
            )
        );

        setToken(jwtToken);

        setUser(userData);
    };

    /**
     * Cierra la sesión actual eliminando el token y los datos de usuario de `localStorage` y del estado.
     */
    const logout = () => {

        localStorage.removeItem(
            "token"
        );

        localStorage.removeItem(
            "user"
        );

        setUser(null);

        setToken(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

/**
 * Hook personalizado para acceder al estado y funciones de autenticación.
 */
export const useAuth = () =>
    useContext(AuthContext);