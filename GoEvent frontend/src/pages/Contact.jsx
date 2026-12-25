import React, { useState } from "react";
import { FaGithub } from "react-icons/fa";
import { MdOutlineEmail, MdOutlineChatBubbleOutline } from "react-icons/md";
import { images } from "../utils/images";
import { useToast } from "../context/ToastContext";
import { useDocumentTitle } from "../hooks";

const REPO = "https://github.com/kmmehedihassan/GoEvent";
const CONTACT_EMAIL = (import.meta.env.VITE_CONTACT_EMAIL || "").trim();

export default function Contact() {
  useDocumentTitle("Contact");
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      toast.error("Please enter your name and a message.");
      return;
    }
    const subject = form.subject.trim() || `Message from ${form.name.trim()}`;
    const body = `${form.message.trim()}\n\n— ${form.name.trim()}${form.email ? ` (${form.email.trim()})` : ""}`;
    const url = CONTACT_EMAIL
      ? `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      : `${REPO}/issues/new?title=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(url, "_blank", "noopener");
    toast.success(CONTACT_EMAIL ? "Opening your email app…" : "Opening GitHub to send your message…");
  };

  return (
    <>
      <section className="page-banner" style={{ backgroundImage: `url(${images.stage})` }}>
        <div className="page-banner-overlay" />
        <div className="container page-banner-content">
          <h1>Contact us</h1>
          <p>Questions, feedback or want to list your venue? Send us a message.</p>
        </div>
      </section>

      <section className="section container contact-grid">
        <form className="card contact-form" onSubmit={submit}>
          <h2>Send a message</h2>
          <div className="field-row">
            <label className="field">
              <span className="field-label">Name</span>
              <input className="input" name="name" value={form.name} onChange={change} placeholder="Your name" />
            </label>
            <label className="field">
              <span className="field-label">Email</span>
              <input
                className="input"
                type="email"
                name="email"
                value={form.email}
                onChange={change}
                placeholder="you@example.com"
              />
            </label>
          </div>
          <label className="field">
            <span className="field-label">Subject</span>
            <input className="input" name="subject" value={form.subject} onChange={change} placeholder="How can we help?" />
          </label>
          <label className="field">
            <span className="field-label">Message</span>
            <textarea
              className="input"
              rows={6}
              name="message"
              value={form.message}
              onChange={change}
              placeholder="Write your message…"
            />
          </label>
          <button className="btn btn-primary">Send message</button>
        </form>

        <aside className="contact-info">
          <div className="card info-card">
            <MdOutlineChatBubbleOutline className="info-card-icon" />
            <div>
              <h3>Feedback & support</h3>
              <p className="muted">Report a problem or suggest a feature on our GitHub page.</p>
              <a href={`${REPO}/issues`} target="_blank" rel="noreferrer" className="link">
                Open an issue
              </a>
            </div>
          </div>
          {CONTACT_EMAIL && (
            <div className="card info-card">
              <MdOutlineEmail className="info-card-icon" />
              <div>
                <h3>Email</h3>
                <a href={`mailto:${CONTACT_EMAIL}`} className="link">
                  {CONTACT_EMAIL}
                </a>
              </div>
            </div>
          )}
          <div className="card info-card">
            <FaGithub className="info-card-icon" />
            <div>
              <h3>Source code</h3>
              <p className="muted">GoEvent is open source.</p>
              <a href={REPO} target="_blank" rel="noreferrer" className="link">
                github.com/kmmehedihassan/GoEvent
              </a>
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
