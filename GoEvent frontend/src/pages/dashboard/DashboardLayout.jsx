import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { RiUserLine } from "react-icons/ri";
import { HiOutlineUserGroup } from "react-icons/hi";
import { AiOutlineSchedule } from "react-icons/ai";
import {
  MdOutlineNotifications,
  MdOutlinePlace,
  MdHistory,
  MdOutlineLogout,
  MdOutlineBorderColor,
  MdLockOutline,
  MdInfoOutline,
} from "react-icons/md";
import { useAuth } from "../../context/AuthContext";
import ConfirmDialog from "../../components/ConfirmDialog";
import { DEMO_MODE } from "../../api/client";
import { resetDemoData } from "../../api/demo";
import { useToast } from "../../context/ToastContext";

function menuFor(role) {
  const items = [];
  if (role === "admin") items.push({ to: "users", label: "Users", icon: <HiOutlineUserGroup /> });
  items.push({
    to: "venues",
    label: role === "user" ? "Browse Venues" : role === "admin" ? "All Venues" : "Manage Venues",
    icon: <MdOutlinePlace />,
  });
  if (role === "user") {
    items.push({ to: "book", label: "Book Venue", icon: <MdOutlineBorderColor /> });
    items.push({ to: "history", label: "Booking History", icon: <MdHistory /> });
  } else {
    items.push({ to: "bookings", label: "View Bookings", icon: <AiOutlineSchedule /> });
  }
  items.push({ to: "notifications", label: "Notifications", icon: <MdOutlineNotifications /> });
  items.push({ to: "profile", label: "My Profile", icon: <RiUserLine /> });
  return items;
}

export default function DashboardLayout() {
  const { user, signOut, openAuth } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!user) {
    return (
      <section className="container section">
        <div className="card locked-card">
          <MdLockOutline className="locked-icon" />
          <h1>Please log in</h1>
          <p className="muted">You need an account to open the dashboard.</p>
          <div className="row-gap">
            <button className="btn btn-primary" onClick={() => openAuth("login")}>
              Login
            </button>
            <button className="btn btn-outline" onClick={() => openAuth("register")}>
              Create account
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="dashboard container">
      <aside className="sidebar">
        <div className="sidebar-user">
          <span className="sidebar-hello">Signed in as</span>
          <strong>{user.name}</strong>
        </div>
        <nav className="sidebar-nav">
          {menuFor(user.role).map((item) => (
            <NavLink key={item.to} to={item.to} className="sidebar-link">
              <span className="sidebar-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
          <button className="sidebar-link logout" onClick={() => setConfirmLogout(true)}>
            <span className="sidebar-icon">
              <MdOutlineLogout />
            </span>
            Logout
          </button>
        </nav>
      </aside>

      <section className="dash-content">
        {DEMO_MODE && (
          <div className="demo-banner">
            <MdInfoOutline />
            <span>
              Demo mode: data is stored in this browser only.{" "}
              <button className="link" onClick={() => setConfirmReset(true)}>
                Reset demo data
              </button>
            </span>
          </div>
        )}
        <Outlet />
      </section>

      <ConfirmDialog
        open={confirmLogout}
        onOpenChange={setConfirmLogout}
        title="Log out?"
        message="You will need to log in again to manage your bookings."
        confirmLabel="Logout"
        danger
        onConfirm={() => {
          signOut();
          toast.info("You have been logged out.");
          navigate("/");
        }}
      />
      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Reset demo data?"
        message="All venues, bookings and accounts created in this browser will be replaced with the sample data."
        confirmLabel="Reset"
        danger
        onConfirm={() => {
          resetDemoData();
          signOut();
          toast.info("Demo data has been reset.");
          navigate("/");
        }}
      />
    </div>
  );
}
