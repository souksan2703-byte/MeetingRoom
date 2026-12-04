import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Users from "./pages/Users";
import Login from "./pages/auth/Login";
import Dashboard from "./pages/Dashboard";
import Bookings from "./pages/Bookings";
import MainLayout from "./components/layout/MainLayout";
import Rooms from "./pages/Rooms";
import Notifications from "./pages/Notifications";
import Reports from "./pages/Reports";
import Register from "./pages/auth/Register";

// ກວດສອບການ Login ແລະສະແດງ Layout ຮ່ວມກັນ
function ProtectedLayout() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
}

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* ໜ້າ Login */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
      />
      {/* ໜ້າລົງທະບຽນ */}
      <Route
        path="/register"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Register />}
      />

      {/* ໜ້າທີ່ຕ້ອງ Login */}
      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/users" element={<Users />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/reports" element={<Reports />} />
      </Route>

      {/* ເສັ້ນທາງທີ່ບໍ່ມີ */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
