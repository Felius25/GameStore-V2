/**
 * Componente raíz de la interfaz de GameStore.
 * Configura los proveedores de contexto globales (alertas y carrito)
 * y define el layout base compuesto por Navbar, contenido enrutado y Footer.
 */
import Navbar from "./components/Navbar/Navbar";
import AppRoutes from "./routes/AppRoutes";
import Footer from "./components/Footer/Footer";
import ScrollToTop from "./components/ScrollToTop/ScrollToTop";
import { AlertProvider } from "./context/AlertContext";
import { CartProvider } from "./context/CartContext";
import "./App.css";

/**
 * Renderiza la estructura principal de la aplicación envolviendo las rutas
 * dentro de los proveedores de notificaciones y estado del carrito.
 */
function App() {
  return (
    <AlertProvider>
      <CartProvider>
        <div className="app-container">
          {/* Restaura el scroll al inicio en cada cambio de ruta */}
          <ScrollToTop />
          <Navbar />
          {/* Contenido dinámico renderizado por React Router */}
          <main className="main-content">
            <AppRoutes />
          </main>
          <Footer />
        </div>
      </CartProvider>
    </AlertProvider>
  );
}

export default App;