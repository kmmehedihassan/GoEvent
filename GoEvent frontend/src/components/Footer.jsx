import React from "react";
import { Link } from "react-router-dom";
import { FaGithub, FaHeart } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Link to="/" className="logo">
            Go<span>Event</span>
          </Link>
          <p>Find a venue, build your package and book your event in minutes.</p>
        </div>
        <nav className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/dashboard">Dashboard</Link>
        </nav>
        <div className="footer-social">
          <a href="https://github.com/kmmehedihassan/GoEvent" target="_blank" rel="noreferrer" aria-label="GitHub">
            <FaGithub size={20} />
          </a>
        </div>
      </div>
      <div className="footer-bottom">
        © {new Date().getFullYear()} GoEvent · Made with <FaHeart className="heart" /> by{" "}
        <a href="https://github.com/kmmehedihassan" target="_blank" rel="noreferrer">
          Mehedi
        </a>
      </div>
    </footer>
  );
}
