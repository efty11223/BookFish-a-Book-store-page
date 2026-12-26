import { Navigate, useLocation } from "react-router-dom";
import { useShop } from "../context/ShopContext.jsx";

// Wraps pages that need a logged-in user. Admin pages also need the
// admin role.
export default function ProtectedRoute({ children, admin = false }) {
  const { user, authChecked } = useShop();
  const location = useLocation();

  if (!authChecked)
    return (
      <p className="px-6 py-24 text-center font-serif text-2xl">
        A moment, please…
      </p>
    );
  if (!user)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (admin && user.role !== "admin") return <Navigate to="/" replace />;
  return children;
}
