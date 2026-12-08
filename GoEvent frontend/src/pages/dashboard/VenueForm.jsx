import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { MdAdd, MdArrowBack, MdDeleteOutline, MdEdit, MdOutlinePlace, MdOutlinePhone, MdCheck, MdClose } from "react-icons/md";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { createVenue, getVenue, updateVenue } from "../../api/services";
import { errorMessage } from "../../api/client";
import { ErrorState, PageHeader, Spinner } from "../../components/Feedback";
import { formatBDT } from "../../utils/format";
import { venueCover } from "../../utils/images";

let tempId = -1;

/** Editable list of priced items (events or foods/services). */
function ItemEditor({ title, hint, items, setItems, nameKey, costKey, withType, editable }) {
  const blank = { [nameKey]: "", [costKey]: "", ...(withType ? { what: "food" } : {}) };
  const [draft, setDraft] = useState(null); // item being added/edited
  const [error, setError] = useState("");

  const startAdd = () => {
    setDraft({ ...blank, _key: tempId-- , _new: true });
    setError("");
  };
  const startEdit = (item) => {
    setDraft({ ...item, [costKey]: String(item[costKey]) });
    setError("");
  };

  const commit = () => {
    const name = (draft[nameKey] || "").trim();
    const cost = Number(draft[costKey]);
    if (!name) return setError("Please enter a name.");
    if (draft[costKey] === "" || Number.isNaN(cost) || cost < 0) return setError("Please enter a valid price.");
    const clean = { ...draft, [nameKey]: name, [costKey]: Math.round(cost) };
    delete clean._new;
    if (draft._new) setItems([...items, clean]);
    else setItems(items.map((i) => (key(i) === key(draft) ? clean : i)));
    setDraft(null);
  };

  const key = (i) => (i.id ? `id-${i.id}` : `tmp-${i._key}`);

  const renderDraft = () => (
    <div className="item-draft">
      <input
        className="input"
        placeholder="Name"
        value={draft[nameKey]}
        onChange={(e) => setDraft({ ...draft, [nameKey]: e.target.value })}
        autoFocus
      />
      <input
        className="input input-price"
        type="number"
        min="0"
        placeholder="Price (BDT)"
        value={draft[costKey]}
        onChange={(e) => setDraft({ ...draft, [costKey]: e.target.value })}
        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), commit())}
      />
      {withType && (
        <div className="segmented">
          {["food", "service"].map((t) => (
            <button
              type="button"
              key={t}
              className={draft.what === t ? "active" : ""}
              onClick={() => setDraft({ ...draft, what: t })}
            >
              {t === "food" ? "Food" : "Service"}
            </button>
          ))}
        </div>
      )}
      <div className="row-gap-sm">
        <button type="button" className="btn btn-primary btn-sm" onClick={commit}>
          <MdCheck /> Save
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDraft(null)}>
          <MdClose /> Cancel
        </button>
      </div>
      {error && <div className="field-error full">{error}</div>}
    </div>
  );

  return (
    <div className="card form-section">
      <div className="form-section-head">
        <div>
          <h2>{title}</h2>
          {hint && <p className="muted small">{hint}</p>}
        </div>
        {editable && !draft && (
          <button type="button" className="btn btn-outline btn-sm" onClick={startAdd}>
            <MdAdd /> Add
          </button>
        )}
      </div>
      {items.length === 0 && !draft && <p className="muted small">Nothing added yet.</p>}
      <ul className="item-list">
        {items.map((item) =>
          draft && !draft._new && key(draft) === key(item) ? (
            <li key={key(item)}>{renderDraft()}</li>
          ) : (
            <li key={key(item)} className="item-row">
              <div className="item-name">
                {withType && <span className={`type-pill ${item.what}`}>{item.what}</span>}
                {item[nameKey]}
              </div>
              <div className="item-right">
                <span className="item-price">
                  {formatBDT(item[costKey])}
                  {withType && item.what === "food" && <small> / guest</small>}
                </span>
                {editable && (
                  <>
                    <button type="button" className="icon-btn" onClick={() => startEdit(item)} aria-label="Edit">
                      <MdEdit />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      onClick={() => setItems(items.filter((i) => key(i) !== key(item)))}
                      aria-label="Delete"
                    >
                      <MdDeleteOutline />
                    </button>
                  </>
                )}
              </div>
            </li>
          )
        )}
        {draft && draft._new && <li>{renderDraft()}</li>}
      </ul>
    </div>
  );
}

export default function VenueForm() {
  const { id } = useParams();
  const isNew = !id;
  const { user, isAdmin, isCustomer } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(!isNew);
  const [loadError, setLoadError] = useState("");
  const [venue, setVenue] = useState({ venueName: "", place: "", contact: "", userId: user.id });
  const [events, setEvents] = useState([]);
  const [foods, setFoods] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    setLoadError("");
    getVenue(id)
      .then((v) => {
        setVenue(v);
        setEvents(v.events || []);
        setFoods(v.foods || []);
      })
      .catch((err) => setLoadError(errorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!isNew) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const editable = isNew || isAdmin || venue.userId === user.id;

  if (loading) return <Spinner label="Loading venue…" />;
  if (loadError) return <ErrorState message={loadError} onRetry={load} />;

  const change = (e) => setVenue({ ...venue, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!venue.venueName.trim()) errs.venueName = "Venue name is required";
    if (!venue.place.trim()) errs.place = "Location is required";
    if (!venue.contact.trim()) errs.contact = "Contact is required";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (!events.length) {
      toast.error("Add at least one event type so customers can book this venue.");
      return;
    }
    const payload = {
      userId: isNew ? user.id : venue.userId,
      venueDto: { venueName: venue.venueName.trim(), place: venue.place.trim(), contact: venue.contact.trim() },
      eventDtoList: events.map(({ id: eid, eventName, eventCost }) => ({ id: eid || 0, eventName, eventCost })),
      foodorServicesList: foods.map(({ id: fid, serviceName, serviceCost, what }) => ({
        id: fid || 0,
        serviceName,
        serviceCost,
        what,
      })),
    };
    setSaving(true);
    try {
      if (isNew) await createVenue(payload);
      else await updateVenue(id, payload);
      toast.success(isNew ? "Venue created!" : "Changes saved.");
      navigate("/dashboard/venues");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const backLink = (
    <Link to="/dashboard/venues" className="btn btn-ghost">
      <MdArrowBack /> Back
    </Link>
  );

  // ---------- read-only view
  if (!editable) {
    return (
      <>
        <PageHeader title={venue.venueName} subtitle={venue.ownerName ? `Listed by ${venue.ownerName}` : null} actions={backLink} />
        <div className="venue-detail-cover">
          <img src={venueCover(venue.id)} alt="" />
        </div>
        <div className="venue-detail-meta">
          <span>
            <MdOutlinePlace /> {venue.place}
          </span>
          <span>
            <MdOutlinePhone /> {venue.contact}
          </span>
        </div>
        <ItemEditor title="Events" items={events} nameKey="eventName" costKey="eventCost" editable={false} setItems={() => {}} />
        <ItemEditor
          title="Foods & services"
          hint="Food is priced per guest, services have a fixed price."
          items={foods}
          nameKey="serviceName"
          costKey="serviceCost"
          withType
          editable={false}
          setItems={() => {}}
        />
        {isCustomer && (
          <div className="form-actions">
            <Link to={`/dashboard/book?venue=${venue.id}`} className="btn btn-primary btn-lg">
              Book this venue
            </Link>
          </div>
        )}
      </>
    );
  }

  // ---------- create / edit
  return (
    <form onSubmit={save} noValidate>
      <PageHeader
        title={isNew ? "Add a venue" : "Edit venue"}
        subtitle={isNew ? "Describe your venue and what it offers." : venue.venueName}
        actions={backLink}
      />
      <div className="card form-section">
        <h2>Venue details</h2>
        <div className="field-grid">
          <label className="field">
            <span className="field-label">Venue name</span>
            <input
              className={`input ${errors.venueName ? "invalid" : ""}`}
              name="venueName"
              value={venue.venueName}
              onChange={change}
              placeholder="e.g. Royal Garden Hall"
            />
            {errors.venueName && <span className="field-error">{errors.venueName}</span>}
          </label>
          <label className="field">
            <span className="field-label">Location</span>
            <input
              className={`input ${errors.place ? "invalid" : ""}`}
              name="place"
              value={venue.place}
              onChange={change}
              placeholder="e.g. Dhaka"
            />
            {errors.place && <span className="field-error">{errors.place}</span>}
          </label>
          <label className="field">
            <span className="field-label">Contact</span>
            <input
              className={`input ${errors.contact ? "invalid" : ""}`}
              type="tel"
              name="contact"
              value={venue.contact}
              onChange={change}
              placeholder="Phone number"
            />
            {errors.contact && <span className="field-error">{errors.contact}</span>}
          </label>
        </div>
      </div>

      <ItemEditor
        title="Events"
        hint="Types of events this venue hosts, with the base price."
        items={events}
        setItems={setEvents}
        nameKey="eventName"
        costKey="eventCost"
        editable
      />
      <ItemEditor
        title="Foods & services"
        hint="Food is priced per guest, services have a fixed price."
        items={foods}
        setItems={setFoods}
        nameKey="serviceName"
        costKey="serviceCost"
        withType
        editable
      />

      <div className="form-actions">
        <Link to="/dashboard/venues" className="btn btn-ghost">
          Cancel
        </Link>
        <button className="btn btn-primary btn-lg" disabled={saving}>
          {saving ? "Saving…" : isNew ? "Create venue" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
