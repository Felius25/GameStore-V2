import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import { jwtDecode} from "jwt-decode"

const AuthContext =
createContext();

export const AuthProvider =
({ children }) => {

    const [user, setUser] =
    useState(null);

    const [token, setToken] =
    useState(
        localStorage.getItem("token")
    );

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) return;

        const decoded = jwtDecode(token);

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

    useEffect(() => {

        const savedUser =
        localStorage.getItem("user");

        if (savedUser) {

            setUser(
                JSON.parse(savedUser)
            );
        }

    }, []);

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

export const useAuth = () =>
    useContext(AuthContext);