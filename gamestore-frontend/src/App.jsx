import Navbar from "./components/Navbar/Navbar";
import AppRoutes from "./routes/AppRoutes";
import Footer from "./components/Footer/Footer";
import ScrollToTop from "./components/ScrollToTop/ScrollToTop";
import { AlertProvider } from "./context/AlertContext";
import { CartProvider } from "./context/CartContext";
import "./App.css";

function App() {
  return (
    <AlertProvider>
      <CartProvider>
        <div className="app-container">
          <ScrollToTop />
          <Navbar />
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