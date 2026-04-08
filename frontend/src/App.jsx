import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./providers/AuthProvider";

const LoginPage = lazy(() => import("./pages/LoginPage"));
const OwnerDashboard = lazy(() => import("./pages/OwnerDashboard"));
const TrainerDashboard = lazy(() => import("./pages/TrainerDashboard"));
const MemberDashboard = lazy(() => import("./pages/MemberDashboard"));
const CheckInPage = lazy(() => import("./pages/CheckInPage"));

function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user } = useAuth();

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-steel text-slate-200">
          Loading...
        </div>
      }
    >
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/check-in" element={<CheckInPage />} />
        <Route
          path="/"
          element={
            user ? (
              <Navigate
                to={user.role === "owner" ? "/owner" : user.role === "trainer" ? "/trainer" : "/member"}
                replace
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/owner"
          element={
            <ProtectedRoute roles={["owner"]}>
              <OwnerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/trainer"
          element={
            <ProtectedRoute roles={["trainer"]}>
              <TrainerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/member"
          element={
            <ProtectedRoute roles={["member"]}>
              <MemberDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Suspense>
  );
}
