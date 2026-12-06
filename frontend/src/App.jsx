import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth, homeFor } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import CustomerBookings from "./pages/CustomerBookings";
import NewBooking from "./pages/NewBooking";
import BookingDetail from "./pages/BookingDetail";
import Receipt from "./pages/Receipt";
import Wallet from "./pages/Wallet";
import ProviderJobs from "./pages/ProviderJobs";
import ProviderApply from "./pages/ProviderApply";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProviders from "./pages/AdminProviders";

function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={homeFor(user.role)} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<HomeRedirect />} />
          <Route path="bookings/:id" element={<BookingDetail />} />
          <Route path="bookings/:id/receipt" element={<Receipt />} />

          <Route element={<ProtectedRoute roles={["customer"]} />}>
            <Route path="bookings" element={<CustomerBookings />} />
            <Route path="bookings/new" element={<NewBooking />} />
            <Route path="wallet" element={<Wallet />} />
          </Route>

          <Route element={<ProtectedRoute roles={["provider"]} />}>
            <Route path="jobs" element={<ProviderJobs />} />
            <Route path="apply" element={<ProviderApply />} />
          </Route>

          <Route element={<ProtectedRoute roles={["admin"]} />}>
            <Route path="admin" element={<AdminDashboard />} />
            <Route path="admin/providers" element={<AdminProviders />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
