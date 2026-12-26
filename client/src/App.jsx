import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ShopProvider } from "./context/ShopContext.jsx";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Toast from "./components/Toast.jsx";
import BagDrawer from "./components/BagDrawer.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import BookDetail from "./pages/BookDetail.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Checkout from "./pages/Checkout.jsx";
import Orders from "./pages/Orders.jsx";
import AdminOrders from "./pages/AdminOrders.jsx";
import AdminUsers from "./pages/AdminUsers.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <ShopProvider>
        <div className="min-h-screen bg-paper text-ink transition-colors ">
          <Header />
          <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/orders"
          element={
            <ProtectedRoute admin>
              <AdminOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute admin>
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="*"
          element={
            <main className="px-5 py-24 text-center">
              <h1 className="font-serif text-4xl">
                This page is between editions.
              </h1>
              <a href="/" className="mt-5 inline-block text-forest underline">
                Back to Folio
              </a>
            </main>
          }
        />
          </Routes>
          <Footer />
        <BagDrawer />
          <Toast />
        </div>
      </ShopProvider>
    </BrowserRouter>
  );
}
