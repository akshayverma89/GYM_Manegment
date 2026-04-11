import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./providers/AuthProvider";

const LoginPage = lazy(() => import("./pages/LoginPage"));
const OwnerDashboard = lazy(() => import("./pages/OwnerDashboard"));
const TrainerDashboard = lazy(() => import("./pages/TrainerDashboard"));
const MemberDashboard = lazy(() => import("./pages/MemberDashboard"));
const CheckInPage = lazy(() => import("./pages/CheckInPage"));
const OwnerLayout = lazy(() => import("./components/owner/OwnerLayout"));
const DashboardPage = lazy(() => import("./pages/owner/DashboardPage"));
const MembersPage = lazy(() => import("./pages/owner/MembersPage"));
const MembershipsPage = lazy(() => import("./pages/owner/MembershipsPage"));
const TrainersPage = lazy(() => import("./pages/owner/TrainersPage"));
const AttendancePage = lazy(() => import("./pages/owner/AttendancePage"));
const TrainerAnalyticsPage = lazy(() => import("./pages/owner/TrainerAnalyticsPage"));
const QrCheckInPage = lazy(() => import("./pages/owner/QrCheckInPage"));
const FinancePage = lazy(() => import("./pages/owner/FinancePage"));
const ReportsPage = lazy(() => import("./pages/owner/ReportsPage"));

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
                to={user.role === "owner" ? "/dashboard" : user.role === "trainer" ? "/trainer" : "/member"}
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
          element={
            <ProtectedRoute roles={["owner"]}>
              <OwnerLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="members" element={<MembersPage />} />
          <Route path="memberships" element={<MembershipsPage />} />
          <Route path="trainers" element={<TrainersPage />} />
          <Route path="attendance" element={<AttendancePage />} />
          <Route path="trainer-analytics" element={<TrainerAnalyticsPage />} />
          <Route path="qr-checkin" element={<QrCheckInPage />} />
          <Route path="finance" element={<FinancePage />} />
          <Route path="reports" element={<ReportsPage />} />
        </Route>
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
