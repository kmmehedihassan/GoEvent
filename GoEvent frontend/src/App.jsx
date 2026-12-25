import React, { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AuthModal from "./components/AuthModal";
import Landing from "./pages/Landing";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import DashboardLayout from "./pages/dashboard/DashboardLayout";
import Venues from "./pages/dashboard/Venues";
import VenueForm from "./pages/dashboard/VenueForm";
import BookVenue from "./pages/dashboard/BookVenue";
import BookingHistory from "./pages/dashboard/BookingHistory";
import ViewBookings from "./pages/dashboard/ViewBookings";
import Users from "./pages/dashboard/Users";
import Notifications from "./pages/dashboard/Notifications";
import Profile from "./pages/dashboard/Profile";
import EditProfile from "./pages/dashboard/EditProfile";
import { useAuth } from "./context/AuthContext";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/** Only lets the listed roles in; everyone else goes back to the dashboard home. */
function RoleRoute({ roles, children }) {
  const { role } = useAuth();
  return roles.includes(role) ? children : <Navigate to="/dashboard" replace />;
}

export default function App() {
  return (
    <div className="app">
      <ScrollToTop />
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }}>
        Skip to content
      </a>
      <Navbar />
      <main className="app-main" id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Navigate to="venues" replace />} />
            <Route path="venues" element={<Venues />} />
            <Route
              path="venues/new"
              element={
                <RoleRoute roles={["organizer", "admin"]}>
                  <VenueForm />
                </RoleRoute>
              }
            />
            <Route path="venues/:id" element={<VenueForm />} />
            <Route
              path="book"
              element={
                <RoleRoute roles={["user"]}>
                  <BookVenue />
                </RoleRoute>
              }
            />
            <Route
              path="history"
              element={
                <RoleRoute roles={["user"]}>
                  <BookingHistory />
                </RoleRoute>
              }
            />
            <Route
              path="bookings"
              element={
                <RoleRoute roles={["organizer", "admin"]}>
                  <ViewBookings />
                </RoleRoute>
              }
            />
            <Route
              path="users"
              element={
                <RoleRoute roles={["admin"]}>
                  <Users />
                </RoleRoute>
              }
            />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<Profile />} />
            <Route path="profile/edit" element={<EditProfile />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <AuthModal />
    </div>
  );
}
