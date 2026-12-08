import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MdArrowBack } from "react-icons/md";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getProfile, saveProfile } from "../../api/services";
import { errorMessage } from "../../api/client";
import { ErrorState, PageHeader, Spinner } from "../../components/Feedback";

const empty = { firstname: "", lastname: "", gender: "", phone: "", address: "", email: "" };

export default function EditProfile() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [emailError, setEmailError] = useState("");

  const load = () => {
    setLoading(true);
    setLoadError("");
    getProfile(user.id)
      .then((p) => setForm({ ...empty, ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v ?? ""])), email: p.email || user.email || "" }))
      .catch((err) => setLoadError(errorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, [user.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) {
      setEmailError("Please enter a valid email");
      return;
    }
    setEmailError("");
    setSaving(true);
    try {
      await saveProfile(user.id, {
        firstname: form.firstname.trim(),
        lastname: form.lastname.trim(),
        gender: form.gender,
        phone: form.phone.trim(),
        address: form.address.trim(),
        email: form.email.trim(),
      });
      if (form.email.trim()) updateUser({ email: form.email.trim() });
      toast.success("Profile saved.");
      navigate("/dashboard/profile");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading profile…" />;
  if (loadError) return <ErrorState message={loadError} onRetry={load} />;

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader
        title="Edit profile"
        actions={
          <Link to="/dashboard/profile" className="btn btn-ghost">
            <MdArrowBack /> Back
          </Link>
        }
      />
      <div className="card form-section">
        <h2>Basic information</h2>
        <div className="field-grid">
          <label className="field">
            <span className="field-label">First name</span>
            <input className="input" name="firstname" value={form.firstname} onChange={change} autoComplete="given-name" />
          </label>
          <label className="field">
            <span className="field-label">Last name</span>
            <input className="input" name="lastname" value={form.lastname} onChange={change} autoComplete="family-name" />
          </label>
          <label className="field">
            <span className="field-label">Gender</span>
            <select className="input select" name="gender" value={form.gender} onChange={change}>
              <option value="">Prefer not to say</option>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </label>
        </div>
      </div>
      <div className="card form-section">
        <h2>Contact information</h2>
        <div className="field-grid">
          <label className="field">
            <span className="field-label">Email</span>
            <input
              className={`input ${emailError ? "invalid" : ""}`}
              type="email"
              name="email"
              value={form.email}
              onChange={change}
              autoComplete="email"
            />
            {emailError && <span className="field-error">{emailError}</span>}
          </label>
          <label className="field">
            <span className="field-label">Phone</span>
            <input className="input" type="tel" name="phone" value={form.phone} onChange={change} autoComplete="tel" />
          </label>
          <label className="field field-wide">
            <span className="field-label">Address</span>
            <input className="input" name="address" value={form.address} onChange={change} autoComplete="street-address" />
          </label>
        </div>
      </div>
      <div className="form-actions">
        <Link to="/dashboard/profile" className="btn btn-ghost">
          Cancel
        </Link>
        <button className="btn btn-primary btn-lg" disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
