import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>

        <div className="min-h-screen flex flex-col bg-background">

          <Navbar />

          <div className="flex-1">
            <AppRoutes />
          </div>

          <Footer />

          <Toaster position="top-right" />

        </div>

      </AuthProvider>
    </BrowserRouter>
  );
}