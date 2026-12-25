import React from "react";
import { Link } from "react-router-dom";
import { useDocumentTitle } from "../hooks";

export default function NotFound() {
  useDocumentTitle("Page not found");
  return (
    <section className="not-found container">
      <div className="not-found-code">404</div>
      <h1>Page not found</h1>
      <p className="muted">The page you are looking for does not exist or has been moved.</p>
      <div className="not-found-actions">
        <Link to="/" className="btn btn-primary">
          Back to home
        </Link>
        <Link to="/dashboard" className="btn btn-outline">
          Go to dashboard
        </Link>
      </div>
    </section>
  );
}
