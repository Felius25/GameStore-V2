/**
 * Punto de entrada principal del frontend de GameStore.
 * Monta la aplicación React en el nodo `#root` del DOM y provee
 * el enrutador global (BrowserRouter) y el contexto de autenticación (AuthProvider).
 */
import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";

import { AuthProvider } from "./context/AuthContext";
import { BrowserRouter } from "react-router-dom";

// Inicializa el árbol raíz de React con StrictMode, enrutamiento y estado de sesión global
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);

