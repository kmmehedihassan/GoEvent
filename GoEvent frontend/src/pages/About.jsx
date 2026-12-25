import React from "react";
import { images } from "../utils/images";
import { MdOutlinePersonOutline, MdOutlineStorefront, MdOutlineAdminPanelSettings } from "react-icons/md";
import { useDocumentTitle } from "../hooks";

const roles = [
  {
    icon: <MdOutlinePersonOutline />,
    title: "Customers",
    points: [
      "Browse venues by location",
      "Choose event type, foods and services",
      "See the full cost before booking",
      "Track or cancel bookings",
    ],
  },
  {
    icon: <MdOutlineStorefront />,
    title: "Organizers",
    points: [
      "Add and edit venues",
      "Set event, food and service prices",
      "Review incoming bookings",
      "Complete or cancel requests",
    ],
  },
  {
    icon: <MdOutlineAdminPanelSettings />,
    title: "Admins",
    points: ["See every user, venue and booking", "Remove accounts and venues", "Keep the platform tidy"],
  },
];

export default function About() {
  useDocumentTitle("About");
  return (
    <>
      <section className="page-banner" style={{ backgroundImage: `url(${images.wedding})` }}>
        <div className="page-banner-overlay" />
        <div className="container page-banner-content">
          <h1>About GoEvent</h1>
          <p>An event venue booking platform that connects people planning events with venue owners.</p>
        </div>
      </section>

      <section className="section container about-split">
        <div>
          <h2>Planning an event should be easy</h2>
          <p className="muted">
            Finding a venue usually means phone calls, price lists and waiting for answers. GoEvent puts venues,
            menus and services in one place so you can compare options, build the package you want and book it
            online.
          </p>
          <p className="muted">
            Venue owners get a simple dashboard to publish their venues, keep prices up to date and handle
            booking requests. Double bookings are prevented automatically.
          </p>
        </div>
        <img src={images.dining} alt="Decorated dining tables" className="about-img" loading="lazy" />
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-head">
            <h2>Built for everyone involved</h2>
          </div>
          <div className="feature-grid">
            {roles.map((r) => (
              <div key={r.title} className="feature-card">
                <div className="feature-icon">{r.icon}</div>
                <h3>{r.title}</h3>
                <ul className="check-list">
                  {r.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
