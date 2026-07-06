import Navbar 
from "./components/Navbar/Navbar";

import AppRoutes
from "./routes/AppRoutes";

import Footer 
from "./components/Footer/Footer";

import "./App.css"

function App() {

    return (
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <AppRoutes />
        </main>
        <Footer />
      </div>
    );
}

export default App;