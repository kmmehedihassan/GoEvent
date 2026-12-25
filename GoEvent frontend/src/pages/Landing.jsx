import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MdOutlinePlace, MdOutlineRestaurantMenu, MdOutlineEventAvailable, MdArrowForward } from "react-icons/md";
import { useAuth } from "../context/AuthContext";
import { heroImages, images } from "../utils/images";
import { useDocumentTitle } from "../hooks";

const features = [
  {
    icon: <MdOutlinePlace />,
    title: "Discover venues",
    text: "Browse halls, banquets and resorts by location and compare what each one offers.",
  },
  {
    icon: <MdOutlineRestaurantMenu />,
    title: "Build your package",
    text: "Pick the event type, menu and services you need and see the total cost instantly.",
  },
  {
    icon: <MdOutlineEventAvailable />,
    title: "Book with confidence",
    text: "Availability is checked automatically and you can track every booking from your dashboard.",
  },
];

const occasions = [
  { img: images.wedding, title: "Weddings", text: "Ceremonies, receptions and engagements" },
  { img: images.dining, title: "Parties & dinners", text: "Birthdays, anniversaries and get-togethers" },
  { img: images.concert, title: "Concerts & shows", text: "Stages, lighting and sound for big nights" },
  { img: images.catering, title: "Corporate events", text: "Seminars, retreats and launches" },
];

export default function Landing() {
  useDocumentTitle();
  const { user, openAuth } = useAuth();
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % heroImages.length), 6000);
    return () => clearInterval(t);
  }, []);

  const cta = user ? (
    <Link to="/dashboard" className="btn btn-primary btn-lg">
      Go to dashboard <MdArrowForward />
    </Link>
  ) : (
    <button className="btn btn-primary btn-lg" onClick={() => openAuth("register")}>
      Get started <MdArrowForward />
    </button>
  );

  return (
    <>
      <section className="hero">
        {heroImages.map((src, i) => (
          <div
            key={src}
            className={`hero-slide ${i === slide ? "active" : ""}`}
            style={{ backgroundImage: `url(${src})` }}
            aria-hidden="true"
          />
        ))}
        <div className="hero-overlay" />
        <div className="hero-content container">
          <p className="hero-kicker">Welcome to</p>
          <h1 className="hero-title">
            Go<span>Event</span>
          </h1>
          <p className="hero-text">
            Find the perfect venue, design your event package and book it in a few clicks.
          </p>
          <div className="hero-actions">
            {cta}
            <Link to="/about" className="btn btn-glass btn-lg">
              Learn more
            </Link>
          </div>
        </div>
        <div className="hero-dots">
          {heroImages.map((src, i) => (
            <button
              key={src}
              className={`hero-dot ${i === slide ? "active" : ""}`}
              onClick={() => setSlide(i)}
              aria-label={`Show image ${i + 1}`}
            />
          ))}
        </div>
      </section>

      <section className="section container">
        <div className="section-head">
          <h2>Everything you need to plan an event</h2>
          <p className="muted">From choosing a venue to the final confirmation, all in one place.</p>
        </div>
        <div className="feature-grid">
          {features.map((f) => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p className="muted">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-head">
            <h2>For every occasion</h2>
            <p className="muted">Venues ready for celebrations of every size.</p>
          </div>
          <div className="occasion-grid">
            {occasions.map((o) => (
              <div key={o.title} className="occasion-card">
                <img src={o.img} alt={o.title} loading="lazy" />
                <div className="occasion-text">
                  <h3>{o.title}</h3>
                  <p>{o.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="cta-band">
          <div>
            <h2>Own a venue?</h2>
            <p>List it on GoEvent, set your prices and manage bookings from one dashboard.</p>
          </div>
          {user ? (
            <Link to="/dashboard" className="btn btn-light btn-lg">
              Open dashboard
            </Link>
          ) : (
            <button className="btn btn-light btn-lg" onClick={() => openAuth("register")}>
              Create a free account
            </button>
          )}
        </div>
      </section>
    </>
  );
}
