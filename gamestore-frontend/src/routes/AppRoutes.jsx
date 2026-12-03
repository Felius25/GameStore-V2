/**
 * Definición centralizada de rutas del frontend de GameStore.
 * Organiza las vistas públicas, las rutas protegidas para usuarios autenticados
 * (mediante ProtectedRoute) y el panel administrativo restringido (mediante AdminRoute).
 */
import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

import Login
from "../pages/Login/Login";

import Register
from "../pages/Register/Register";

import Games 
from "../pages/Games/Games";

import GameDetail from "../pages/GameDetail/GameDetail"

import AdminGames 
from "../pages/AdminGames/AdminGames";

import Cart 
from "../pages/Cart/Cart";

import Home 
from "../pages/Home/Home";

import Purchases 
from "../pages/Purchases/Purchases";

import PurchaseDetail
from "../pages/PurchaseDetail/PurchaseDetail";

import AdminDashboard
from "../pages/AdminDashboard/AdminDashboard";

import AdminPanel 
from "../pages/AdminPanel/AdminPanel";

import ForgotPassword from "../components/ForgotPassword/ForgotPassword";
import ResetPassword from "../pages/ResetPassword/ResetPassword";
import PrivacyPolicy from "../pages/PrivacyPolicy/PrivacyPolicy";
import GoogleCallback from "../pages/GoogleCallback/GoogleCallback";
import NotFound from "../pages/NotFound/NotFound";

import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";
import AdminRoute from "../components/AdminRoute/AdminRoute";

/**
 * Componente enrutador principal que mapea cada URL con su página correspondiente
 * aplicando los guardias de autenticación y autorización según el nivel de acceso.
 */
const AppRoutes = () => {

    return (


            <Routes>

                {/* Rutas de autenticación y acceso con Google OAuth */}
                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/auth/google/callback"
                    element={<GoogleCallback />}
                />

                {/* Rutas legales (alias en inglés y español) */}
                <Route
                    path="/privacy-policy"
                    element={<PrivacyPolicy />}
                />

                <Route
                    path="/politicas-de-privacidad"
                    element={<PrivacyPolicy />}
                />

                {/* Rutas de recuperación y restablecimiento de contraseña */}
                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />

                <Route
                    path="/reset-password/:id/:token"
                    element={<ResetPassword />}
                />

                {/* Rutas públicas del catálogo, inicio y carrito (soporta modo invitado) */}
                <Route
                    path="/games"
                    element={<Games />}
                />

                <Route
                    path="/games/:id"
                    element={<GameDetail />}
                />

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/cart"
                    element={<Cart />}
                />

                {/* Rutas protegidas: requieren sesión de usuario activa */}
                <Route
                    path="/purchases"
                    element={
                        <ProtectedRoute>
                            <Purchases />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/purchases/:id"
                    element={
                        <ProtectedRoute>
                            <PurchaseDetail />
                        </ProtectedRoute>
                    }
                />

                {/* Rutas administrativas: restringidas a usuarios con rol de administrador */}
                <Route
                    path="/admin/games"
                    element={
                        <AdminRoute>
                            <AdminGames />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/dashboard"
                    element={
                        <AdminRoute>

                            <AdminDashboard />

                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin"
                    element={
                        <AdminRoute>

                            <AdminPanel />

                        </AdminRoute>
                    }
                />

                {/* Ruta 404 para cualquier URL desconocida o errónea */}
                <Route
                    path="*"
                    element={<NotFound />}
                />

            </Routes>


    );
};

export default AppRoutes;