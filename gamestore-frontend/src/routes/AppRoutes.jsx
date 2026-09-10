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

const AppRoutes = () => {

    return (


            <Routes>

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

                <Route
                    path="/privacy-policy"
                    element={<PrivacyPolicy />}
                />

                <Route
                    path="/politicas-de-privacidad"
                    element={<PrivacyPolicy />}
                />

                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />

                <Route
                    path="/reset-password/:id/:token"
                    element={<ResetPassword />}
                />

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
                    element={
                        <ProtectedRoute>
                            <Cart />
                        </ProtectedRoute>
                    }
                />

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