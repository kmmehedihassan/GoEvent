import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { HiOutlineLogin, HiMenu, HiX } from "react-icons/hi";
import { MdOutlineDashboard, MdOutlineLogout, MdKeyboardArrowDown } from "react-icons/md";
import { RiUserLine } from "react-icons/ri";
import { useAuth } from "../context/AuthContext";
import { Avatar, RoleBadge } from "./Feedback";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const { user, openAuth, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  // close menus when the page changes
  useEffect(() => {
    setMenuOpen(false);
    setDropdown(false);
  }, [location.pathname]);

  useEffect(() => {
    const onClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdown(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const logout = () => {
    signOut();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner container">
        <Link to="/" className="logo" aria-label="GoEvent home">
          Go<span>Event</span>
        </Link>

        <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className="nav-link">
              {l.label}
            </NavLink>
          ))}
          {user && (
            <NavLink to="/dashboard" className="nav-link">
              Dashboard
            </NavLink>
          )}
          {!user && (
            <button className="btn btn-primary btn-sm nav-mobile-login" onClick={() => openAuth("login")}>
              <HiOutlineLogin /> Login
            </button>
          )}
        </nav>

        <div className="nav-right">
          {user ? (
            <div className="user-menu" ref={dropdownRef}>
              <button
                className="user-chip"
                onClick={() => setDropdown((d) => !d)}
                aria-haspopup="menu"
                aria-expanded={dropdown}
              >
                <Avatar name={user.name} size={30} />
                <span className="user-chip-name">{user.name}</span>
                <MdKeyboardArrowDown />
              </button>
              {dropdown && (
                <div className="dropdown" role="menu">
                  <div className="dropdown-head">
                    <strong>{user.name}</strong>
                    <RoleBadge role={user.role} />
                  </div>
                  <Link to="/dashboard" className="dropdown-item" role="menuitem">
                    <MdOutlineDashboard /> Dashboard
                  </Link>
                  <Link to="/dashboard/profile" className="dropdown-item" role="menuitem">
                    <RiUserLine /> My profile
                  </Link>
                  <button className="dropdown-item danger" onClick={logout} role="menuitem">
                    <MdOutlineLogout /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button className="btn btn-primary btn-sm nav-login" onClick={() => openAuth("login")}>
              <HiOutlineLogin /> Login
            </button>
          )}
          <button
            className="icon-btn menu-toggle"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <HiX size={24} /> : <HiMenu size={24} />}
          </button>
        </div>
      </div>
    </header>
  );
}
