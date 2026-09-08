import Navbar from "./components/Navbar/Navbar";
import AppRoutes from "./routes/AppRoutes";
import Footer from "./components/Footer/Footer";
import ScrollToTop from "./components/ScrollToTop/ScrollToTop";
import { AlertProvider } from "./context/AlertContext";
import "./App.css";

function App() {
  return (
    <AlertProvider>
      <div className="app-container">
        <ScrollToTop />
        <Navbar />
        <main className="main-content">
          <AppRoutes />
        </main>
        <Footer />
      </div>
    </AlertProvider>
  );
}

export default App;