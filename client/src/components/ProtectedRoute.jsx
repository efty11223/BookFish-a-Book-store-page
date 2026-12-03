import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({ children, admin = false }) {
  const { user, status } = useSelector((state) => state.auth);
  const location = useLocation();
  if (status !== "ready")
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
